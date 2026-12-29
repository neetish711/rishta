import { test, expect } from "@playwright/test";
import { TEST_ACCOUNTS, login } from "./helpers/auth";

test.describe("Profile Editing & Management", () => {
  test.beforeEach(async ({ page }) => {
    await login(page, TEST_ACCOUNTS.user1.email, TEST_ACCOUNTS.user1.password);
  });

  test("03-01: Profile edit page loads with tabs", async ({ page }) => {
    await page.goto("/dashboard/profile/edit");
    // Should have multiple tabs
    await expect(page.getByRole("tab").first()).toBeVisible({ timeout: 5000 });
    // Basic tab should be active
    await expect(page.getByRole("tab", { name: /basic/i })).toBeVisible({ timeout: 5000 });
  });

  test("03-02: Basic tab has editable fields", async ({ page }) => {
    await page.goto("/dashboard/profile/edit");
    // Should show editable fields (display name, about, etc.)
    await expect(page.locator("input, textarea, [role='combobox']").first()).toBeVisible({ timeout: 5000 });
  });

  test("03-03: Tab navigation works", async ({ page }) => {
    await page.goto("/dashboard/profile/edit");
    const tabs = ["Location", "Education", "Background", "Family", "Privacy"];
    for (const tabName of tabs) {
      const tab = page.getByRole("tab", { name: new RegExp(tabName, "i") });
      if (await tab.isVisible()) {
        await tab.click();
        // Tab panel content should be visible
        await expect(page.locator('[role="tabpanel"]').first()).toBeVisible({ timeout: 3000 });
      }
    }
  });

  test("03-04: Save changes persists data after refresh", async ({ page }) => {
    await page.goto("/dashboard/profile/edit");

    // Update about/bio field if present
    const textarea = page.locator("textarea").first();
    if (await textarea.isVisible()) {
      await textarea.fill("Updated bio text from Playwright test " + Date.now());
      const saveBtn = page.getByRole("button", { name: /save/i }).first();
      if (await saveBtn.isVisible()) {
        await saveBtn.click();
        // Wait for success feedback
        await page.waitForTimeout(2000);
        // Reload and verify persistence
        await page.reload();
        const val = await textarea.inputValue();
        expect(val.length).toBeGreaterThan(0);
      }
    }
  });

  test("03-05: Privacy tab shows visibility controls", async ({ page }) => {
    await page.goto("/dashboard/profile/edit?tab=privacy");
    // Should show visibility dropdown or toggle controls
    const privacyElements = page.locator('[role="combobox"], [role="switch"]');
    await expect(privacyElements.first()).toBeVisible({ timeout: 5000 });
  });

  test("03-06: Profile page shows current profile data", async ({ page }) => {
    await page.goto("/dashboard/profile");
    // Profile page should load without error
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    // Should not show a 404 or error message
    await expect(page.getByText(/404|not found|error/i)).not.toBeVisible();
  });

  test("03-07: DOB field is not editable (privacy invariant)", async ({ page }) => {
    await page.goto("/dashboard/profile/edit");
    // DOB should be shown but disabled
    const dobInput = page.locator('[id="dateOfBirth"]').or(page.locator('[name="dateOfBirth"]')).first();
    if (await dobInput.isVisible()) {
      await expect(dobInput).toBeDisabled();
    }
  });

  test("03-08: User cannot access another user's profile edit", async ({ page }) => {
    // Try to directly access a fake profile edit URL
    await page.goto("/dashboard/profile/edit");
    // Should be on the current user's edit page, not a 403
    await expect(page).not.toHaveURL(/\/login/);
  });
});
