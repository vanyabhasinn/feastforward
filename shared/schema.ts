import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

export const userRoles = ["donor", "ngo", "volunteer"] as const;
export type UserRole = typeof userRoles[number];

export const donorTypes = ["home", "restaurant"] as const;
export type DonorType = typeof donorTypes[number];

export const foodCategories = ["freshly_cooked", "packed_food", "refrigerated"] as const;
export type FoodCategory = typeof foodCategories[number];

export const foodTypes = ["cooked", "packaged", "raw"] as const;
export type FoodType = typeof foodTypes[number];

export const donationStatuses = [
  "available", "accepted", "declined", "pickup_requested",
  "picked_up", "delivered", "distributed", "expired",
  "pending", "volunteer_accepted",
] as const;
export type DonationStatus = typeof donationStatuses[number];

export const priorityLevels = ["high", "medium", "low"] as const;
export type PriorityLevel = typeof priorityLevels[number];

export const recommendationLabels = [
  "Recommended for Immediate Pickup",
  "Standard Priority Donation",
  "Suitable for Scheduled Pickup",
] as const;
export type RecommendationLabel = typeof recommendationLabels[number];

export const requestStatuses = ["pending", "accepted", "fulfilled", "expired"] as const;
export type RequestStatus = typeof requestStatuses[number];

export const emergencyLevels = ["critical", "high", "moderate"] as const;
export type EmergencyLevel = typeof emergencyLevels[number];

export const repeatTypes = ["daily", "weekly", "monthly", "none"] as const;
export type RepeatType = typeof repeatTypes[number];

export const volunteerStatuses = ["available", "on_route", "picked_up", "delivered"] as const;
export type VolunteerStatus = typeof volunteerStatuses[number];

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().$type<UserRole>(),
  donorType: text("donor_type").$type<DonorType>(),
  organizationName: text("organization_name"),
  registrationNumber: text("registration_number"),
  volunteerType: text("volunteer_type"),
  volunteerStatus: text("volunteer_status").$type<VolunteerStatus>().default("available"),
  latitude: text("latitude"),
  longitude: text("longitude"),
  // Profile fields
  profileImage: text("profile_image"),
  phone: text("phone"),
  address: text("address"),
  bio: text("bio"),
  areasServed: text("areas_served"),
  joinedDate: timestamp("joined_date").defaultNow(),
});

export const donations = pgTable("donations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  donorId: varchar("donor_id").notNull(),
  foodType: text("food_type").notNull(),
  foodCategory: text("food_category").notNull().$type<FoodCategory>(),
  simpleFoodType: text("simple_food_type").$type<FoodType>(),
  quantity: text("quantity").notNull(),
  quantityNumber: integer("quantity_number").default(0),
  location: text("location").notNull(),
  description: text("description"),
  status: text("status").notNull().default("available").$type<DonationStatus>(),
  donationStatus: text("donation_status").$type<DonationStatus>().default("available"),
  ngoStatus: text("ngo_status").default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  expiryTime: timestamp("expiry_time").notNull(),
  acceptedAt: timestamp("accepted_at"),
  declinedAt: timestamp("declined_at"),
  declineReason: text("decline_reason"),
  deliveredAt: timestamp("delivered_at"),
  distributedAt: timestamp("distributed_at"),
  volunteerId: varchar("volunteer_id"),
  ngoId: varchar("ngo_id"),
  volunteerAssigned: boolean("volunteer_assigned").default(false),
  isEmergency: boolean("is_emergency").default(false),
  emergencyLevel: text("emergency_level").$type<EmergencyLevel>(),
  recommendationScore: integer("recommendation_score").default(0),
  recommendationLabel: text("recommendation_label").$type<RecommendationLabel>(),
  priorityLevel: text("priority_level").$type<PriorityLevel>().default("low"),
  priorityScore: integer("priority_score").default(0),
});

export const foodRequests = pgTable("food_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ngoId: varchar("ngo_id").notNull(),
  mealsNeeded: integer("meals_needed").notNull(),
  foodType: text("food_type").notNull(),
  requiredBefore: timestamp("required_before").notNull(),
  location: text("location").notNull(),
  priorityLevel: text("priority_level").$type<PriorityLevel>().default("medium"),
  notes: text("notes"),
  requestStatus: text("request_status").$type<RequestStatus>().default("pending"),
  isEmergency: boolean("is_emergency").default(false),
  emergencyLevel: text("emergency_level").$type<EmergencyLevel>(),
  isRecurring: boolean("is_recurring").default(false),
  repeatType: text("repeat_type").$type<RepeatType>().default("none"),
  nextRequestDate: timestamp("next_request_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  acceptedByDonorId: varchar("accepted_by_donor_id"),
  fulfilledAt: timestamp("fulfilled_at"),
});

export const EXPIRY_HOURS: Record<FoodCategory, number> = {
  freshly_cooked: 4,
  packed_food: 24,
  refrigerated: 48,
};

export function calculateExpiryTime(category: FoodCategory): Date {
  const now = new Date();
  now.setHours(now.getHours() + EXPIRY_HOURS[category]);
  return now;
}

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  passwordHash: true,
}).extend({
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(userRoles),
  donorType: z.enum(donorTypes).optional(),
}).superRefine((data, ctx) => {
  if (data.role === "donor" && !data.donorType) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Donor type is required for donors", path: ["donorType"] });
  }
  if (data.role === "volunteer" && !data.volunteerType) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Volunteer type is required for volunteers", path: ["volunteerType"] });
  }
  if (data.role === "ngo" && (!data.organizationName || !data.registrationNumber)) {
    if (!data.organizationName) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Organization name is required for NGOs", path: ["organizationName"] });
    if (!data.registrationNumber) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Registration number is required for NGOs", path: ["registrationNumber"] });
  }
});

export const insertDonationSchema = z.object({
  foodType: z.string().min(1, "Food type is required"),
  foodCategory: z.enum(foodCategories),
  simpleFoodType: z.enum(foodTypes).optional(),
  quantityNumber: z.number().min(0).optional(),
  quantity: z.string().min(1, "Quantity is required"),
  location: z.string().min(1, "Location is required"),
  description: z.string().optional(),
});

export const insertFoodRequestSchema = z.object({
  mealsNeeded: z.number().min(1, "Meals needed must be at least 1"),
  foodType: z.string().min(1, "Food type is required"),
  requiredBefore: z.string().or(z.date()),
  location: z.string().min(1, "Location is required"),
  priorityLevel: z.enum(priorityLevels).default("medium"),
  notes: z.string().optional(),
  isEmergency: z.boolean().default(false),
  emergencyLevel: z.enum(emergencyLevels).optional(),
  isRecurring: z.boolean().default(false),
  repeatType: z.enum(repeatTypes).default("none"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const selectUserSchema = createSelectSchema(users).omit({ passwordHash: true });

export type InsertUser = z.infer<typeof insertUserSchema>;
export type LoginUser = z.infer<typeof loginSchema>;
export type User = typeof users.$inferSelect;
export type SafeUser = z.infer<typeof selectUserSchema>;
export type Donation = typeof donations.$inferSelect;
export type InsertDonation = z.infer<typeof insertDonationSchema>;
export type FoodRequest = typeof foodRequests.$inferSelect;
export type InsertFoodRequest = z.infer<typeof insertFoodRequestSchema>;
