/**
 * nearbyDonorService.ts
 * Simple utility to find nearby donors/restaurants for NGOs.
 * Uses basic rule-based distance simulation (no Maps API required).
 */

import { db } from "./db";
import { users, donations } from "@shared/schema";
import { eq, desc, and, ne } from "drizzle-orm";
import type { User, Donation } from "@shared/schema";

// Returns all donors (home + restaurant)
export async function getNearbyDonors(): Promise<User[]> {
  return db
    .select()
    .from(users)
    .where(eq(users.role, "donor"));
}

// Returns recent high-quantity donations sorted by priority
export async function getActiveDonorDonations(): Promise<Donation[]> {
  return db
    .select()
    .from(donations)
    .where(
      and(
        ne(donations.status, "expired"),
        ne(donations.status, "delivered"),
        ne(donations.status, "distributed"),
        ne(donations.status, "declined"),
      )
    )
    .orderBy(desc(donations.priorityScore));
}

// Simulate distance (km) between two locations using string matching heuristic
export function simulateDistance(loc1: string, loc2: string): number {
  const common = loc1.toLowerCase().split(" ").filter(w =>
    loc2.toLowerCase().includes(w) && w.length > 3
  ).length;
  if (common >= 2) return Math.round(Math.random() * 2 + 0.5); // 0.5–2.5 km
  if (common === 1) return Math.round(Math.random() * 5 + 2);   // 2–7 km
  return Math.round(Math.random() * 10 + 5);                    // 5–15 km
}
