/**
 * volunteerAssignmentService.ts
 * Simple distance-based volunteer assignment for donation pickups.
 */

import { db } from "./db";
import { donations, users } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import type { Donation, User } from "@shared/schema";

// Simple distance helper (dummy: picks first available volunteer)
export async function findNearestVolunteer(): Promise<User | null> {
  const result = await db
    .select()
    .from(users)
    .where(
      and(
        eq(users.role, "volunteer"),
        eq(users.volunteerStatus, "available")
      )
    )
    .limit(1);
  return result[0] ?? null;
}

export async function assignVolunteer(donationId: string, volunteerId: string): Promise<Donation | null> {
  const result = await db
    .update(donations)
    .set({
      volunteerId,
      volunteerAssigned: true,
      status: "pickup_requested",
      donationStatus: "pickup_requested",
    })
    .where(eq(donations.id, donationId))
    .returning();

  // Mark volunteer as on_route
  await db
    .update(users)
    .set({ volunteerStatus: "on_route" })
    .where(eq(users.id, volunteerId));

  return result[0] ?? null;
}

export async function getAvailableVolunteers(): Promise<User[]> {
  return db
    .select()
    .from(users)
    .where(
      and(
        eq(users.role, "volunteer"),
        eq(users.volunteerStatus, "available")
      )
    );
}
