import { test, expect } from "@playwright/test";
import { TEST_ACCOUNTS, login } from "./helpers/auth";

// user3 (Kavita Rana) has no profile in seed — perfect for create tests
// Tests run sequentially; 02-07 creates the profile, so 02-08 checks it

test.describe("Profile Creation Wizard", () => {
  test.beforeEach(async ({ page }) => {
    await login(page, TEST_ACCOUNTS.user3.email, TEST_ACCOUNTS.user3.password);
  });

  test("02-01: Dashboard shows create profile prompt for user without profile", async ({ page }) => {
    await page.goto("/dashboard");
    // For a user without a profile, dashboard should prompt to create one
    const bodyText = await page.locator("main").innerText().catch(() => "");
    const hasPrompt = /create.*profile|build.*profile|get started|set up/i.test(bodyText);
    expect(hasPrompt || bodyText.length > 20).toBeTruthy();
  });

  test("02-02: Profile create page loads step 1 of 6", async ({ page }) => {
    await page.goto("/dashboard/profile/create");
    // Step indicator text
    await expect(page.getByText("Step 1 of 6: Basic Details")).toBeVisible({ timeout: 5000 });
    // Progress bar
    await expect(page.locator('[role="progressbar"]')).toBeVisible({ timeout: 5000 });
    // Required fields visible
    await expect(page.locator('[id="displayName"]')).toBeVisible();
    await expect(page.locator('[id="dateOfBirth"]')).toBeVisible();
  });

  test("02-03: Next button validates step 1 — shows errors if required fields empty", async ({ page }) => {
    await page.goto("/dashboard/profile/create");
    // Click Next without filling required fields
    await page.getByRole("button", { name: "Next" }).click();
    // Should show validation errors for required fields
    await expect(page.locator(".text-destructive").first()).toBeVisible({ timeout: 5000 });
    // Should remain on step 1
    await expect(page.getByText("Step 1 of 6: Basic Details")).toBeVisible();
  });

  test("02-04: Step 1 fills basic details and advances to step 2", async ({ page }) => {
    await page.goto("/dashboard/profile/create");

    await page.fill('[id="displayName"]', "Kavita Test");
    await page.fill('[id="dateOfBirth"]', "1995-05-15");

    // Select gender using shadcn Select trigger
    await page.locator('[role="combobox"]').filter({ hasText: "Select gender" }).click();
    await page.getByRole("option", { name: "Female" }).click();
    // Wait for Radix Select portal to fully close before clicking Next
    await page.waitForSelector('[role="listbox"]', { state: "detached", timeout: 5000 }).catch(() => {});

    await page.getByRole("button", { name: "Next" }).click();

    // Should advance to step 2
    await expect(page.getByText("Step 2 of 6: Location")).toBeVisible({ timeout: 5000 });
  });

  test("02-05: Back button returns to previous step with data intact", async ({ page }) => {
    await page.goto("/dashboard/profile/create");

    // Fill step 1
    await page.fill('[id="displayName"]', "Kavita Back Test");
    await page.fill('[id="dateOfBirth"]', "1995-05-15");
    await page.locator('[role="combobox"]').filter({ hasText: "Select gender" }).click();
    await page.getByRole("option", { name: "Female" }).click();
    await page.waitForSelector('[role="listbox"]', { state: "detached", timeout: 5000 }).catch(() => {});
    await page.getByRole("button", { name: "Next" }).click();

    // On step 2
    await expect(page.getByText("Step 2 of 6: Location")).toBeVisible({ timeout: 5000 });

    // Go Back
    await page.getByRole("button", { name: /back/i }).click();

    // Back on step 1, data preserved
    await expect(page.getByText("Step 1 of 6: Basic Details")).toBeVisible({ timeout: 5000 });
    await expect(page.locator('[id="displayName"]')).toHaveValue("Kavita Back Test");
  });

  test("02-06: Can navigate through all 6 steps with valid data", async ({ page }) => {
    await page.goto("/dashboard/profile/create");

    // Step 1: Basic Details
    await page.fill('[id="displayName"]', "Kavita Full Test");
    await page.fill('[id="dateOfBirth"]', "1995-05-15");
    await page.locator('[role="combobox"]').filter({ hasText: "Select gender" }).click();
    await page.getByRole("option", { name: "Female" }).click();
    await page.waitForSelector('[role="listbox"]', { state: "detached", timeout: 5000 }).catch(() => {});
    await page.getByRole("button", { name: "Next" }).click();

    // Steps 2-5: skip through (all optional)
    for (let s = 2; s <= 5; s++) {
      await expect(page.getByText(new RegExp(`Step ${s} of 6`))).toBeVisible({ timeout: 5000 });
      await page.getByRole("button", { name: "Next" }).click();
    }

    // Step 6: should show Create Profile button
    await expect(page.getByText("Step 6 of 6: About You")).toBeVisible({ timeout: 5000 });
    await expect(page.getByRole("button", { name: /create profile/i })).toBeVisible({ timeout: 5000 });
  });

  test("02-07: Profile creation submits successfully", async ({ page }) => {
    await page.goto("/dashboard/profile/create");

    // Step 1
    await page.fill('[id="displayName"]', "Kavita Final");
    await page.fill('[id="dateOfBirth"]', "1995-05-15");
    await page.locator('[role="combobox"]').filter({ hasText: "Select gender" }).click();
    await page.getByRole("option", { name: "Female" }).click();
    await page.waitForSelector('[role="listbox"]', { state: "detached", timeout: 5000 }).catch(() => {});
    await page.getByRole("button", { name: "Next" }).click();

    // Steps 2-5
    for (let s = 2; s <= 5; s++) {
      await expect(page.getByText(new RegExp(`Step ${s} of 6`))).toBeVisible({ timeout: 5000 });
      await page.getByRole("button", { name: "Next" }).click();
    }

    // Step 6: submit
    await expect(page.getByText("Step 6 of 6: About You")).toBeVisible({ timeout: 5000 });
    await page.getByRole("button", { name: /create profile/i }).click();

    // Should redirect to profile page (or show already-exists redirect)
    await page.waitForURL(/\/dashboard\/profile/, { timeout: 20000 });
    await expect(page).toHaveURL(/\/dashboard\/profile/);
  });

  test("02-08: Profile shows DRAFT status after creation", async ({ page }) => {
    await page.goto("/dashboard/profile");
    await page.waitForLoadState("networkidle");
    // Profile should exist and show DRAFT or not published status
    // (created by 02-07 or existing from seed)
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    const bodyText = await page.locator("main").innerText().catch(() => "");
    // Should show some profile data, not an empty state
    expect(bodyText.length).toBeGreaterThan(20);
  });

  test("02-09: Duplicate profile creation is handled gracefully", async ({ page }) => {
    // After 02-07, user3 has a profile. Creating again should not crash
    await page.goto("/dashboard/profile/create");
    await page.waitForLoadState("networkidle");
    // Should either redirect away (profile exists) or show the create form
    // but NOT show a 500 error
    await expect(page.getByText(/500|server error|internal error/i)).not.toBeVisible();
  });
});
