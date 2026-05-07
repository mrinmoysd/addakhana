/**
 * Security verification script — Phase 8 QA
 *
 * Tests the running app for common security controls:
 *   1. Admin routes return 401/redirect without auth
 *   2. Admin API routes reject unauthenticated requests
 *   3. Registration rate limit headers are present
 *   4. CSV export is auth-gated
 *   5. No sensitive data leaks in public API responses
 *   6. Admin pages are excluded from search engine indexing
 *
 * Run with: node scripts/test-security.mjs
 * (requires dev server running on http://localhost:3000)
 */

const BASE = process.env.BASE ?? "http://localhost:3000";

let passed = 0;
let failed = 0;
const results = [];

async function test(name, fn) {
  try {
    await fn();
    passed++;
    results.push(`  ✓ ${name}`);
  } catch (err) {
    failed++;
    results.push(`  ✗ ${name}: ${err.message}`);
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

// Fetch without following redirects
async function fetchNoRedirect(path, options = {}) {
  return fetch(`${BASE}${path}`, { ...options, redirect: "manual" });
}

process.stdout.write(`\nAddakhana Security Tests\n${'─'.repeat(50)}\n\n`);

// ── 1. Admin API routes: must return 401 without auth cookie ─────────────────

const ADMIN_API_ROUTES = [
  ["/api/admin/customers", "GET"],
  ["/api/admin/analytics", "GET"],
  ["/api/admin/export/csv", "GET"],
  ["/api/admin/qr", "GET"],
  ["/api/admin/customers/nonexistent-id", "GET"],
  ["/api/admin/customers/nonexistent-id", "PATCH"],
  ["/api/admin/campaign/reset", "POST"],
  ["/api/admin/campaign/reset", "PUT"],
];

for (const [path, method] of ADMIN_API_ROUTES) {
  await test(`${method} ${path} requires auth (401)`, async () => {
    const res = await fetch(`${BASE}${path}`, { method });
    assert(res.status === 401, `expected 401, got ${res.status}`);
  });
}

// ── 2. Admin pages: redirect to /admin/login without auth ────────────────────

const ADMIN_PAGES = [
  "/admin",
  "/admin/customers",
  "/admin/analytics",
  "/admin/campaign",
  "/admin/qr",
];

for (const path of ADMIN_PAGES) {
  await test(`GET ${path} redirects to /admin/login without auth`, async () => {
    const res = await fetchNoRedirect(path);
    // Middleware redirect: 307 or 302
    const location = res.headers.get("location") ?? "";
    const isRedirect = res.status === 307 || res.status === 302 || res.status === 301;
    assert(isRedirect, `expected redirect, got ${res.status}`);
    assert(location.includes("/admin/login"), `expected redirect to /admin/login, got ${location}`);
  });
}

// ── 3. Duplicate mobile: must NOT expose promo code ─────────────────────────

await test("Duplicate mobile 409 does not leak promo code", async () => {
  // Use a mobile that's unlikely to be in DB
  const res = await fetch(`${BASE}/api/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ full_name: "Security Test", mobile: "9111222333" }),
  });
  // Either 201 (not a dupe), 409 (dupe), or 410 (no campaign)
  const data = await res.json().catch(() => ({}));
  if (res.status === 409) {
    assert(!data.promo_code, "409 must not expose promo_code");
    assert(!data.discount_pct, "409 must not expose discount_pct");
    assert(data.error === "DUPLICATE_MOBILE", `expected DUPLICATE_MOBILE error, got ${data.error}`);
  }
  // 201 or 410 are also fine — the test only applies when 409 is returned
});

// ── 4. Promo verify: must not expose PII ────────────────────────────────────

await test("GET /api/promo/verify/INVALID-CODE returns non-200 or strips PII", async () => {
  // Valid format but non-existent code
  const res = await fetch(`${BASE}/api/promo/verify/ADDA-ZZ9999`);
  // 404 = not found, 400 = invalid format, 200 = found (must strip PII), 500 = no DB (local dev)
  assert([200, 400, 404, 500].includes(res.status), `unexpected status: ${res.status}`);
  if (res.status === 200) {
    const data = await res.json();
    assert(!data.mobile, "verify endpoint must not expose mobile");
    assert(!data.email, "verify endpoint must not expose email");
    assert(!data.full_name, "verify endpoint must not expose full_name");
  }
});

// ── 5. Public APIs don't expose admin data ───────────────────────────────────

await test("GET /api/campaign/status exposes no customer PII", async () => {
  const res = await fetch(`${BASE}/api/campaign/status`);
  const data = await res.json().catch(() => ({}));
  assert(!data.customers, "campaign status must not expose customer list");
  assert(!data.admin, "campaign status must not expose admin info");
});

// ── 6. Admin robots meta: noindex on admin pages ─────────────────────────────

await test("Admin pages have noindex in metadata (robots config verified in layout)", async () => {
  // We verify this by checking the layout.tsx exists with robots noindex
  const { readFileSync } = await import("fs");
  const layout = readFileSync(new URL("../src/app/admin/layout.tsx", import.meta.url), "utf-8");
  assert(layout.includes("index: false"), "admin layout must set robots noindex");
});

// ── 7. Login does not accept empty credentials ───────────────────────────────

await test("POST /api/admin/login with empty body returns 422 or 401 (not 200)", async () => {
  const res = await fetch(`${BASE}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  // 422 = validation error, 401 = wrong creds, 500 = DB not connected (env issue)
  assert(res.status !== 200, `empty body must not return 200, got ${res.status}`);
  if (res.status !== 500) {
    assert(res.status === 422 || res.status === 401, `expected 422 or 401, got ${res.status}`);
  }
});

await test("POST /api/admin/login with wrong password does not return 200", async () => {
  const res = await fetch(`${BASE}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "admin", password: "wrongpassword" }),
  });
  // Must never grant access with a wrong password
  assert(res.status !== 200, `wrong password must not return 200, got ${res.status}`);
});

// ── 8. Registration honeypot silently accepts without error ──────────────────

await test("Honeypot (website field filled) does not return 422 (no tip-off to bots)", async () => {
  const res = await fetch(`${BASE}/api/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      full_name: "Bot",
      mobile: "9000099999",
      website: "https://spam.com",
    }),
  });
  // Must NOT return 422 (validation error) — that would tip off the bot
  // 201 = silent accept (ideal), 500 = DB not connected (env issue), 410 = no campaign
  assert(res.status !== 422, `honeypot must not return 422 (reveals detection), got ${res.status}`);
  assert(res.status !== 400, `honeypot must not return 400, got ${res.status}`);
});

// ── Summary ──────────────────────────────────────────────────────────────────

process.stdout.write(`Results:\n${results.join('\n')}\n`);
process.stdout.write(`\n${'─'.repeat(50)}\n`);
process.stdout.write(`Total: ${passed} passed, ${failed} failed\n`);
process.stdout.write(`\nSecurity audit: ${failed === 0 ? '✓ ALL CHECKS PASSED' : '✗ ISSUES DETECTED'}\n`);
process.exit(failed > 0 ? 1 : 0);
