import {
  type User, type InsertUser, type SafeUser,
  type Donation, type InsertDonation,
  type DonationStatus, type FoodCategory,
  type FoodRequest, type InsertFoodRequest,
  calculateExpiryTime,
} from "@shared/schema";
import { db } from "./db";
import { users, donations, foodRequests } from "@shared/schema";
import { eq, lt, and, ne, desc } from "drizzle-orm";
import { calculateRecommendationScore } from "./recommendationService";
import { calculatePriority } from "./priorityService";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: Omit<InsertUser, "password"> & { passwordHash: string }): Promise<User>;
  updateUserProfile(id: string, data: Partial<Pick<User, "name" | "phone" | "address" | "bio" | "organizationName" | "areasServed" | "profileImage" | "volunteerStatus" | "registrationNumber">>): Promise<User | undefined>;
  updateUserPassword(id: string, passwordHash: string): Promise<void>;
  createDonation(donorId: string, data: InsertDonation): Promise<Donation>;
  getDonationsByDonor(donorId: string): Promise<Donation[]>;
  getAllActiveDonations(): Promise<Donation[]>;
  updateDonationStatus(donationId: string, status: DonationStatus, actorId?: string): Promise<Donation | undefined>;
  deleteDonation(donationId: string, donorId: string): Promise<boolean>;
  expireOldDonations(): Promise<void>;
  getAnalytics(): Promise<{
    totalDonations: number;
    deliveredDonations: number;
    activeDonors: number;
    peopleFed: number;
    foodWasteReduced: number;
  }>;
}

export class DbStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async createUser(insertUser: Omit<InsertUser, "password"> & { passwordHash: string }): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async updateUserProfile(id: string, data: Partial<Pick<User, "name" | "phone" | "address" | "bio" | "organizationName" | "areasServed" | "profileImage" | "volunteerStatus" | "registrationNumber">>): Promise<User | undefined> {
    const result = await db.update(users).set(data).where(eq(users.id, id)).returning();
    return result[0];
  }

  async updateUserPassword(id: string, passwordHash: string): Promise<void> {
    await db.update(users).set({ passwordHash }).where(eq(users.id, id));
  }

  async createDonation(donorId: string, data: InsertDonation): Promise<Donation> {
    const expiryTime = calculateExpiryTime(data.foodCategory as FoodCategory);
    const recommendation = calculateRecommendationScore({
      simpleFoodType: data.simpleFoodType,
      quantityNumber: data.quantityNumber,
      expiryTime,
      location: data.location,
    });
    const priority = calculatePriority({
      simpleFoodType: data.simpleFoodType,
      quantityNumber: data.quantityNumber,
      expiryTime,
    });
    const result = await db.insert(donations).values({
      ...data,
      donorId,
      expiryTime,
      status: "available",
      donationStatus: "available",
      recommendationScore: recommendation.recommendationScore,
      recommendationLabel: recommendation.recommendationLabel,
      priorityLevel: priority.priorityLevel,
      priorityScore: priority.priorityScore,
    }).returning();
    return result[0];
  }

  async getDonationsByDonor(donorId: string): Promise<Donation[]> {
    return db.select().from(donations).where(eq(donations.donorId, donorId)).orderBy(desc(donations.priorityScore));
  }

  async getAllActiveDonations(): Promise<Donation[]> {
    return db
      .select()
      .from(donations)
      .where(and(
        ne(donations.status, "delivered"),
        ne(donations.status, "distributed"),
        ne(donations.status, "expired"),
        ne(donations.status, "declined"),
      ))
      .orderBy(desc(donations.recommendationScore));
  }

  async updateDonationStatus(donationId: string, status: DonationStatus, actorId?: string): Promise<Donation | undefined> {
    const updateData: Partial<typeof donations.$inferInsert> = { status, donationStatus: status };
    if (actorId && status === "volunteer_accepted") updateData.volunteerId = actorId;
    if (actorId && (status === "pending" || status === "accepted")) updateData.ngoId = actorId;
    const result = await db.update(donations).set(updateData).where(eq(donations.id, donationId)).returning();
    return result[0];
  }

  async deleteDonation(donationId: string, donorId: string): Promise<boolean> {
    const result = await db
      .delete(donations)
      .where(and(eq(donations.id, donationId), eq(donations.donorId, donorId)))
      .returning();
    return result.length > 0;
  }

  async expireOldDonations(): Promise<void> {
    await db.update(donations).set({ status: "expired", donationStatus: "expired" }).where(
      and(lt(donations.expiryTime, new Date()), ne(donations.status, "delivered"), ne(donations.status, "expired"), ne(donations.status, "distributed"))
    );
  }

  async getAnalytics(): Promise<{
    totalDonations: number; deliveredDonations: number; activeDonors: number; peopleFed: number; foodWasteReduced: number;
  }> {
    const allDonations = await db.select().from(donations);
    const totalDonations = allDonations.length;
    const deliveredDonations = allDonations.filter(d => d.status === "delivered" || d.status === "distributed").length;
    const uniqueDonors = new Set(allDonations.map(d => d.donorId)).size;
    return {
      totalDonations,
      deliveredDonations,
      activeDonors: uniqueDonors,
      peopleFed: deliveredDonations * 3,
      foodWasteReduced: deliveredDonations * 2,
    };
  }
}

export const storage = new DbStorage();
