/**
 * recommendationService.ts
 * ─────────────────────────────────────────────────────────────────
 * AI-Inspired Donation Recommendation Engine
 *
 * This is a rule-based recommendation system that scores donations
 * using predefined weights — simulating an intelligent allocation engine.
 *
 * Scoring Weights:
 *   +40 → Cooked food  (perishable, urgent)
 *   +30 → Quantity > 50  (high impact)
 *   +20 → Expiry < 4 hours  (time-critical)
 *   +10 → Nearby NGO available (simulated)
 *
 * Labels:
 *   Score ≥ 70 → "Recommended for Immediate Pickup"
 *   Score ≥ 40 → "Standard Priority Donation"
 *   Score < 40 → "Suitable for Scheduled Pickup"
 */

import type { FoodType, RecommendationLabel } from "@shared/schema";

export interface RecommendationInput {
  simpleFoodType?: FoodType | null;
  quantityNumber?: number | null;
  expiryTime: Date;
  location?: string; // used to simulate nearby NGO check
}

export interface RecommendationResult {
  recommendationScore: number;
  recommendationLabel: RecommendationLabel;
}

/**
 * calculateRecommendationScore
 * Computes a score (0–100) for a donation using rule-based logic.
 */
export function calculateRecommendationScore(input: RecommendationInput): RecommendationResult {
  let score = 0;

  const now = new Date();
  const hoursUntilExpiry = (input.expiryTime.getTime() - now.getTime()) / (1000 * 60 * 60);
  const qty = input.quantityNumber ?? 0;

  // Rule 1: Cooked food is most perishable → +40
  if (input.simpleFoodType === "cooked") {
    score += 40;
  }

  // Rule 2: Large quantity → more people fed → +30
  if (qty > 50) {
    score += 30;
  }

  // Rule 3: Expiring soon (within 4 hours) → urgent → +20
  if (hoursUntilExpiry > 0 && hoursUntilExpiry < 4) {
    score += 20;
  }

  // Rule 4: Simulate nearby NGO availability based on location keywords → +10
  const loc = (input.location ?? "").toLowerCase();
  const nearbyKeywords = ["downtown", "central", "main", "sector", "market", "city", "hub"];
  const hasNearbyNgo = nearbyKeywords.some((kw) => loc.includes(kw));
  if (hasNearbyNgo) {
    score += 10;
  }

  // Cap at 100
  score = Math.min(100, score);

  // Determine label
  let recommendationLabel: RecommendationLabel;
  if (score >= 70) {
    recommendationLabel = "Recommended for Immediate Pickup";
  } else if (score >= 40) {
    recommendationLabel = "Standard Priority Donation";
  } else {
    recommendationLabel = "Suitable for Scheduled Pickup";
  }

  return { recommendationScore: score, recommendationLabel };
}

/**
 * isExpiringWithin
 * Helper: check if a donation expires within N hours
 */
export function isExpiringWithin(expiryTime: Date, hours: number): boolean {
  const now = new Date();
  const diff = (expiryTime.getTime() - now.getTime()) / (1000 * 60 * 60);
  return diff > 0 && diff <= hours;
}
