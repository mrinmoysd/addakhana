/**
 * Registration API E2E test script — Phase 8 QA
 *
 * Tests the /api/register endpoint against a running local dev server.
 * Covers: validation, honeypot, duplicate mobile, campaign availability, success.
 *
 * Prerequisites:
 *   1. Local dev server running: npm run dev
 *   2. Active campaign seeded in DB
 *   3. DATABASE_URL + UPSTASH_* env vars set in .env
 *
 * Run with: node scripts/test-registration.mjs
 */

const BASE = process.env.BASE ?? "http://localhost:3000";
const ENDPOINT = `${BASE}/api/register`;

// ─── Helpers ─────────────────────────────────────────────────────────────────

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

async function post(body) {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

// Unique mobile per test run to avoid polluting the DB on repeated runs
const RUN_ID = Date.now().toString().slice(-4);
const VALID_MOBILE = `9${RUN_ID}000001`;

// ─── Test suite ───────────────────────────────────────────────────────────────

process.stdout.write(`\nAddakhana Registration API — E2E Tests\n${'─'.repeat(50)}\n\n`);
process.stdout.write(`Target: ${ENDPOINT}\nRun ID: ${RUN_ID}\n\n`);

// 1. Validation — missing required fields
await test("Missing full_name returns 422", async () => {
  const { status } = await post({ mobile: "9876543210" });
  assert(status === 422, `expected 422, got ${status}`);
});

await test("Empty full_name returns 422", async () => {
  const { status } = await post({ full_name: "", mobile: "9876543210" });
  assert(status === 422, `expected 422, got ${status}`);
});

await test("Short full_name (1 char) returns 422", async () => {
  const { status } = await post({ full_name: "A", mobile: "9876543210" });
  assert(status === 422, `expected 422, got ${status}`);
});

await test("Missing mobile returns 422", async () => {
  const { status } = await post({ full_name: "Test User" });
  assert(status === 422, `expected 422, got ${status}`);
});

await test("9-digit mobile returns 422", async () => {
  const { status } = await post({ full_name: "Test User", mobile: "987654321" });
  assert(status === 422, `expected 422, got ${status}`);
});

await test("11-digit mobile returns 422", async () => {
  const { status } = await post({ full_name: "Test User", mobile: "98765432100" });
  assert(status === 422, `expected 422, got ${status}`);
});

await test("Non-numeric mobile returns 422", async () => {
  const { status } = await post({ full_name: "Test User", mobile: "abcdefghij" });
  assert(status === 422, `expected 422, got ${status}`);
});

await test("Invalid email returns 422", async () => {
  const { status } = await post({
    full_name: "Test User", mobile: "9876543210",
    email: "not-an-email",
  });
  assert(status === 422, `expected 422, got ${status}`);
});

// 2. Honeypot — website field filled (bot)
await test("Honeypot field filled returns 201 silently (no error)", async () => {
  // Must appear to succeed (silent accept) — not reveal honeypot to bots
  const { status } = await post({
    full_name: "Bot User",
    mobile: "9000000000",
    website: "http://spam.example.com", // honeypot
  });
  // Should return 201 with fake promo code (silent accept)
  assert(status === 201, `expected 201 (honeypot silent accept), got ${status}`);
});

// 3. Happy path — first registration
await test("Valid registration returns 201 with promo code", async () => {
  const { status, data } = await post({
    full_name: "Tanmoy Bhadra",
    mobile: VALID_MOBILE,
    email: "tanmoy@example.com",
  });
  assert(status === 201, `expected 201, got ${status} — ${JSON.stringify(data)}`);
  assert(data.success === true, "expected success: true");
  assert(typeof data.promo_code === "string", "expected promo_code string");
  assert(/^ADDA-[A-Z0-9]{6}$/i.test(data.promo_code), `invalid promo_code format: ${data.promo_code}`);
  assert(typeof data.discount_pct === "number", "expected discount_pct number");
  assert(data.discount_pct >= 1 && data.discount_pct <= 20, `discount_pct out of range: ${data.discount_pct}`);
  process.stdout.write(`     Code: ${data.promo_code} · Discount: ${data.discount_pct}%\n`);
});

// 4. Duplicate mobile — same number, different name
await test("Duplicate mobile returns 409", async () => {
  const { status, data } = await post({
    full_name: "Different Name",
    mobile: VALID_MOBILE, // same mobile as above
  });
  assert(status === 409, `expected 409, got ${status}`);
  assert(data.error === "DUPLICATE_MOBILE", `expected DUPLICATE_MOBILE, got ${data.error}`);
});

// 5. Duplicate — must NOT reveal existing promo code
await test("Duplicate 409 response does NOT expose promo code", async () => {
  const { data } = await post({ full_name: "Spy User", mobile: VALID_MOBILE });
  assert(!data.promo_code, "409 response must not contain promo_code");
  assert(!data.discount_pct, "409 response must not contain discount_pct");
});

// 6. Optional email — omitted entirely is valid
await test("Registration without email returns 201", async () => {
  const mobileNoEmail = `9${RUN_ID}000002`;
  const { status } = await post({ full_name: "No Email User", mobile: mobileNoEmail });
  assert(status === 201, `expected 201, got ${status}`);
});

// 7. Email optional — blank string treated as no email
await test("Registration with empty email string returns 201", async () => {
  const mobileEmptyEmail = `9${RUN_ID}000003`;
  const { status } = await post({ full_name: "Empty Email", mobile: mobileEmptyEmail, email: "" });
  assert(status === 201, `expected 201, got ${status}`);
});

// ─── Results ──────────────────────────────────────────────────────────────────

process.stdout.write(`\nResults:\n${results.join('\n')}\n`);
process.stdout.write(`\n${'─'.repeat(50)}\n`);
process.stdout.write(`Total: ${passed} passed, ${failed} failed\n`);

if (failed > 0) {
  process.stdout.write(`\n⚠ Some tests failed. Check dev server logs for details.\n`);
  process.stdout.write(`  Note: 410 (campaign full / no active campaign) is expected if DB has no seeded campaign.\n`);
}

process.stdout.write(`\nRegistration API: ${failed === 0 ? '✓ ALL TESTS PASSED' : '✗ FAILURES DETECTED'}\n`);
process.exit(failed > 0 ? 1 : 0);
