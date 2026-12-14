import { expect, type Browser, type Page } from "@playwright/test";
import sharp from "sharp";

export const uniqueId = () => `${Date.now()}${Math.floor(Math.random() * 1000)}`;

// Registers a throwaway account in its own browser context and returns its page.
export async function registerUser(browser: Browser, name: string) {
  const context = await browser.newContext({ baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000" });
  const page = await context.newPage();
  await page.goto("/en/register");
  await page.getByLabel("Name").fill(name);
  const email = `e2e-${name.toLowerCase()}-${uniqueId()}@lenshub.local`;
  const password = `E2e-${uniqueId()}-Zz9`;
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).last().click();
  await page.waitForURL("/en");
  return { context, page, email, password };
}

export const testPhoto = (color: string) =>
  sharp({ create: { width: 1800, height: 1200, channels: 3, background: color } }).jpeg().toBuffer();

export async function publishListing(page: Page, title: string, serial: string, price = "120", photo?: Buffer) {
  await page.goto("/en/sell");
  await page.getByLabel("Category").selectOption({ index: 2 });
  await page.getByLabel("Title").fill(title);
  await page.getByLabel("Serial number").fill(serial);
  await page.getByLabel("Price in euros").fill(price);
  if (photo) {
    await page.locator('input[name="photos"]').setInputFiles({ name: "photo.jpg", mimeType: "image/jpeg", buffer: photo });
  }
  await page.getByRole("button", { name: "Publish listing" }).click();
  await page.waitForURL(/\/en\/listing\//);
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  return page.url();
}
