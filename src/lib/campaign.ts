import { prisma } from "@/lib/prisma";
import { generateDiscountPool, verifyPool } from "@/lib/discount-engine";

/**
 * Creates a new campaign and seeds the discount_pool table.
 * Marks any previously active campaign as inactive.
 * Runs inside a single transaction.
 */
export async function seedNewCampaign(
  targetCount: number,
  targetAvgPct: number
): Promise<{ campaignId: number }> {
  // Generate and verify pool before touching the DB
  const pool = generateDiscountPool(targetCount, targetAvgPct);
  const verification = verifyPool(pool, targetCount, targetAvgPct);
  if (!verification.valid) {
    throw new Error(
      `Pool verification failed: ${verification.errors.join(", ")}`
    );
  }

  const campaignId = await prisma.$transaction(async (tx) => {
    // Close any currently active campaign
    await tx.campaign.updateMany({
      where: { is_active: true },
      data: { is_active: false, ended_at: new Date() },
    });

    // Create new campaign
    const campaign = await tx.campaign.create({
      data: { target_count: targetCount, target_avg_pct: targetAvgPct },
    });

    // Seed discount pool — batch insert for performance
    await tx.discountPool.createMany({
      data: pool.map((discount_value) => ({
        campaign_id: campaign.id,
        discount_value,
      })),
    });

    return campaign.id;
  });

  return { campaignId };
}

/**
 * Resets an active campaign:
 * 1. Deletes all customers linked to the current campaign.
 * 2. Deletes the old discount_pool rows.
 * 3. Calls seedNewCampaign to create a fresh campaign + pool.
 *
 * The QR code URL (/promo) remains live — only the data is cleared.
 */
export async function resetCampaign(
  targetCount: number,
  targetAvgPct: number
): Promise<{ campaignId: number }> {
  // Delete existing customer and pool data in a transaction
  await prisma.$transaction(async (tx) => {
    const activeCampaign = await tx.campaign.findFirst({
      where: { is_active: true },
      select: { id: true },
    });

    if (activeCampaign) {
      await tx.customer.deleteMany({
        where: { campaign_id: activeCampaign.id },
      });
      await tx.discountPool.deleteMany({
        where: { campaign_id: activeCampaign.id },
      });
    }
  });

  return seedNewCampaign(targetCount, targetAvgPct);
}
