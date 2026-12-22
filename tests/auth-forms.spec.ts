import { test, expect } from "@playwright/test";

test.describe("auth forms render and validate", () => {
  test("login form shows validation on empty submit", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: /sign in|log in/i }).click();
    // Zod/RHF validation should surface field errors, not navigate away
    await expect(page).toHaveURL(/\/login/);
    await expect(
      page.locator("text=/required|invalid|enter/i").first(),
    ).toBeVisible();
  });

  test("register form renders all required fields", async ({ page }) => {
    await page.goto("/register");
    await expect(page.locator('input[type="email"], input[name*="email" i]').first()).toBeVisible();
    await expect(page.locator('input[type="password"]').first()).toBeVisible();
  });

  test("forgot password form accepts email field", async ({ page }) => {
    await page.goto("/forgot-password");
    await expect(
      page.locator('input[type="email"], input[name*="email" i]').first(),
    ).toBeVisible();
  });

  test("login link preserves next param", async ({ page }) => {
    await page.goto("/account");
    await page.waitForURL(/\/login/);
    expect(page.url()).toContain("next=");
  });
});
