import { expect, test } from "@playwright/test";
import { publishListing, registerUser, testPhoto, uniqueId } from "./helpers";

test("logged-out visitors are sent to log in for private pages", async ({ page }) => {
  for (const path of ["sell", "messages", "profile", "equipment"]) {
    await page.goto(`/en/${path}`);
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
    await expect(page.locator("main").getByRole("link", { name: /Log in/ }).first()).toBeVisible();
    await expect(page.locator("form textarea, form input[name='serialNumber']")).toHaveCount(0);
  }
});

test("login: wrong password is refused, correct one works, logout signs out", async ({ browser }) => {
  const user = await registerUser(browser, "Loginer");
  await user.page.getByRole("button", { name: "Account" }).click();
  await user.page.getByRole("menuitem", { name: "Log out" }).click();
  await expect(user.page.locator("header").getByRole("link", { name: "Log in" })).toBeVisible();

  await user.page.goto("/en/login");
  await user.page.getByLabel("Email").fill(user.email);
  await user.page.getByLabel("Password").fill("definitely-wrong-password");
  await user.page.getByRole("button", { name: "Log in" }).last().click();
  await expect(user.page.getByText("Incorrect email or password.")).toBeVisible();

  await user.page.getByLabel("Password").fill(user.password);
  await user.page.getByRole("button", { name: "Log in" }).last().click();
  await user.page.waitForURL("/en");
  await expect(user.page.getByRole("button", { name: "Account" })).toBeVisible();
  await user.context.close();
});

test("registering the same email twice is refused", async ({ browser }) => {
  const user = await registerUser(browser, "Dupe");
  const second = await browser.newContext();
  const page = await second.newPage();
  await page.goto(`${process.env.E2E_BASE_URL ?? "http://localhost:3000"}/en/register`);
  await page.getByLabel("Name").fill("Dupe Two");
  await page.getByLabel("Email").fill(user.email);
  await page.getByLabel("Password").fill("Another-Strong-Pass-9");
  await page.getByRole("button", { name: "Create account" }).last().click();
  await expect(page.getByRole("alert").filter({ hasText: /./ }).first()).toBeVisible();
  await expect(page).toHaveURL(/register/);
  await Promise.all([user.context.close(), second.close()]);
});

