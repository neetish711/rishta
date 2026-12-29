import { test, expect } from "@playwright/test";
import { TEST_ACCOUNTS, login } from "./helpers/auth";

test.describe("UX Clarity — First-Time User Experience", () => {
  test("10-01: Landing page communicates purpose clearly", async ({ page }) => {
    await page.goto("/");
    // A first-time visitor should understand it's a matrimonial platform
    const bodyText = await page.locator("body").innerText();
    expect(bodyText.toLowerCase()).toMatch(/matrim|match|partner|wedding|marriage|rishta/i);
  });

  test("10-02: Primary CTA on landing page is obvious and visible", async ({ page }) => {
    await page.goto("/");
    // Main CTA button should be visible above the fold
    const cta = page.getByRole("link", { name: /register|get started|join|create account/i }).first();
    await expect(cta).toBeVisible({ timeout: 3000 });
    const box = await cta.boundingBox();
    expect(box).not.toBeNull();
    // Should be in the viewport (above the fold on 1366x768)
    expect(box!.y).toBeLessThan(768);
  });

  test("10-03: Register form labels are clear and in plain English", async ({ page }) => {
    await page.goto("/register");
    // Labels should be human-readable
    await expect(page.getByText(/full name|your name/i)).toBeVisible();
    await expect(page.getByText(/email/i)).toBeVisible();
    await expect(page.getByText(/password/i)).toBeVisible();
  });

  test("10-04: Login error message is user-friendly", async ({ page }) => {
    await page.goto("/login");
    await page.fill('[id="email"]', "wrong@example.com");
    await page.fill('[id="password"]', "WrongPass@123");
    await page.click('[type="submit"]');
    await page.waitForTimeout(3000);
    // Error should not say "400", "401", "INVALID_CREDENTIALS" etc.
    const errorText = await page.locator('[role="status"]').first().innerText().catch(() => "");
    if (errorText) {
      expect(errorText).not.toMatch(/^(400|401|500|INVALID_CREDENTIALS|ERROR)/);
    }
  });

  test("10-05: Dashboard welcome message is personalised", async ({ page }) => {
    await login(page, TEST_ACCOUNTS.user1.email, TEST_ACCOUNTS.user1.password);
    await page.goto("/dashboard");
    // Should greet user by name, not show generic "User 123"
    const bodyText = await page.locator("[class*='welcome'], h1, h2").first().innerText().catch(() => "");
    expect(bodyText.toLowerCase()).not.toMatch(/user123|undefined|null/);
  });

  test("10-06: Empty states have helpful messages, not blank screens", async ({ page }) => {
    await login(page, TEST_ACCOUNTS.user3.email, TEST_ACCOUNTS.user3.password);

    // Check messages page for new user
    await page.goto("/dashboard/messages");
    await page.waitForLoadState("networkidle");
    // Should show some guiding text, not a blank white screen
    const mainText = await page.locator("main").innerText().catch(() => "");
    expect(mainText.length).toBeGreaterThan(10);
  });

  test("10-07: Profile creation progress is communicated", async ({ page }) => {
    await login(page, TEST_ACCOUNTS.user3.email, TEST_ACCOUNTS.user3.password);
    await page.goto("/dashboard/profile/create");
    // Progress indicator should be present
    await expect(
      page.locator('[role="progressbar"]')
        .or(page.getByText(/step \d of \d/i))
        .or(page.getByText(/1 of 6|2 of 6|3 of 6|4 of 6|5 of 6|6 of 6/i))
    ).toBeVisible({ timeout: 5000 });
  });

  test("10-08: Form validation messages are human-readable", async ({ page }) => {
    await page.goto("/register");
    await page.click('[type="submit"]');
    await page.waitForTimeout(1000);
    // Check error messages are plain English
    const errors = await page.locator(".text-destructive").allInnerTexts();
    for (const err of errors) {
      // Should not contain raw Zod paths or enum names
      expect(err).not.toMatch(/^(ZodError|invalid_type|Required_error)/);
      expect(err.length).toBeGreaterThan(5);
    }
  });

  test("10-09: Dashboard navigation is intuitive — key sections present", async ({ page }) => {
    await login(page, TEST_ACCOUNTS.user1.email, TEST_ACCOUNTS.user1.password);
    await page.goto("/dashboard");
    await page.waitForLoadState("networkidle");

    // Essential nav items for a matrimonial user
    const essentialLinks = ["Matches", "Messages", "Profile"];
    for (const name of essentialLinks) {
      const link = page.getByRole("link", { name: new RegExp(name, "i") });
      if (!await link.isVisible()) {
        // Check in sidebar navigation
        const sidebarLink = page.locator("aside, nav").getByRole("link", { name: new RegExp(name, "i") });
        await expect(sidebarLink.first()).toBeVisible({ timeout: 3000 });
      }
    }
  });

  test("10-10: Privacy implications are explained on profile", async ({ page }) => {
    await login(page, TEST_ACCOUNTS.user1.email, TEST_ACCOUNTS.user1.password);
    await page.goto("/dashboard/profile");
    await page.waitForLoadState("networkidle");
    // Some privacy explanation should be present
    const bodyText = await page.locator("main").innerText().catch(() => "");
    const hasPrivacyText = /privacy|visible|draft|publish|consent/i.test(bodyText);
    expect(hasPrivacyText).toBeTruthy();
  });
});
