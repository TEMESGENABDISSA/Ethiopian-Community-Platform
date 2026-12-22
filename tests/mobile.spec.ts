import { test, expect } from "@playwright/test";

const VIEWPORT = { width: 375, height: 812 };
const ROUTES = ["/", "/cities", "/communities", "/culture", "/jobs", "/events"];

test.describe("mobile viewport (375px)", () => {
  test.use({ viewport: VIEWPORT });

  for (const route of ROUTES) {
    test(`${route} has no horizontal overflow`, async ({ page }) => {
      await page.goto(route);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);
    });
  }

  test("hamburger menu opens and shows nav links", async ({ page }) => {
    await page.goto("/");
    const menuButton = page.getByRole("button", { name: /menu|navigation/i }).first();
    await menuButton.click();
    await expect(
      page.getByRole("link", { name: /communities|cities/i }).first(),
    ).toBeVisible();
  });

  test("auth pages usable on mobile", async ({ page }) => {
    await page.goto("/login");
    await expect(page.locator('input[type="email"], input[name*="email" i]').first()).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });
});
