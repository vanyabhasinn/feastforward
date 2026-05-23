/**
 * priorityService.ts
 * ─────────────────────────────────────────────────────────────────
 * Donation Priority Queue System
 *
 * Categorizes donations into HIGH / MEDIUM / LOW priority based on
 * rule-based logic — simulating a resource allocation optimization engine.
 *
 * Priority Rules:
 *   HIGH   → Expiry < 3 hrs  OR  (Qty > 40 AND Cooked food)
 *   MEDIUM → Expiry 3–8 hrs  OR  Qty 15–40
 *   LOW    → Packaged food   OR  Expiry > 8 hrs  OR  default
 *
 * Priority Score (0–100):
 *   Expiry urgency contributes up to 50 pts
 *   Quantity contributes up to 30 pts
 *   Food type contributes up to 20 pts
 */

import type { FoodType, PriorityLevel } from "@shared/schema";

export interface PriorityInput {
  simpleFoodType?: FoodType | null;
  quantityNumber?: number | null;
  expiryTime: Date;
}

export interface PriorityResult {
  priorityLevel: PriorityLevel;
  priorityScore: number;
}

/**
 * calculatePriority
 * Returns a priority level and numeric score for a donation.
 */
export function calculatePriority(input: PriorityInput): PriorityResult {
  const now = new Date();
  const hoursUntilExpiry = (input.expiryTime.getTime() - now.getTime()) / (1000 * 60 * 60);
  const qty = input.quantityNumber ?? 0;
  const foodType = input.simpleFoodType ?? "packaged";

  let priorityScore = 0;

  // ── Expiry urgency scoring (max 50 pts) ──────────────────────
  if (hoursUntilExpiry <= 0) {
    priorityScore += 0; // already expired
  } else if (hoursUntilExpiry < 1) {
    priorityScore += 50; // extremely urgent
  } else if (hoursUntilExpiry < 3) {
    priorityScore += 45;
  } else if (hoursUntilExpiry < 6) {
    priorityScore += 30;
  } else if (hoursUntilExpiry < 8) {
    priorityScore += 20;
  } else {
    priorityScore += 5;
  }

  // ── Quantity scoring (max 30 pts) ────────────────────────────
  if (qty > 80) {
    priorityScore += 30;
  } else if (qty > 40) {
    priorityScore += 22;
  } else if (qty > 15) {
    priorityScore += 14;
  } else {
    priorityScore += 5;
  }

  // ── Food type scoring (max 20 pts) ───────────────────────────
  if (foodType === "cooked") {
    priorityScore += 20;
  } else if (foodType === "raw") {
    priorityScore += 10;
  } else {
    priorityScore += 5; // packaged — least perishable
  }

  // Cap at 100
  priorityScore = Math.min(100, priorityScore);

  // ── Determine priority level ─────────────────────────────────
  let priorityLevel: PriorityLevel;

  // HIGH: expiry < 3 hrs OR (cooked food AND qty > 40)
  if (
    (hoursUntilExpiry > 0 && hoursUntilExpiry < 3) ||
    (foodType === "cooked" && qty > 40)
  ) {
    priorityLevel = "high";
  }
  // MEDIUM: expiry 3–8 hrs OR qty 15–40
  else if (
    (hoursUntilExpiry >= 3 && hoursUntilExpiry <= 8) ||
    (qty >= 15 && qty <= 40)
  ) {
    priorityLevel = "medium";
  }
  // LOW: packaged food OR expiry > 8 hrs OR default
  else {
    priorityLevel = "low";
  }

  return { priorityLevel, priorityScore };
}

/**
 * getPriorityLabel
 * Returns a human-readable urgency message for display.
 */
export function getPriorityLabel(level: PriorityLevel): string {
  switch (level) {
    case "high":   return "Urgent Pickup Required";
    case "medium": return "Pickup Recommended Soon";
    case "low":    return "Scheduled Pickup";
  }
}

/**
 * sortByPriority
 * Sorts donations so high-priority items appear first.
 */
export function sortByPriority<T extends { priorityScore?: number | null }>(items: T[]): T[] {
  return [...items].sort((a, b) => (b.priorityScore ?? 0) - (a.priorityScore ?? 0));
}
