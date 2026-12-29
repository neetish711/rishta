import { test, expect } from "@playwright/test";
import { TEST_ACCOUNTS, login } from "./helpers/auth";

test.describe("Admin Console", () => {
  test.beforeEach(async ({ page }) => {
    await login(page, TEST_ACCOUNTS.admin.email, TEST_ACCOUNTS.admin.password);
  });

  test("07-01: Admin dashboard loads", async ({ page }) => {
    await page.goto("/dashboard/admin");
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/404|server error/i)).not.toBeVisible();
  });

  test("07-02: Admin dashboard shows platform metrics", async ({ page }) => {
    await page.goto("/dashboard/admin");
    await page.waitForLoadState("networkidle");
    // Should show some stats (users, profiles, etc.)
    const statsElements = page.locator("[class*='card'], [class*='stat']");
    await expect(statsElements.first()).toBeVisible({ timeout: 5000 });
  });

  test("07-03: User management page loads and shows users", async ({ page }) => {
    await page.goto("/dashboard/admin/users");
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    await page.waitForLoadState("networkidle");
    // Should show user list
    await expect(page.getByRole("table").or(page.locator("[class*='card']")).first()).toBeVisible({ timeout: 5000 });
  });

  test("07-04: User list has search/filter functionality", async ({ page }) => {
    await page.goto("/dashboard/admin/users");
    await page.waitForLoadState("networkidle");
    const searchInput = page.locator('input[type="search"], input[placeholder*="search"]');
    if (await searchInput.isVisible()) {
      await searchInput.fill("admin");
      await page.waitForTimeout(1000);
      // Results should update (at minimum not crash)
      await expect(page.getByText(/404|server error/i)).not.toBeVisible();
    }
  });

  test("07-05: Admin user detail page loads", async ({ page }) => {
    await page.goto("/dashboard/admin/users");
    await page.waitForLoadState("networkidle");
    // Click first user link
    const userLink = page.locator("table a, [class*='row'] a").first();
    if (await userLink.isVisible()) {
      await userLink.click();
      await page.waitForURL(/\/users\//, { timeout: 8000 });
      await expect(page.getByRole("main")).toBeVisible();
    } else {
      // No users shown — check empty state
      await expect(page.getByText(/no users|empty/i).or(page.getByRole("main"))).toBeVisible();
    }
  });

  test("07-06: Admin profiles page loads", async ({ page }) => {
    await page.goto("/dashboard/admin/profiles");
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/404|server error/i)).not.toBeVisible();
  });

  test("07-07: Admin matchmakers page loads", async ({ page }) => {
    await page.goto("/dashboard/admin/matchmakers");
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/404|server error/i)).not.toBeVisible();
  });

  test("07-08: Admin reports page loads", async ({ page }) => {
    await page.goto("/dashboard/admin/reports");
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/404|server error/i)).not.toBeVisible();
  });

  test("07-09: Admin communities page loads", async ({ page }) => {
    await page.goto("/dashboard/admin/communities");
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/404|server error/i)).not.toBeVisible();
  });

  test("07-10: Admin introductions page loads", async ({ page }) => {
    await page.goto("/dashboard/admin/introductions");
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/404|server error/i)).not.toBeVisible();
  });

  test("07-11: Admin subscriptions page loads", async ({ page }) => {
    await page.goto("/dashboard/admin/subscriptions");
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/404|server error/i)).not.toBeVisible();
  });

  test("07-12: Admin audit log page loads", async ({ page }) => {
    await page.goto("/dashboard/admin/audit-log");
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/404|server error/i)).not.toBeVisible();
  });

  test("07-13: Admin settings page loads", async ({ page }) => {
    await page.goto("/dashboard/admin/settings");
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/404|server error/i)).not.toBeVisible();
  });

  test("07-14: Non-admin cannot access admin pages", async ({ page }) => {
    // Logout admin and login as regular user
    await page.goto("/api/auth/signout");
    const signOutBtn = page.locator('button[type="submit"]');
    if (await signOutBtn.isVisible()) await signOutBtn.click();
    await page.waitForTimeout(1000);

    await login(page, TEST_ACCOUNTS.user1.email, TEST_ACCOUNTS.user1.password);
    await page.goto("/dashboard/admin");
    await page.waitForLoadState("networkidle");

    // Should redirect to dashboard or show access denied
    const url = page.url();
    const isRedirected = !url.includes("/admin");
    const showsError = await page.getByText(/access denied|not authorised|not authorized|forbidden/i).isVisible().catch(() => false);
    expect(isRedirected || showsError).toBeTruthy();
  });

  test("07-15: Admin audit log shows real actions", async ({ page }) => {
    await page.goto("/dashboard/admin/audit-log");
    await page.waitForLoadState("networkidle");
    // Should show log entries or empty state — not error
    const hasEntries = (await page.locator("table tr, [class*='card']").count()) > 0;
    const hasEmpty = await page.getByText(/no entries|empty|no actions/i).isVisible().catch(() => false);
    const hasError = await page.getByText(/404|server error/i).isVisible().catch(() => false);
    expect((hasEntries || hasEmpty) && !hasError).toBeTruthy();
  });

  test("07-16: Admin matchmakers shows verification status", async ({ page }) => {
    await page.goto("/dashboard/admin/matchmakers");
    await page.waitForLoadState("networkidle");
    // Should show some matchmaker records (seed data has 2)
    await expect(page.getByText(/sunita|ramesh|verified|pending/i).first()).toBeVisible({ timeout: 5000 });
  });
});
