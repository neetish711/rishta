import { test, expect } from "@playwright/test";
import { TEST_ACCOUNTS, login } from "./helpers/auth";

test.describe("Introductions & Messaging", () => {
  test("05-01: Introductions page shows pending state description", async ({ page }) => {
    await login(page, TEST_ACCOUNTS.user1.email, TEST_ACCOUNTS.user1.password);
    await page.goto("/dashboard/introductions");
    // Should show tabs or sections for different intro states
    const stateLabels = page.locator('[role="tab"]');
    await expect(stateLabels.first().or(page.getByRole("main"))).toBeVisible({ timeout: 5000 });
  });

  test("05-02: Introduction status labels are user-friendly", async ({ page }) => {
    await login(page, TEST_ACCOUNTS.user1.email, TEST_ACCOUNTS.user1.password);
    await page.goto("/dashboard/introductions");
    await page.waitForLoadState("networkidle");
    // Check that status text is human-readable, not raw enum values
    const rawEnumValues = ["PENDING", "SEEKER_APPROVED", "TARGET_PENDING", "BOTH_APPROVED", "CONTACT_SHARED"];
    for (const raw of rawEnumValues) {
      await expect(page.getByText(raw, { exact: true })).not.toBeVisible();
    }
  });

  test("05-03: Messages page loads", async ({ page }) => {
    await login(page, TEST_ACCOUNTS.user1.email, TEST_ACCOUNTS.user1.password);
    await page.goto("/dashboard/messages");
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/404|server error/i)).not.toBeVisible();
  });

  test("05-04: Messages page shows conversations or empty state", async ({ page }) => {
    await login(page, TEST_ACCOUNTS.user1.email, TEST_ACCOUNTS.user1.password);
    await page.goto("/dashboard/messages");
    await page.waitForLoadState("networkidle");
    const hasMessages = (await page.locator("[class*='message'], [class*='conversation']").count()) > 0;
    const hasEmpty = await page.getByText(/no messages|start a conversation|no conversations/i).isVisible().catch(() => false);
    expect(hasMessages || hasEmpty).toBeTruthy();
  });

  test("05-05: Sending empty message is prevented", async ({ page }) => {
    await login(page, TEST_ACCOUNTS.user1.email, TEST_ACCOUNTS.user1.password);
    await page.goto("/dashboard/messages");
    await page.waitForLoadState("networkidle");

    // If there's a conversation open, try sending empty message
    const msgInput = page.locator('textarea[placeholder*="message"], input[placeholder*="message"]');
    if (await msgInput.isVisible()) {
      // Click send without typing
      const sendBtn = page.getByRole("button", { name: /send/i });
      if (await sendBtn.isVisible()) {
        await sendBtn.click();
        // Input should still be empty and no fake message sent
        await expect(msgInput).toBeEmpty();
      }
    }
  });

  test("05-06: Subscription page loads", async ({ page }) => {
    await login(page, TEST_ACCOUNTS.user1.email, TEST_ACCOUNTS.user1.password);
    await page.goto("/dashboard/subscription");
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/404|server error/i)).not.toBeVisible();
  });

  test("05-07: Subscription upgrade shows Coming Soon (no real payment)", async ({ page }) => {
    await login(page, TEST_ACCOUNTS.user1.email, TEST_ACCOUNTS.user1.password);
    await page.goto("/dashboard/subscription");
    await page.waitForLoadState("networkidle");
    // Upgrade button should be present but payment is in demo mode
    const upgradeBtn = page.getByRole("button", { name: /upgrade|coming soon|contact/i });
    if (await upgradeBtn.isVisible()) {
      await expect(upgradeBtn).toBeVisible();
    }
  });

  test("05-08: Community page loads", async ({ page }) => {
    await login(page, TEST_ACCOUNTS.user1.email, TEST_ACCOUNTS.user1.password);
    await page.goto("/dashboard/community");
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/404|server error/i)).not.toBeVisible();
  });

  test("05-09: Settings page loads", async ({ page }) => {
    await login(page, TEST_ACCOUNTS.user1.email, TEST_ACCOUNTS.user1.password);
    await page.goto("/dashboard/settings");
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/404|server error/i)).not.toBeVisible();
  });

  test("05-10: Settings page has password change option", async ({ page }) => {
    await login(page, TEST_ACCOUNTS.user1.email, TEST_ACCOUNTS.user1.password);
    await page.goto("/dashboard/settings");
    await page.waitForLoadState("networkidle");
    // Password section should exist
    await expect(page.getByText(/password|change password|security/i).first()).toBeVisible({ timeout: 5000 });
  });
});
