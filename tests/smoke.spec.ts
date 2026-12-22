import { test, expect } from "@playwright/test";

const PUBLIC_ROUTES = [
  "/",
  "/about",
  "/cities",
  "/communities",
  "/events",
  "/businesses",
  "/promotions",
  "/culture",
  "/jobs",
  "/companies",
  "/contact",
  "/waitlist",
  "/community-guidelines",
  "/safety",
  "/child-safety",
  "/whatsapp-notice",
  "/privacy",
  "/terms",
  "/delete-account",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
];

const PROTECTED_ROUTES = [
  "/account",
  "/messages",
  "/notifications",
  "/moderation",
  "/candidate",
  "/employer",
  "/business/mine",
  "/jobs/new",
  "/jobs/saved",
  "/jobs/applications",
  "/events/new",
  "/businesses/new",
  "/promotions/new",
  "/culture/submit",
  "/admin",
  "/admin/users",
  "/admin/culture",
];

test.describe("public routes", () => {
  for (const route of PUBLIC_ROUTES) {
    test(`${route} returns 200`, async ({ page }) => {
      const res = await page.goto(route);
      expect(res?.status()).toBe(200);
      await expect(page.locator("body")).not.toBeEmpty();
    });
  }
});

test.describe("protected routes redirect to login", () => {
  for (const route of PROTECTED_ROUTES) {
    test(`${route} redirects unauthenticated users`, async ({ page }) => {
      await page.goto(route);
      await page.waitForURL(/\/login/);
      expect(page.url()).toContain("/login");
    });
  }
});

test.describe("unknown routes", () => {
  // NOTE: under Cache Components PPR the HTTP status stays 200 once the shell
  // is flushed; notFound() renders the not-found UI + noindex instead.
  // See docs/QUALITY_ASSURANCE_REPORT.md.
  test("nonexistent culture article shows not-found UI", async ({ page }) => {
    await page.goto("/culture/does-not-exist-xyz");
    await expect(
      page.getByText(/could not be found|404/i).first(),
    ).toBeVisible();
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute(
      "content",
      /noindex/,
    );
  });
});
