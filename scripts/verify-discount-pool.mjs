/**
 * Discount pool verification script — Phase 8 QA
 *
 * Runs the discount engine 100 times across several parameter combinations
 * and asserts the three hard spec requirements:
 *   1. Pool length === targetCount
 *   2. Sum === targetCount × targetAvgPct  (exact integer, no rounding)
 *   3. All values ∈ [1, 20]
 *
 * Additionally checks for the primary campaign (500 slots, 10% avg) that the
 * bell-curve core bucket (8–12%) holds ≥ 30% of the pool — confirming the
 * distribution is not degenerate.
 *
 * Run with: node scripts/verify-discount-pool.mjs
 */

// ─── Inline engine (mirrors src/lib/discount-engine.ts) ──────────────────────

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
  for (const bucket of BUCKETS) {
    r -= bucket.weight;
    if (r <= 0) return bucket;
  }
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

// ─── Test harness ─────────────────────────────────────────────────────────────

const TRIALS = 100;

// primaryOnly: set true to also check bell-curve shape (only valid when avg ≈ 10)
const CASES = [
  { targetCount: 500,  targetAvgPct: 10, checkBellCurve: true  }, // primary campaign spec
  { targetCount: 200,  targetAvgPct: 8,  checkBellCurve: false },
  { targetCount: 1000, targetAvgPct: 12, checkBellCurve: false },
  { targetCount: 50,   targetAvgPct: 15, checkBellCurve: false },
  { targetCount: 10,   targetAvgPct: 5,  checkBellCurve: false },
];

let totalPassed = 0;
let totalFailed = 0;
const failures = [];

for (const { targetCount, targetAvgPct, checkBellCurve } of CASES) {
  const requiredSum = targetCount * targetAvgPct;
  let casePassed = 0;
  let caseFailed = 0;

  process.stdout.write(`\nCase: count=${targetCount}, avg=${targetAvgPct}% (required sum=${requiredSum})\n`);

  for (let trial = 0; trial < TRIALS; trial++) {
    try {
      const pool = generateDiscountPool(targetCount, targetAvgPct);
      const sum = pool.reduce((s, v) => s + v, 0);
      const outOfRange = pool.filter((v) => v < 1 || v > 20);

      const errors = [];

      // Hard spec requirements
      if (pool.length !== targetCount)  errors.push(`length=${pool.length} (expected ${targetCount})`);
      if (sum !== requiredSum)          errors.push(`sum=${sum} (expected ${requiredSum})`);
      if (outOfRange.length > 0)        errors.push(`${outOfRange.length} value(s) outside [1,20]`);

      // Bell-curve check: only for primary campaign where buckets centre on 10%
      if (checkBellCurve) {
        const corePct = pool.filter((v) => v >= 8 && v <= 12).length / pool.length;
        if (corePct < 0.30) errors.push(`core bucket (8–12%) share too low: ${(corePct * 100).toFixed(1)}%`);
      }

      if (errors.length > 0) {
        caseFailed++;
        failures.push(`  [${targetCount},${targetAvgPct}] trial ${trial + 1}: ${errors.join('; ')}`);
      } else {
        casePassed++;
      }
    } catch (err) {
      caseFailed++;
      failures.push(`  [${targetCount},${targetAvgPct}] trial ${trial + 1}: threw ${err.message}`);
    }
  }

  const status = caseFailed === 0 ? '✓ PASS' : `✗ FAIL (${caseFailed}/${TRIALS})`;
  process.stdout.write(`  ${status} — ${casePassed}/${TRIALS} trials passed\n`);
  totalPassed += casePassed;
  totalFailed += caseFailed;
}

// Summary
process.stdout.write(`\n${'─'.repeat(60)}\n`);
process.stdout.write(`Total: ${totalPassed} passed, ${totalFailed} failed across ${CASES.length * TRIALS} trials\n`);

if (failures.length > 0) {
  process.stdout.write(`\nFailures:\n${failures.join('\n')}\n`);
}

const allOk = totalFailed === 0;
process.stdout.write(`\nDiscount pool: ${allOk ? '✓ ALL ASSERTIONS PASSED' : '✗ FAILURES DETECTED'}\n`);
process.exit(allOk ? 0 : 1);
