/**
 * scheduledRequestService.ts
 * Handles automatic recurring food request generation.
 * Uses setInterval as a simple cron alternative (node-cron compatible).
 */

import { db } from "./db";
import { foodRequests } from "@shared/schema";
import { lte, eq, and } from "drizzle-orm";
import type { RepeatType } from "@shared/schema";

function computeNextDate(repeatType: RepeatType): Date {
  const now = new Date();
  switch (repeatType) {
    case "daily":   now.setDate(now.getDate() + 1); break;
    case "weekly":  now.setDate(now.getDate() + 7); break;
    case "monthly": now.setMonth(now.getMonth() + 1); break;
  }
  return now;
}

// Checks all recurring requests and auto-creates new ones when due
export async function processRecurringRequests(): Promise<void> {
  try {
    const now = new Date();
    // Find recurring requests that are due
    const dueRequests = await db
      .select()
      .from(foodRequests)
      .where(
        and(
          eq(foodRequests.isRecurring, true),
          lte(foodRequests.nextRequestDate, now)
        )
      );

    for (const req of dueRequests) {
      // Create new request cloned from recurring template
      const nextDate = computeNextDate(req.repeatType as RepeatType);
      await db.insert(foodRequests).values({
        ngoId: req.ngoId,
        mealsNeeded: req.mealsNeeded,
        foodType: req.foodType,
        requiredBefore: new Date(Date.now() + 12 * 60 * 60 * 1000), // 12h from now
        location: req.location,
        priorityLevel: req.priorityLevel,
        notes: req.notes,
        requestStatus: "pending",
        isEmergency: req.isEmergency,
        isRecurring: true,
        repeatType: req.repeatType,
        nextRequestDate: nextDate,
      });

      // Update the template's next date
      await db
        .update(foodRequests)
        .set({ nextRequestDate: nextDate })
        .where(eq(foodRequests.id, req.id));
    }
  } catch (err) {
    console.error("Recurring request processing failed:", err);
  }
}

// Start background scheduler (runs every 30 minutes)
export function startRecurringScheduler(): void {
  console.log("Recurring food request scheduler started");
  setInterval(processRecurringRequests, 30 * 60 * 1000);
}
