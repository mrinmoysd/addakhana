/**
 * Production setup script — run once after deploying to Supabase.
 *
 * Does two things:
 *   1. Creates the admin user with a bcrypt-hashed password
 *   2. Seeds the first campaign (500 slots, 10% avg discount)
 *
 * Usage:
 *   DATABASE_URL="postgresql://..." ADMIN_PASSWORD="yourpassword" node scripts/setup-production.mjs
 *
 * After running, copy the printed ADMIN_PASSWORD_HASH into your Vercel env vars.
 */

import bcrypt from "bcrypt";
import pg from "pg";

const { Client } = pg;

// ─── Config ──────────────────────────────────────────────────────────────────

const DATABASE_URL = process.env.DATABASE_URL;
const ADMIN_USERNAME = process.env.ADMIN_USERNAME ?? "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const CAMPAIGN_COUNT = parseInt(process.env.CAMPAIGN_COUNT ?? "500", 10);
const CAMPAIGN_AVG = parseInt(process.env.CAMPAIGN_AVG ?? "10", 10);

if (!DATABASE_URL) {
  console.error("ERROR: DATABASE_URL env var is required");
  process.exit(1);
}
if (!ADMIN_PASSWORD) {
  console.error("ERROR: ADMIN_PASSWORD env var is required");
  console.error("Example: ADMIN_PASSWORD='my_secure_password' node scripts/setup-production.mjs");
  process.exit(1);
}

// ─── Discount engine (inline) ─────────────────────────────────────────────────

const BUCKETS = [
  { min: 1,  max: 4,  weight: 10 },
  { min: 5,  max: 7,  weight: 15 },
  { min: 8,  max: 12, weight: 50 },
  { min: 13, max: 16, weight: 15 },
  { min: 17, max: 20, weight: 10 },
];
const TOTAL_WEIGHT = BUCKETS.reduce((s, b) => s + b.weight, 0);

function randomIntInRange(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function pickBucket() {
  let r = Math.random() * TOTAL_WEIGHT;
  for (const bucket of BUCKETS) { r -= bucket.weight; if (r <= 0) return bucket; }
  return BUCKETS[BUCKETS.length - 1];
}
function fisherYatesShuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
function generateDiscountPool(targetCount, targetAvgPct) {
  const requiredSum = targetCount * targetAvgPct;
  const pool = [];
  for (let i = 0; i < targetCount; i++) {
    const bucket = pickBucket();
    pool.push(randomIntInRange(bucket.min, bucket.max));
  }
  let delta = requiredSum - pool.reduce((s, v) => s + v, 0);
  const indices = Array.from({ length: targetCount }, (_, i) => i);
  let maxIterations = targetCount * 20;
  while (delta !== 0 && maxIterations-- > 0) {
    fisherYatesShuffle(indices);
    for (const i of indices) {
      if (delta === 0) break;
      if (delta > 0 && pool[i] < 20) { pool[i]++; delta--; }
      else if (delta < 0 && pool[i] > 1) { pool[i]--; delta++; }
    }
  }
  if (delta !== 0) throw new Error(`Pool generation failed: delta=${delta}`);
  return fisherYatesShuffle(pool);
}

// ─── Main ─────────────────────────────────────────────────────────────────────

const client = new Client({ connectionString: DATABASE_URL });

try {
  await client.connect();
  console.log("✓ Connected to Supabase");

  // ── 1. Hash admin password ──────────────────────────────────────────────────
  process.stdout.write("  Hashing admin password (bcrypt cost 12)…");
  const hash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  console.log(" done.");

  console.log("\n╔══════════════════════════════════════════════════════════╗");
  console.log("║  IMPORTANT — copy this into Vercel environment variables ║");
  console.log("╚══════════════════════════════════════════════════════════╝");
  console.log(`ADMIN_USERNAME=${ADMIN_USERNAME}`);
  console.log(`ADMIN_PASSWORD_HASH=${hash}`);
  console.log("");

  // ── 2. Insert admin user ────────────────────────────────────────────────────
  const existingAdmin = await client.query(
    "SELECT id FROM admin_users WHERE username = $1",
    [ADMIN_USERNAME]
  );

  if (existingAdmin.rows.length > 0) {
    // Update existing admin password hash
    await client.query(
      "UPDATE admin_users SET password_hash = $1 WHERE username = $2",
      [hash, ADMIN_USERNAME]
    );
    console.log(`✓ Updated admin user '${ADMIN_USERNAME}' (password hash refreshed)`);
  } else {
    await client.query(
      `INSERT INTO admin_users (id, username, password_hash, created_at)
       VALUES (gen_random_uuid(), $1, $2, NOW())`,
      [ADMIN_USERNAME, hash]
    );
    console.log(`✓ Created admin user '${ADMIN_USERNAME}'`);
  }

  // ── 3. Check for existing campaign ─────────────────────────────────────────
  const existingCampaign = await client.query(
    "SELECT id FROM campaigns WHERE is_active = true LIMIT 1"
  );
  if (existingCampaign.rows.length > 0) {
    console.log(`✓ Active campaign already exists (id=${existingCampaign.rows[0].id}) — skipping campaign seed`);
    console.log("  Use the /admin/campaign page to reset if needed.");
    await client.end();
    process.exit(0);
  }

  // ── 4. Generate discount pool ───────────────────────────────────────────────
  process.stdout.write(`  Generating ${CAMPAIGN_COUNT} discount values (avg=${CAMPAIGN_AVG}%)…`);
  const pool = generateDiscountPool(CAMPAIGN_COUNT, CAMPAIGN_AVG);
  const sum = pool.reduce((s, v) => s + v, 0);
  console.log(` done. Sum=${sum}, actual avg=${(sum / pool.length).toFixed(2)}%`);

  // ── 5. Insert campaign + pool in a transaction ──────────────────────────────
  await client.query("BEGIN");

  const campaignResult = await client.query(
    `INSERT INTO campaigns (target_count, target_avg_pct, is_active, started_at)
     VALUES ($1, $2, true, NOW()) RETURNING id`,
    [CAMPAIGN_COUNT, CAMPAIGN_AVG]
  );
  const campaignId = campaignResult.rows[0].id;

  // Bulk insert pool in chunks of 500 to avoid hitting parameter limits
  const CHUNK = 500;
  for (let i = 0; i < pool.length; i += CHUNK) {
    const chunk = pool.slice(i, i + CHUNK);
    const values = chunk.map((v, j) => `($${j * 2 + 1}, $${j * 2 + 2})`).join(", ");
    const params = chunk.flatMap((v) => [campaignId, v]);
    await client.query(
      `INSERT INTO discount_pool (campaign_id, discount_value) VALUES ${values}`,
      params
    );
  }

  await client.query("COMMIT");

  console.log(`✓ Campaign #${campaignId} seeded — ${CAMPAIGN_COUNT} discount slots ready`);
  console.log("\n✓ Production setup complete. The app is ready to accept registrations.");

} catch (err) {
  await client.query("ROLLBACK").catch(() => {});
  console.error("\n✗ Setup failed:", err.message);
  process.exit(1);
} finally {
  await client.end();
}
