import { chromium } from "@playwright/test";

// Pre-warm the Next.js dev server before tests run.
// Authenticates via the API (not the UI form) and visits key routes to
// trigger on-demand compilation so individual tests don't hit cold-start delays.
async function globalSetup() {
  const browser = await chromium.launch();
  const context = await browser.newContext({ baseURL: "http://localhost:3000" });

  try {
    // Step 1: Get CSRF token
    const csrfRes = await context.request.get("/api/auth/csrf");
    const { csrfToken } = await csrfRes.json();

    // Step 2: Sign in via API to get the session cookie
    await context.request.post("/api/auth/callback/credentials", {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      data: `email=user%40rishta.dev&password=Admin%40123&csrfToken=${encodeURIComponent(csrfToken)}&redirect=false&json=true`,
    });

    const page = await context.newPage();
    page.setDefaultNavigationTimeout(300000);
    page.setDefaultTimeout(300000);

    // Step 3: Visit dashboard (triggers compilation of the entire (dashboard) route group)
    await page.goto("http://localhost:3000/dashboard", { waitUntil: "load" });
    console.log(`\nGlobal setup: /dashboard loaded (${page.url()})`);

    // Step 4: Warm additional routes
    const routes = [
      "/dashboard/profile",
      "/dashboard/profile/create",
      "/dashboard/matches",
      "/dashboard/messages",
      "/dashboard/introductions",
      "/dashboard/settings",
    ];
    for (const route of routes) {
      try {
        await page.goto(`http://localhost:3000${route}`, { waitUntil: "load", timeout: 60000 });
        console.log(`Global setup: ${route} loaded`);
      } catch {
        // Non-fatal — route may compile on first test access
      }
    }
  } catch (err) {
    // Global setup failures are non-fatal: tests run cold but may be slower
    console.warn("\nGlobal setup warning:", err instanceof Error ? err.message : err);
  } finally {
    await browser.close();
  }
}

export default globalSetup;
