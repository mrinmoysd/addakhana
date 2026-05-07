/**
 * Fallback schema creation script — runs the SQL equivalent of `prisma db push`
 * using the pg client directly. Use this if `prisma db push` fails.
 *
 * Usage:
 *   DATABASE_URL="postgresql://..." node scripts/create-schema.mjs
 */

import pg from "pg";

const { Client } = pg;
const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error("ERROR: DATABASE_URL env var is required");
  process.exit(1);
}

const client = new Client({ connectionString: DATABASE_URL });

const SQL = `
-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enum
DO $$ BEGIN
  CREATE TYPE "CouponStatus" AS ENUM ('active', 'used', 'expired');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- campaigns
CREATE TABLE IF NOT EXISTS campaigns (
  id              SERIAL PRIMARY KEY,
  target_count    INT NOT NULL DEFAULT 500,
  target_avg_pct  INT NOT NULL DEFAULT 10,
  is_active       BOOLEAN NOT NULL DEFAULT true,
  started_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at        TIMESTAMPTZ
);

-- customers
CREATE TABLE IF NOT EXISTS customers (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name     VARCHAR(100) NOT NULL,
  mobile        VARCHAR(15)  NOT NULL UNIQUE,
  email         VARCHAR(150),
  promo_code    VARCHAR(20)  NOT NULL UNIQUE,
  discount_pct  SMALLINT     NOT NULL,
  coupon_status "CouponStatus" NOT NULL DEFAULT 'active',
  campaign_id   INT NOT NULL REFERENCES campaigns(id),
  registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-update updated_at on customers
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS customers_updated_at ON customers;
CREATE TRIGGER customers_updated_at
  BEFORE UPDATE ON customers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- discount_pool
CREATE TABLE IF NOT EXISTS discount_pool (
  id              SERIAL PRIMARY KEY,
  campaign_id     INT NOT NULL REFERENCES campaigns(id),
  discount_value  SMALLINT NOT NULL,
  is_assigned     BOOLEAN NOT NULL DEFAULT false,
  assigned_to     UUID UNIQUE REFERENCES customers(id)
);

-- admin_users
CREATE TABLE IF NOT EXISTS admin_users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username      VARCHAR(50) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
`;

try {
  await client.connect();
  console.log("✓ Connected to Supabase");
  await client.query(SQL);
  console.log("✓ Schema created — all tables ready");
} catch (err) {
  console.error("✗ Schema creation failed:", err.message);
  process.exit(1);
} finally {
  await client.end();
}
