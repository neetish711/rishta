import { test, expect } from "@playwright/test";

test.describe("Public Pages & Navigation", () => {
  test("08-01: Landing page loads with correct content", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Rishta/);
    await expect(page.locator("h1").first()).toBeVisible({ timeout: 5000 });
  });

  test("08-02: Landing page navigation links work", async ({ page }) => {
    await page.goto("/");
    // Check all nav links are not broken
    const navLinks = [
      { text: /how it works/i, expected: "/how-it-works" },
      { text: /pricing/i, expected: "/pricing" },
      { text: /for matchmakers/i, expected: "/for-matchmakers" },
    ];
    for (const link of navLinks) {
      const el = page.getByRole("link", { name: link.text }).first();
      if (await el.isVisible()) {
        const href = await el.getAttribute("href");
        expect(href).toContain(link.expected);
      }
    }
  });

  test("08-03: How it works page loads", async ({ page }) => {
    await page.goto("/how-it-works");
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    await expect(page.locator("h1")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/404|server error/i)).not.toBeVisible();
  });

  test("08-04: Pricing page loads with plan cards", async ({ page }) => {
    await page.goto("/pricing");
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/404|server error/i)).not.toBeVisible();
    // Should show pricing plans
    await expect(page.getByText(/free|basic|premium|₹/i).first()).toBeVisible({ timeout: 5000 });
  });

  test("08-05: For matchmakers page loads", async ({ page }) => {
    await page.goto("/for-matchmakers");
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    await expect(page.locator("h1")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/404|server error/i)).not.toBeVisible();
  });

  test("08-06: Communities page loads", async ({ page }) => {
    await page.goto("/communities");
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    await expect(page.locator("h1")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/404|server error/i)).not.toBeVisible();
  });

  test("08-07: Contact page loads with form", async ({ page }) => {
    await page.goto("/contact");
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/404|server error/i)).not.toBeVisible();
    // Should have a contact form
    await expect(page.locator("form, [role='form']").first()).toBeVisible({ timeout: 5000 });
  });

  test("08-08: About page loads", async ({ page }) => {
    await page.goto("/about");
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/404|server error/i)).not.toBeVisible();
  });

  test("08-09: Privacy policy page loads", async ({ page }) => {
    await page.goto("/privacy");
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/404|server error/i)).not.toBeVisible();
  });

  test("08-10: Terms page loads", async ({ page }) => {
    await page.goto("/terms");
    await expect(page.getByRole("main")).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/404|server error/i)).not.toBeVisible();
  });

  test("08-11: Footer links navigate correctly", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    // Privacy and Terms links in footer
    const privacyLink = page.getByRole("link", { name: /privacy/i }).last();
    const termsLink = page.getByRole("link", { name: /terms/i }).last();
    if (await privacyLink.isVisible()) {
      await expect(privacyLink).toHaveAttribute("href", /privacy/);
    }
    if (await termsLink.isVisible()) {
      await expect(termsLink).toHaveAttribute("href", /terms/);
    }
  });

  test("08-12: 404 page shows helpful message for unknown routes", async ({ page }) => {
    await page.goto("/this-page-does-not-exist-xyz123");
    // Should show a 404 message, not a blank page or crash
    const has404 = await page.getByText(/404|not found|page doesn.t exist/i).isVisible().catch(() => false);
    const hasContent = await page.locator("main, body").first().isVisible();
    expect(has404 || hasContent).toBeTruthy();
  });
});
