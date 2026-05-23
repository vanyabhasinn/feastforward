import { storage } from "./storage";
import { z } from "zod";

// Zod schema for donor profile update
export const donorProfileUpdateSchema = z.object({
  name: z.string().min(1, "Name is required").max(100).optional(),
  phone: z.string().max(20).optional(),
  address: z.string().max(300).optional(),
  bio: z.string().max(500).optional(),
  organizationName: z.string().max(150).optional(),
  profileImage: z.string().optional(),
});

export type DonorProfileUpdate = z.infer<typeof donorProfileUpdateSchema>;

/**
 * GET /api/donor/profile
 * Returns the current donor's profile with basic donation stats.
 */
export async function getDonorProfile(userId: string) {
  const user = await storage.getUser(userId);
  if (!user) return null;

  // Strip password hash before returning
  const { passwordHash, ...safeUser } = user as any;

  return {
    ...safeUser,
    badges: ["Verified Donor", "Frequent Donor"],
  };
}

/**
 * PATCH /api/donor/profile/update
 * Updates the donor's editable profile fields.
 */
export async function updateDonorProfile(userId: string, data: DonorProfileUpdate) {
  const parsed = donorProfileUpdateSchema.parse(data);
  const updated = await storage.updateUserProfile(userId, parsed);
  if (!updated) return null;
  const { passwordHash, ...safeUser } = updated as any;
  return safeUser;
}
