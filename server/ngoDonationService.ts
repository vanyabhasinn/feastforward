/**
 * ngoDonationService.ts
 * Handles NGO accept/decline/pickup/distribute logic for donations.
 */

import { db } from "./db";
import { donations } from "@shared/schema";
import { eq } from "drizzle-orm";
import type { Donation } from "@shared/schema";

export async function acceptDonation(donationId: string, ngoId: string): Promise<Donation | null> {
  const result = await db
    .update(donations)
    .set({
      status: "accepted",
      donationStatus: "accepted",
      ngoStatus: "accepted",
      ngoId,
      acceptedAt: new Date(),
    })
    .where(eq(donations.id, donationId))
    .returning();
  return result[0] ?? null;
}

export async function declineDonation(donationId: string, ngoId: string, reason?: string): Promise<Donation | null> {
  const result = await db
    .update(donations)
    .set({
      status: "declined",
      donationStatus: "declined",
      ngoStatus: "declined",
      ngoId,
      declinedAt: new Date(),
      ...(reason ? { declineReason: reason } : {}),
    })
    .where(eq(donations.id, donationId))
    .returning();
  return result[0] ?? null;
}

export async function requestPickup(donationId: string, ngoId: string): Promise<Donation | null> {
  const result = await db
    .update(donations)
    .set({
      status: "pickup_requested",
      donationStatus: "pickup_requested",
      ngoId,
    })
    .where(eq(donations.id, donationId))
    .returning();
  return result[0] ?? null;
}

export async function markDistributed(donationId: string): Promise<Donation | null> {
  const result = await db
    .update(donations)
    .set({
      status: "distributed",
      donationStatus: "distributed",
      distributedAt: new Date(),
    })
    .where(eq(donations.id, donationId))
    .returning();
  return result[0] ?? null;
}

export async function markDelivered(donationId: string): Promise<Donation | null> {
  const result = await db
    .update(donations)
    .set({
      status: "delivered",
      donationStatus: "delivered",
      deliveredAt: new Date(),
    })
    .where(eq(donations.id, donationId))
    .returning();
  return result[0] ?? null;
}

export async function getAcceptedDonations(ngoId: string): Promise<Donation[]> {
  const { and, eq: eqFn, ne, inArray } = await import("drizzle-orm");
  const result = await db
    .select()
    .from(donations)
    .where(
      and(
        eqFn(donations.ngoId, ngoId),
        ne(donations.status, "declined"),
        ne(donations.status, "expired"),
      )
    );
  return result;
}
