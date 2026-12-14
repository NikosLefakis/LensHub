import { expect, test } from "@playwright/test";
import { publishListing, registerUser, testPhoto, uniqueId } from "./helpers";

test("home page lists demo gear and filters by type", async ({ page }) => {
  await page.goto("/en");
  await expect(page.getByRole("link", { name: /Camera hand grip/ })).toBeVisible();
  await page.goto("/en?type=trade");
  await expect(page.getByRole("link", { name: /Vintage 85mm manual lens/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Camera hand grip/ })).toHaveCount(0);
});

test("search finds gear by Greek words, with or without accents", async ({ page }) => {
  for (const term of ["φακός", "φακος", "τρίποδο"]) {
    await page.goto(`/el?q=${encodeURIComponent(term)}`);
    await expect(page.getByRole("link", { name: /lens|tripod/i }).first()).toBeVisible();
  }
  await page.goto("/el?q=zzzzzz");
  await expect(page.locator('a[href*="/listing/"]')).toHaveCount(0);
});

test("typing in the search box filters results without pressing Search", async ({ page }) => {
  await page.goto("/en");
  const cards = page.locator('a[href*="/listing/"]');
  await expect(cards).toHaveCount(18);
  await page.getByRole("searchbox", { name: "Search" }).fill("tripod");
  await expect(page).toHaveURL(/q=tripod/);
  await expect(cards).toHaveCount(2);
  await page.getByRole("searchbox", { name: "Search" }).fill("");
  await expect(cards).toHaveCount(18);
});

test("theme toggle switches to dark and remembers the choice", async ({ page }) => {
  await page.goto("/en");
  await page.locator("header").getByRole("button", { name: "Dark" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("navbar and footer link to the serial check", async ({ page }) => {
  await page.goto("/en");
  await expect(page.locator("header").getByRole("link", { name: "Serial check" })).toBeVisible();
  await expect(page.locator("footer").getByRole("link", { name: "Serial check" })).toBeVisible();
});

test.describe("language negotiation", () => {
  test.use({ locale: "el-GR" });
  test("greek browsers are sent to /el", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/el$/);
  });
});

test("english browsers are sent to /en", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/en$/);
});

test("seller lists gear with a photo, buyer messages, outsider is locked out", async ({ browser }) => {
  const seller = await registerUser(browser, "Seller");
  const buyer = await registerUser(browser, "Buyer");
  const outsider = await registerUser(browser, "Outsider");
  const serial = `E2E-M-${uniqueId()}`;

  const listingUrl = await publishListing(seller.page, "E2E messaging item", serial, "99", await testPhoto("#1f7a6f"));
  await expect(seller.page.locator('img[src^="/api/images/"]').first()).toBeVisible();
  await expect(seller.page.getByText("This is your own listing.")).toBeVisible();
  await expect(seller.page.getByText(serial)).toHaveCount(0); // serial stays masked for everyone

  await buyer.page.goto(listingUrl);
  await buyer.page.getByPlaceholder(/Write your question/).fill("Is this still available?");
  await buyer.page.getByRole("button", { name: "Send" }).click();
  await buyer.page.waitForURL(/\/en\/messages\/[0-9a-f-]{36}$/);
  const threadUrl = buyer.page.url();

  await seller.page.goto("/en/messages");
  await expect(seller.page.getByText("1 new")).toBeVisible();
  await seller.page.getByRole("link", { name: /Buyer/ }).click();
  await seller.page.getByPlaceholder("Write a reply").fill("Yes, it is!");
  await seller.page.getByRole("button", { name: "Send" }).click();
  await expect(seller.page.getByText("Yes, it is!")).toBeVisible();

  await buyer.page.goto(threadUrl);
  await expect(buyer.page.getByText("Yes, it is!")).toBeVisible();

  await outsider.page.goto(threadUrl);
  await expect(outsider.page.getByText("Is this still available?")).toHaveCount(0);

  await Promise.all([seller, buyer, outsider].map((u) => u.context.close()));
});

test("owner logs history, reports theft, serial check flags it", async ({ browser, page }) => {
  const owner = await registerUser(browser, "Owner");
  const serial = `E2E-S-${uniqueId()}`;
  const listingUrl = await publishListing(owner.page, "E2E tracked camera", serial);

  await owner.page.goto("/en/equipment");
  await owner.page.getByText("New entry").click();
  await owner.page.getByLabel("Action").selectOption("lent");
  await owner.page.getByLabel("Person").fill("Maria K.");
  await owner.page.getByLabel("Date", { exact: true }).fill("2026-11-02");
  await owner.page.getByRole("button", { name: "Save" }).click();
  await expect(owner.page.getByText("Lent · Maria K.")).toBeVisible();

  await owner.page.goto(listingUrl);
  await expect(owner.page.getByText("Lent · Maria K.")).toBeVisible();

  await page.goto(`/en/stolen?serial=${serial}`);
  await expect(page.getByText("No theft report found")).toBeVisible();

  await owner.page.goto("/en/equipment");
  await owner.page.getByText("Report theft").click();
  await owner.page.getByLabel("Where and when it was stolen").fill("Heraklion, 10 Dec 2026");
  await owner.page.getByLabel("What happened").fill("Bag taken from a car");
  await owner.page.getByRole("button", { name: "Report as stolen" }).click();
  await expect(owner.page.getByText("Reported stolen")).toBeVisible();

  await page.goto(`/en/stolen?serial=${serial.toLowerCase()}`);
  await expect(page.getByText("Reported as stolen")).toBeVisible();
  await expect(page.getByText("Owner")).toHaveCount(0);

  await owner.context.close();
});