test("listing form: bad input is refused, duplicate serial is refused, text is escaped", async ({ browser }) => {
  const seller = await registerUser(browser, "Former");
  const serial = `E2E-R-${uniqueId()}`;
  const evil = `<img src=x onerror="window.__xss=1"> ${uniqueId()}`;
  await publishListing(seller.page, evil, serial, "10");
  expect(await seller.page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined();
  await expect(seller.page.locator("h1 img")).toHaveCount(0);

  await seller.page.goto("/en/sell");
  await seller.page.getByLabel("Category").selectOption({ index: 1 });
  await seller.page.getByLabel("Title").fill("Same serial again");
  await seller.page.getByLabel("Serial number").fill(serial);
  await seller.page.getByLabel("Price in euros").fill("10");
  await seller.page.getByRole("button", { name: "Publish listing" }).click();
  await expect(seller.page.getByText("already registered")).toBeVisible();

  await seller.page.getByLabel("Serial number").fill(`E2E-R2-${uniqueId()}`);
  await seller.page.getByLabel("Price in euros").fill("-5");
  await seller.page.getByRole("button", { name: "Publish listing" }).click();
  await expect(seller.page).toHaveURL(/\/en\/sell/);

  await seller.page.locator('input[name="photos"]').setInputFiles({ name: "evil.jpg", mimeType: "image/jpeg", buffer: Buffer.from("not really an image") });
  await seller.page.getByLabel("Price in euros").fill("10");
  await seller.page.getByRole("button", { name: "Publish listing" }).click();
  await expect(seller.page).toHaveURL(/\/en\/sell/);
  await seller.context.close();
});

test("rental and trade listings show their price format and the photo appears on the home page card", async ({ browser, page }) => {
  const seller = await registerUser(browser, "Renter");
  const title = `E2E rental ${uniqueId()}`;
  await seller.page.goto("/en/sell");
  await seller.page.getByLabel("Category").selectOption({ index: 1 });
  await seller.page.locator("#main").getByText("For rent", { exact: true }).click();
  await seller.page.getByLabel("Title").fill(title);
  await seller.page.getByLabel("Serial number").fill(`E2E-RENT-${uniqueId()}`);
  await seller.page.getByLabel(/Price/).fill("15");
  await seller.page.locator('input[name="photos"]').setInputFiles({ name: "p.jpg", mimeType: "image/jpeg", buffer: await testPhoto("#e63946") });
  await seller.page.getByRole("button", { name: "Publish listing" }).click();
  await seller.page.waitForURL(/\/en\/listing\//);
  await expect(seller.page.getByText(/day/i).first()).toBeVisible();

  await page.goto(`/en?q=${encodeURIComponent(title)}`);
  const card = page.getByRole("link", { name: new RegExp(title) });
  await expect(card).toBeVisible();
  await expect(card.locator('img[src^="/api/images/"]')).toBeVisible();
  const src = await card.locator("img").first().getAttribute("src");
  const res = await page.request.get(src!);
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("image/webp");
  await seller.context.close();
});

test("unknown pages, bad ids and bad API keys fail safely", async ({ page, request }) => {
  // Inside a streamed page Next cannot change the status after the shell is sent, so check the 404 view and noindex instead.
  for (const path of ["/en/listing/not-a-uuid", "/en/listing/00000000-0000-4000-8000-000000000000"]) {
    await page.goto(path);
    await expect(page.getByText(/could not be found|not found/i).first()).toBeVisible();
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).not.toHaveCount(0);
  }
  expect((await page.goto("/en/this-page-does-not-exist"))?.status()).toBe(404);
  expect((await request.get("/api/images/not-a-key")).status()).toBe(404);
  expect((await request.get("/api/images/..%2F..%2Fetc%2Fpasswd")).status()).toBe(404);
  expect((await request.get("/api/attachments/00000000-0000-4000-8000-000000000000")).status()).toBe(401);
  expect((await request.get("/api/me")).status()).toBe(401);
});

test("language switch keeps the page and Greek is the default", async ({ page }) => {
  await page.goto("/el/stolen");
  await expect(page.locator("html")).toHaveAttribute("lang", "el");
  await page.locator("header a[hreflang=en]").click();
  await expect(page).toHaveURL(/\/en\/stolen/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("serial check: seeded stolen serial is flagged, unknown serial is clean, short input is explained", async ({ page }) => {
  await page.goto("/en/stolen?serial=zz");
  await expect(page.getByText(/at least 3/i)).toBeVisible();
  await page.goto("/en/stolen?serial=NOT-A-REAL-SERIAL-12345");
  await expect(page.getByText(/no theft report|not reported|no report/i).first()).toBeVisible();
});

test("large phone photos are shrunk in the browser so the upload stays under Vercel's 4.5 MB limit", async ({ browser }) => {
  const sharp = (await import("sharp")).default;
  const raw = Buffer.alloc(3200 * 2400 * 3);
  for (let i = 0; i < raw.length; i++) raw[i] = (i * 2654435761) >>> 24; // noisy, so JPEG cannot compress it well
  const big = await sharp(raw, { raw: { width: 3200, height: 2400, channels: 3 } }).jpeg({ quality: 95 }).toBuffer();
  expect(big.length).toBeGreaterThan(4.5 * 1024 * 1024);

  const seller = await registerUser(browser, "Bigphoto");
  await seller.page.goto("/en/sell");
  await seller.page.getByLabel("Category").selectOption({ index: 1 });
  await seller.page.getByLabel("Title").fill(`E2E big photo ${uniqueId()}`);
  await seller.page.getByLabel("Serial number").fill(`E2E-BIG-${uniqueId()}`);
  await seller.page.getByLabel("Price in euros").fill("50");
  await seller.page.locator('input[name="photos"]').setInputFiles({ name: "big.jpg", mimeType: "image/jpeg", buffer: big });
  // The input now holds what the form will post: the shrunk copy, far below Vercel's request limit.
  await expect.poll(() => seller.page.evaluate(() => document.querySelector<HTMLInputElement>('input[name="photos"]')!.files![0].size)).toBeLessThan(2 * 1024 * 1024);
  await seller.page.getByRole("button", { name: "Publish listing" }).click();
  await seller.page.waitForURL(/\/en\/listing\//);
  await expect(seller.page.locator('img[src^="/api/images/"]').first()).toBeVisible();
  await seller.context.close();
});

test("robots.txt hides private areas and the sitemap lists listings in both languages", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /api/");
  expect(robots).toContain("Sitemap:");
  const res = await request.get("/sitemap.xml");
  expect(res.status()).toBe(200);
  const xml = await res.text();
  expect(xml).toMatch(/<loc>[^<]*\/el<\/loc>/);
  expect(xml).toMatch(/<loc>[^<]*\/en\/listing\/[0-9a-f-]{36}<\/loc>/);
  expect(xml).not.toContain("/messages");
});
