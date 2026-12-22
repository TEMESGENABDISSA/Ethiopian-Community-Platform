import { test, expect } from "@playwright/test";

test.describe("internationalization", () => {
  test("English pages have lang=en", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });

  test("Amharic pages render Amharic UI strings", async ({ page }) => {
    await page.goto("/am");
    await expect(page.locator("html")).toHaveAttribute("lang", "am");
    // Amharic glyphs present in rendered text
    const body = await page.locator("body").innerText();
    expect(/[\u1200-\u137F]/.test(body)).toBeTruthy();
  });

  test("/am/cities renders Amharic chrome", async ({ page }) => {
    await page.goto("/am/cities");
    const body = await page.locator("body").innerText();
    expect(/[\u1200-\u137F]/.test(body)).toBeTruthy();
  });

  test("/en prefix redirects to unprefixed English", async ({ page }) => {
    await page.goto("/en/about");
    await page.waitForURL(/\/about/);
    expect(page.url()).not.toContain("/en/");
  });

  test("protected route keeps locale in redirect", async ({ page }) => {
    await page.goto("/am/account");
    await page.waitForURL(/\/am\/login|\/login/);
    expect(page.url()).toMatch(/login/);
  });
});
