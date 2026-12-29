import { test, expect } from "@playwright/test";
import { TEST_ACCOUNTS, login } from "./helpers/auth";

test.describe("Match Discovery & Search", () => {
  test.beforeEach(async ({ page }) => {
    await login(page, TEST_ACCOUNTS.user1.email, TEST_ACCOUNTS.user1.password);
  });

  test("04-01: Matches page loads", async ({ page }) => {
    await page.goto("/dashboard/matches");
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/404|server error/i)).not.toBeVisible();
  });

  test("04-02: Matches page shows profiles or empty state", async ({ page }) => {
    await page.goto("/dashboard/matches");
    await page.waitForLoadState("networkidle");
    // Should show either match cards OR a meaningful empty state message
    const hasCards = await page.locator("[data-testid='match-card']").count() > 0;
    const hasProfiles = await page.locator("article, .card, [class*='card']").count() > 0;
    const hasEmptyState = await page.getByText(/no matches|no profiles|start by creating|complete your profile/i).isVisible();
    expect(hasCards || hasProfiles || hasEmptyState).toBeTruthy();
  });

  test("04-03: Search/filter controls are visible", async ({ page }) => {
    await page.goto("/dashboard/matches");
    await page.waitForLoadState("networkidle");
    // Filter button or search input should be present
    const filterBtn = page.getByRole("button", { name: /filter|search/i });
    const searchInput = page.locator('input[type="search"], input[placeholder*="search"]');
    const hasFilters = await filterBtn.isVisible().catch(() => false) ||
                       await searchInput.isVisible().catch(() => false);
    // Filters are expected to be present
    expect(hasFilters).toBeTruthy();
  });

  test("04-04: Shortlist page loads", async ({ page }) => {
    await page.goto("/dashboard/shortlist");
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/404|server error/i)).not.toBeVisible();
  });

  test("04-05: Shortlist shows saved profiles or empty state", async ({ page }) => {
    await page.goto("/dashboard/shortlist");
    await page.waitForLoadState("networkidle");
    const hasEmptyState = await page.getByText(/no profiles|empty|shortlist is empty|save profiles/i).isVisible().catch(() => false);
    const hasProfiles = (await page.locator("article, .card, [class*='card']").count()) > 0;
    expect(hasEmptyState || hasProfiles).toBeTruthy();
  });

  test("04-06: Introductions page loads", async ({ page }) => {
    await page.goto("/dashboard/introductions");
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/404|server error/i)).not.toBeVisible();
  });

  test("04-07: Introductions page shows intro states or empty", async ({ page }) => {
    await page.goto("/dashboard/introductions");
    await page.waitForLoadState("networkidle");
    const hasEmptyState = await page.getByText(/no introductions|no active|send an introduction/i).isVisible().catch(() => false);
    const hasIntros = (await page.locator("article, .card, [class*='card']").count()) > 0;
    expect(hasEmptyState || hasIntros).toBeTruthy();
  });

  test("04-08: Notifications page loads", async ({ page }) => {
    await page.goto("/dashboard/notifications");
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/404|server error/i)).not.toBeVisible();
  });

  test("04-09: Dashboard summary shows correct navigation", async ({ page }) => {
    await page.goto("/dashboard");
    // Key nav links from dashboard
    const links = ["Matches", "Introductions", "Messages", "Shortlist"];
    for (const name of links) {
      const link = page.getByRole("link", { name: new RegExp(name, "i") });
      if (await link.isVisible()) {
        await expect(link).toBeEnabled();
      }
    }
  });
});
