import { test, expect } from "@playwright/test";
import { TEST_ACCOUNTS, login } from "./helpers/auth";

test.describe("Matchmaker Workflows", () => {
  test("06-01: Matchmaker can access matchmaker dashboard", async ({ page }) => {
    await login(page, TEST_ACCOUNTS.matchmaker1.email, TEST_ACCOUNTS.matchmaker1.password);
    await page.goto("/dashboard/matchmaker");
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/404|server error|not authorised|not authorized/i)).not.toBeVisible();
  });

  test("06-02: Matchmaker sidebar shows matchmaker navigation", async ({ page }) => {
    await login(page, TEST_ACCOUNTS.matchmaker1.email, TEST_ACCOUNTS.matchmaker1.password);
    await page.goto("/dashboard");
    // Matchmaker specific nav items should be visible
    const mmLink = page.getByRole("link", { name: /matchmaker|clients|collaboration/i }).first();
    await expect(mmLink).toBeVisible({ timeout: 5000 });
  });

  test("06-03: Matchmaker clients page loads", async ({ page }) => {
    await login(page, TEST_ACCOUNTS.matchmaker1.email, TEST_ACCOUNTS.matchmaker1.password);
    await page.goto("/dashboard/matchmaker/clients");
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/404|server error/i)).not.toBeVisible();
  });

  test("06-04: Matchmaker clients shows list or empty state", async ({ page }) => {
    await login(page, TEST_ACCOUNTS.matchmaker1.email, TEST_ACCOUNTS.matchmaker1.password);
    await page.goto("/dashboard/matchmaker/clients");
    await page.waitForLoadState("networkidle");
    const hasClients = (await page.locator("table tr, [class*='card']").count()) > 0;
    const hasEmpty = await page.getByText(/no clients|add your first|invite clients/i).isVisible().catch(() => false);
    expect(hasClients || hasEmpty).toBeTruthy();
  });

  test("06-05: Matchmaker collaboration page loads", async ({ page }) => {
    await login(page, TEST_ACCOUNTS.matchmaker1.email, TEST_ACCOUNTS.matchmaker1.password);
    await page.goto("/dashboard/matchmaker/collaboration");
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/404|server error/i)).not.toBeVisible();
  });

  test("06-06: Non-matchmaker cannot access matchmaker area", async ({ page }) => {
    await login(page, TEST_ACCOUNTS.user1.email, TEST_ACCOUNTS.user1.password);
    await page.goto("/dashboard/matchmaker");
    // Should redirect or show access denied — not show matchmaker tools
    await page.waitForLoadState("networkidle");
    const isRedirected = page.url().includes("/dashboard") && !page.url().includes("/matchmaker");
    const showsError = await page.getByText(/access denied|not authorised|not authorized|forbidden|not a matchmaker/i).isVisible().catch(() => false);
    const redirectedToLogin = page.url().includes("/login");
    expect(isRedirected || showsError || redirectedToLogin).toBeTruthy();
  });

  test("06-07: Matchmaker profile page loads", async ({ page }) => {
    await login(page, TEST_ACCOUNTS.matchmaker1.email, TEST_ACCOUNTS.matchmaker1.password);
    await page.goto("/dashboard/matchmaker");
    // Matchmaker profile details should be visible
    await expect(page.getByText(/sunita|sharma rishta|experience/i).first()).toBeVisible({ timeout: 5000 });
  });

  test("06-08: Second matchmaker has separate session from first", async ({ page }) => {
    await login(page, TEST_ACCOUNTS.matchmaker2.email, TEST_ACCOUNTS.matchmaker2.password);
    await page.goto("/dashboard/matchmaker");
    // Should show matchmaker2's name, not matchmaker1's
    await expect(page.getByText(/ramesh|thakur vivah/i).first()).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/sunita/i)).not.toBeVisible();
  });
});
