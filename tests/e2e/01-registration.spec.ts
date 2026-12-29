import { test, expect } from "@playwright/test";
import { TEST_ACCOUNTS, newTestUser, loginAs } from "./helpers/auth";

test.describe("Registration & Login", () => {
  test("01-01: Landing page loads and explains Rishta purpose", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Rishta/);
    // Hero section with main value proposition
    await expect(page.locator("h1")).toBeVisible();
    // Navigation links present
    await expect(page.getByRole("link", { name: /sign in|log in|login/i }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /register|get started|join/i }).first()).toBeVisible();
  });

  test("01-02: Register page loads with correct fields", async ({ page }) => {
    await page.goto("/register");
    await expect(page.locator('[id="name"]')).toBeVisible();
    await expect(page.locator('[id="email"]')).toBeVisible();
    await expect(page.locator('[id="password"]')).toBeVisible();
    await expect(page.locator('[id="confirmPassword"]')).toBeVisible();
    // Role selector
    await expect(page.getByRole("combobox").first()).toBeVisible();
  });

  test("01-03: Registration form validates empty submission", async ({ page }) => {
    await page.goto("/register");
    await page.click('[type="submit"]');
    // Should show validation errors, not crash
    await expect(page.locator(".text-destructive").first()).toBeVisible({ timeout: 5000 });
    // Should still be on register page
    await expect(page).toHaveURL(/\/register/);
  });

  test("01-04: Registration form validates invalid email", async ({ page }) => {
    await page.goto("/register");
    // Disable native browser validation so React Hook Form can show its errors
    await page.evaluate(() => document.querySelectorAll("form").forEach(f => f.setAttribute("novalidate", "")));
    await page.fill('[id="name"]', "Test User");
    await page.fill('[id="email"]', "not-an-email");
    await page.fill('[id="password"]', "TestPass@123");
    await page.fill('[id="confirmPassword"]', "TestPass@123");
    await page.click('[type="submit"]');
    await expect(page.locator(".text-destructive").first()).toBeVisible({ timeout: 5000 });
    await expect(page).toHaveURL(/\/register/);
  });

  test("01-05: Registration form validates weak password", async ({ page }) => {
    await page.goto("/register");
    await page.fill('[id="name"]', "Test User");
    await page.fill('[id="email"]', "weakpass@test.com");
    await page.fill('[id="password"]', "weak");
    await page.fill('[id="confirmPassword"]', "weak");
    await page.click('[type="submit"]');
    await expect(page.locator(".text-destructive").first()).toBeVisible({ timeout: 5000 });
  });

  test("01-06: Registration form validates password mismatch", async ({ page }) => {
    await page.goto("/register");
    await page.fill('[id="name"]', "Test User");
    await page.fill('[id="email"]', "mismatch@test.com");
    await page.fill('[id="password"]', "TestPass@123");
    await page.fill('[id="confirmPassword"]', "DifferentPass@123");
    await page.click('[type="submit"]');
    await expect(page.locator(".text-destructive")).toContainText(/do not match/i, { timeout: 5000 });
  });

  test("01-07: Successful registration with new account", async ({ page }) => {
    const freshUser = newTestUser();
    await page.goto("/register");
    // Select Individual role (default)
    await page.fill('[id="name"]', freshUser.name);
    await page.fill('[id="email"]', freshUser.email);
    await page.fill('[id="password"]', freshUser.password);
    await page.fill('[id="confirmPassword"]', freshUser.password);

    await page.click('[type="submit"]');

    // Should redirect to onboarding or dashboard; allow generous time for first-time compilation
    await page.waitForURL(/\/(dashboard|onboarding)/, { timeout: 60000 });
    await expect(page).not.toHaveURL(/\/register/);
  });

  test("01-08: Duplicate email registration is rejected", async ({ page }) => {
    await page.goto("/register");
    await page.fill('[id="name"]', "Duplicate User");
    await page.fill('[id="email"]', TEST_ACCOUNTS.user1.email);
    await page.fill('[id="password"]', "TestPass@123");
    await page.fill('[id="confirmPassword"]', "TestPass@123");
    await page.click('[type="submit"]');

    // Should show error toast or inline error, not crash
    await expect(page.locator('[role="status"], .text-destructive, [data-state]').first()).toBeVisible({ timeout: 8000 });
    // Should remain on register
    await expect(page).toHaveURL(/\/register/);
  });

  test("01-09: Login page loads with correct fields", async ({ page }) => {
    await page.goto("/login");
    await expect(page.locator('[id="email"]')).toBeVisible();
    await expect(page.locator('[id="password"]')).toBeVisible();
    await expect(page.getByRole("link", { name: /forgot/i })).toBeVisible();
  });

  test("01-10: Login with invalid credentials shows error", async ({ page }) => {
    await page.goto("/login");
    await page.fill('[id="email"]', "wrong@example.com");
    await page.fill('[id="password"]', "WrongPass@123");
    await page.click('[type="submit"]');
    // Should show error message
    await expect(page.locator('[role="status"]').first().or(page.locator(".text-destructive").first())).toBeVisible({ timeout: 8000 });
    await expect(page).toHaveURL(/\/login/);
  });

  test("01-11: Successful login as individual user", async ({ page }) => {
    await loginAs(page, "user1");
    await expect(page).not.toHaveURL(/\/login/);
    await expect(page).toHaveURL(/\/dashboard/);
    // Dashboard should show user name
    await expect(page.getByText(/arjun|welcome/i).first()).toBeVisible({ timeout: 5000 });
  });

  test("01-12: Session persists after page refresh", async ({ page }) => {
    await loginAs(page, "user1");

    // Refresh the page
    await page.reload();
    await page.waitForLoadState("networkidle");
    // Still on dashboard
    await expect(page).not.toHaveURL(/\/login/);
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test("01-13: Logout works correctly", async ({ page }) => {
    await loginAs(page, "user1");

    // Find sign out in settings or sidebar
    await page.goto("/dashboard/settings");
    await expect(page.getByRole("button", { name: /sign out|log out/i })).toBeVisible({ timeout: 5000 });
    await page.getByRole("button", { name: /sign out|log out/i }).click();
    // Should be redirected away from dashboard
    await page.waitForURL(/\/(login|$)/, { timeout: 8000 });
  });

  test("01-14: Unauthenticated access to dashboard redirects to login", async ({ page }) => {
    await page.goto("/dashboard");
    await page.waitForURL(/\/login/, { timeout: 8000 });
  });

  test("01-15: Login as platform admin shows admin nav", async ({ page }) => {
    await loginAs(page, "admin");
    // Admin section heading "ADMIN" or admin nav links like "Users", "Profiles" should appear
    await expect(
      page.getByText("ADMIN", { exact: true })
        .or(page.getByRole("link", { name: /overview|users|profiles|matchmakers/i }).nth(1))
    ).toBeVisible({ timeout: 5000 });
  });

  test("01-16: Forgot password page loads and shows anti-enumeration success", async ({ page }) => {
    await page.goto("/forgot-password");
    await page.fill('[id="email"]', "doesnotexist@example.com");
    await page.click('[type="submit"]');
    // Anti-enumeration: "Check your email" CardTitle appears on success (regardless of whether email exists)
    await expect(page.getByText("Check your email")).toBeVisible({ timeout: 8000 });
  });

  test("01-17: Register as matchmaker role selection works", async ({ page }) => {
    await page.goto("/register");
    // Change to Matchmaker role
    await page.click('[role="combobox"]');
    await page.getByRole("option", { name: /matchmaker/i }).click();
    // Form should still show
    await expect(page.locator('[id="name"]')).toBeVisible();
    await expect(page.locator('[id="email"]')).toBeVisible();
  });
});
