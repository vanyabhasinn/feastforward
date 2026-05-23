/**
 * requestService.ts
 * Handles NGO food request creation, listing, and status updates.
 */

import { db } from "./db";
import { foodRequests } from "@shared/schema";
import { eq, desc, and, ne } from "drizzle-orm";
import type { FoodRequest, InsertFoodRequest, RequestStatus, RepeatType } from "@shared/schema";

// Helper: compute next recurring date
function computeNextDate(repeatType: RepeatType): Date | null {
  const now = new Date();
  switch (repeatType) {
    case "daily":
      now.setDate(now.getDate() + 1);
      return now;
    case "weekly":
      now.setDate(now.getDate() + 7);
      return now;
    case "monthly":
      now.setMonth(now.getMonth() + 1);
      return now;
    default:
      return null;
  }
}

export async function createFoodRequest(ngoId: string, data: InsertFoodRequest): Promise<FoodRequest> {
  const requiredBefore = new Date(data.requiredBefore as string);
  const nextRequestDate = data.isRecurring ? computeNextDate(data.repeatType) : null;

  const result = await db
    .insert(foodRequests)
    .values({
      ngoId,
      mealsNeeded: data.mealsNeeded,
      foodType: data.foodType,
      requiredBefore,
      location: data.location,
      priorityLevel: data.priorityLevel,
      notes: data.notes,
      requestStatus: "pending",
      isEmergency: data.isEmergency,
      emergencyLevel: data.emergencyLevel,
      isRecurring: data.isRecurring,
      repeatType: data.repeatType,
      nextRequestDate,
    })
    .returning();
  return result[0];
}

export async function getAllFoodRequests(): Promise<FoodRequest[]> {
  return db
    .select()
    .from(foodRequests)
    .where(ne(foodRequests.requestStatus, "expired"))
    .orderBy(desc(foodRequests.createdAt));
}

export async function getNgoFoodRequests(ngoId: string): Promise<FoodRequest[]> {
  return db
    .select()
    .from(foodRequests)
    .where(eq(foodRequests.ngoId, ngoId))
    .orderBy(desc(foodRequests.createdAt));
}

export async function updateRequestStatus(
  requestId: string,
  status: RequestStatus,
  donorId?: string
): Promise<FoodRequest | null> {
  const updateData: Partial<typeof foodRequests.$inferInsert> = { requestStatus: status };
  if (donorId) updateData.acceptedByDonorId = donorId;
  if (status === "fulfilled") updateData.fulfilledAt = new Date();

  const result = await db
    .update(foodRequests)
    .set(updateData)
    .where(eq(foodRequests.id, requestId))
    .returning();
  return result[0] ?? null;
}

export async function getEmergencyRequests(): Promise<FoodRequest[]> {
  return db
    .select()
    .from(foodRequests)
    .where(
      and(
        eq(foodRequests.isEmergency, true),
        ne(foodRequests.requestStatus, "fulfilled"),
        ne(foodRequests.requestStatus, "expired")
      )
    )
    .orderBy(desc(foodRequests.createdAt));
}
