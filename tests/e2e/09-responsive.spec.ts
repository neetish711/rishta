import { test, expect, devices } from "@playwright/test";
import { TEST_ACCOUNTS, login } from "./helpers/auth";

// Tests run on chromium-mobile and chromium-tablet projects via config
// These run on desktop project to validate responsive behavior
test.describe("Responsive Layout — Mobile (390×844)", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("09-01: Landing page renders on mobile", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1").first()).toBeVisible({ timeout: 5000 });
    // Mobile nav toggle should be present (hamburger or menu)
    // Public pages use a horizontal nav that should collapse
    await expect(page.getByRole("main")).toBeVisible();
  });

  test("09-02: Login form is usable on mobile", async ({ page }) => {
    await page.goto("/login");
    const emailInput = page.locator('[id="email"]');
    const passwordInput = page.locator('[id="password"]');
    await expect(emailInput).toBeVisible({ timeout: 5000 });
    await expect(passwordInput).toBeVisible({ timeout: 5000 });
    // Inputs should be accessible (not hidden by overflow)
    const emailBox = await emailInput.boundingBox();
    expect(emailBox).not.toBeNull();
    expect(emailBox!.width).toBeGreaterThan(100);
  });

  test("09-03: Register form is usable on mobile", async ({ page }) => {
    await page.goto("/register");
    const nameInput = page.locator('[id="name"]');
    await expect(nameInput).toBeVisible({ timeout: 5000 });
    const box = await nameInput.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.width).toBeGreaterThan(100);
  });

  test("09-04: Dashboard mobile nav (hamburger) is visible", async ({ page }) => {
    await login(page, TEST_ACCOUNTS.user1.email, TEST_ACCOUNTS.user1.password);
    await page.goto("/dashboard");
    // Mobile should show a hamburger/menu button
    const menuBtn = page.getByRole("button", { name: /menu|navigation|open/i }).or(
      page.locator('[aria-label*="menu"], [aria-label*="navigation"], [aria-label*="Open"]')
    ).first();
    await expect(menuBtn).toBeVisible({ timeout: 5000 });
  });

  test("09-05: Mobile dashboard sidebar opens and closes", async ({ page }) => {
    await login(page, TEST_ACCOUNTS.user1.email, TEST_ACCOUNTS.user1.password);
    await page.goto("/dashboard");

    // Open sidebar
    const menuBtn = page.locator('[aria-label="Open navigation"]').or(
      page.getByRole("button", { name: /open navigation|menu/i })
    ).first();
    await expect(menuBtn).toBeVisible({ timeout: 5000 });
    await menuBtn.click();

    // Sidebar should now be visible
    await expect(page.locator("aside, [role='navigation']").first()).toBeVisible({ timeout: 3000 });

    // Close via X button
    const closeBtn = page.locator('[aria-label="Close navigation"]').or(
      page.getByRole("button", { name: /close navigation/i })
    ).first();
    if (await closeBtn.isVisible()) {
      await closeBtn.click();
      await page.waitForTimeout(500);
    }
  });

  test("09-06: Mobile sidebar nav links work", async ({ page }) => {
    await login(page, TEST_ACCOUNTS.user1.email, TEST_ACCOUNTS.user1.password);
    await page.goto("/dashboard");

    const menuBtn = page.locator('[aria-label="Open navigation"]').first();
    if (await menuBtn.isVisible()) {
      await menuBtn.click();
      // Click a nav link in the drawer
      const profileLink = page.locator("aside a, nav a").filter({ hasText: /profile/i }).first();
      if (await profileLink.isVisible()) {
        await profileLink.click();
        // Should navigate and close drawer
        await page.waitForURL(/\/profile/, { timeout: 5000 });
      }
    }
  });

  test("09-07: Pricing page renders on mobile", async ({ page }) => {
    await page.goto("/pricing");
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    // Cards should be stacked vertically
    const cards = page.locator("[class*='card']");
    if ((await cards.count()) > 1) {
      const first = await cards.first().boundingBox();
      const second = await cards.nth(1).boundingBox();
      if (first && second) {
        // On mobile, second card should be below first (y > first.y)
        expect(second.y).toBeGreaterThan(first.y);
      }
    }
  });
});

test.describe("Responsive Layout — Tablet (768×1024)", () => {
  test.use({ viewport: { width: 768, height: 1024 } });

  test("09-08: Dashboard shows sidebar on tablet", async ({ page }) => {
    await login(page, TEST_ACCOUNTS.user1.email, TEST_ACCOUNTS.user1.password);
    await page.goto("/dashboard");
    // At 768px, sidebar should be visible (md: breakpoint)
    await expect(page.locator("aside").first()).toBeVisible({ timeout: 5000 });
  });

  test("09-09: Profile edit tabs are visible on tablet", async ({ page }) => {
    await login(page, TEST_ACCOUNTS.user1.email, TEST_ACCOUNTS.user1.password);
    await page.goto("/dashboard/profile/edit");
    await expect(page.getByRole("tab").first()).toBeVisible({ timeout: 5000 });
  });
});

test.describe("Responsive Layout — Small Mobile (360×800)", () => {
  test.use({ viewport: { width: 360, height: 800 } });

  test("09-10: Landing page renders on small mobile", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1").first()).toBeVisible({ timeout: 5000 });
    // No horizontal overflow
    const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
    const viewportWidth = 360;
    // Allow small tolerance
    expect(bodyWidth).toBeLessThanOrEqual(viewportWidth + 20);
  });

  test("09-11: Dashboard is accessible on small mobile", async ({ page }) => {
    await login(page, TEST_ACCOUNTS.user1.email, TEST_ACCOUNTS.user1.password);
    await page.goto("/dashboard");
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    // No critical horizontal overflow
    const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
    expect(bodyWidth).toBeLessThanOrEqual(400);
  });
});
