import { type Page, type BrowserContext } from "@playwright/test";

export const TEST_ACCOUNTS = {
  admin: { email: "admin@rishta.dev", password: "Admin@123", name: "Platform Admin" },
  matchmaker1: { email: "matchmaker@rishta.dev", password: "Admin@123", name: "Sunita Sharma" },
  matchmaker2: { email: "matchmaker2@rishta.dev", password: "Admin@123", name: "Ramesh Thakur" },
  user1: { email: "user@rishta.dev", password: "Admin@123", name: "Arjun Thakur" },
  user2: { email: "user2@rishta.dev", password: "Admin@123", name: "Priya Verma" },
  user3: { email: "user3@rishta.dev", password: "Admin@123", name: "Kavita Rana" },
  family: { email: "family@rishta.dev", password: "Admin@123", name: "Suresh Verma" },
};

export function newTestUser() {
  const ts = Date.now();
  return {
    email: `testpw.${ts}@rishta.dev`,
    password: "TestPass@123",
    name: `Test PW User ${ts}`,
  };
}

export const NEW_USER = newTestUser();

// Authenticate via API requests (bypasses form UI entirely).
// Sets the NextAuth session cookie directly in the browser context so
// the page can navigate to /dashboard without touching the login form.
async function loginViaApi(context: BrowserContext, email: string, password: string) {
  // 1. Get CSRF token (required by NextAuth for POST endpoints)
  const csrfRes = await context.request.get("/api/auth/csrf");
  const csrfBody = await csrfRes.json();
  const csrfToken: string = csrfBody.csrfToken ?? "";

  // 2. POST credentials to NextAuth's callback endpoint
  const signInRes = await context.request.post("/api/auth/callback/credentials", {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    data: `email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}&csrfToken=${encodeURIComponent(csrfToken)}&redirect=false&json=true`,
  });

  // A 200 or 302 means auth succeeded and the session cookie was set.
  // The cookie is now available in the browser context.
  if (!signInRes.ok() && signInRes.status() !== 302) {
    throw new Error(`Auth API returned ${signInRes.status()} for ${email}`);
  }
}

export async function login(page: Page, email: string, password: string) {
  await loginViaApi(page.context(), email, password);
  // Navigate to dashboard now that the session cookie is set
  await page.goto("/dashboard", { waitUntil: "load" });
  await page.waitForURL(/\/dashboard/, { timeout: 120000 });
}

export async function logout(page: Page) {
  await page.goto("/api/auth/signout", { waitUntil: "domcontentloaded" });
  const signOutBtn = page.locator('button[type="submit"]');
  if (await signOutBtn.isVisible()) {
    await signOutBtn.click();
  }
  await page.waitForURL(/\/(login|$)/, { timeout: 8000 }).catch(() => {});
}

export async function loginAs(page: Page, role: keyof typeof TEST_ACCOUNTS) {
  const account = TEST_ACCOUNTS[role];
  await login(page, account.email, account.password);
}
