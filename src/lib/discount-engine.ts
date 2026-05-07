/**
 * Discount pool generator for Addakhana promo campaigns.
 *
 * Spec requirement: generate `targetCount` integer discount values (1–20)
 * that sum to exactly `targetCount * targetAvgPct`, distributed in a
 * bell-curve shape, then Fisher-Yates shuffle the result.
 *
 * Distribution buckets (for default 10% avg, 500 customers):
 *   Very low  1– 4%  ~10% of pool
 *   Low       5– 7%  ~15% of pool
 *   Core      8–12%  ~50% of pool  ← centres the mean
 *   High     13–16%  ~15% of pool
 *   Very high17–20%  ~10% of pool
 */

type Bucket = {
  min: number;
  max: number;
  weight: number; // relative probability weight
};

const BUCKETS: Bucket[] = [
  { min: 1, max: 4, weight: 10 },
  { min: 5, max: 7, weight: 15 },
  { min: 8, max: 12, weight: 50 },
  { min: 13, max: 16, weight: 15 },
  { min: 17, max: 20, weight: 10 },
];

const TOTAL_WEIGHT = BUCKETS.reduce((s, b) => s + b.weight, 0);

function randomIntInRange(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickBucket(): Bucket {
  let r = Math.random() * TOTAL_WEIGHT;
  for (const bucket of BUCKETS) {
    r -= bucket.weight;
    if (r <= 0) return bucket;
  }
  return BUCKETS[BUCKETS.length - 1];
}

function fisherYatesShuffle(arr: number[]): number[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Generate a shuffled discount pool.
 *
 * Algorithm:
 * 1. Fill pool probabilistically from buckets until count is reached.
 * 2. Calculate the actual sum vs required sum.
 * 3. Distribute the remainder by nudging individual values ±1 until sum matches.
 * 4. Fisher-Yates shuffle.
 *
 * Guarantees: all values stay in [1, 20], sum === targetCount * targetAvgPct.
 */
export function generateDiscountPool(
  targetCount: number,
  targetAvgPct: number
): number[] {
  const requiredSum = targetCount * targetAvgPct;

  // Step 1: fill pool from buckets
  const pool: number[] = [];
  for (let i = 0; i < targetCount; i++) {
    const bucket = pickBucket();
    pool.push(randomIntInRange(bucket.min, bucket.max));
  }

  // Step 2: compute deficit/surplus
  let currentSum = pool.reduce((s, v) => s + v, 0);
  let delta = requiredSum - currentSum;

  // Step 3: nudge values to close the gap — iterate until delta is 0.
  // We shuffle indices each pass to spread adjustments evenly.
  const indices = Array.from({ length: targetCount }, (_, i) => i);

  let maxIterations = targetCount * 20; // safety guard
  while (delta !== 0 && maxIterations-- > 0) {
    fisherYatesShuffle(indices);
    for (const i of indices) {
      if (delta === 0) break;
      if (delta > 0 && pool[i] < 20) {
        pool[i]++;
        delta--;
      } else if (delta < 0 && pool[i] > 1) {
        pool[i]--;
        delta++;
      }
    }
  }

  if (delta !== 0) {
    throw new Error(
      `Discount pool generation failed: could not reach required sum ${requiredSum}. ` +
        `Remaining delta: ${delta}. Check targetAvgPct is within [1, 20].`
    );
  }

  // Step 4: final shuffle
  return fisherYatesShuffle(pool);
}

/**
 * Verify the pool satisfies the spec guarantee.
 * Used in tests and as a sanity check before DB insertion.
 */
export function verifyPool(
  pool: number[],
  targetCount: number,
  targetAvgPct: number
): { valid: boolean; sum: number; avg: number; errors: string[] } {
  const errors: string[] = [];
  const sum = pool.reduce((s, v) => s + v, 0);
  const avg = sum / pool.length;
  const requiredSum = targetCount * targetAvgPct;

  if (pool.length !== targetCount) {
    errors.push(`Length mismatch: got ${pool.length}, expected ${targetCount}`);
  }
  if (sum !== requiredSum) {
    errors.push(`Sum mismatch: got ${sum}, expected ${requiredSum}`);
  }
  for (const v of pool) {
    if (v < 1 || v > 20) {
      errors.push(`Value out of range [1, 20]: ${v}`);
      break;
    }
  }

  return { valid: errors.length === 0, sum, avg, errors };
}
