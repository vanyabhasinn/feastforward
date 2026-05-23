import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import authRoutes from "./auth-routes";
import { insertDonationSchema, insertFoodRequestSchema, type DonationStatus } from "@shared/schema";
import { getSession, hashPassword, verifyPassword } from "./auth";
import { fromZodError } from "zod-validation-error";
import { z } from "zod";
import { calculateRecommendationScore, isExpiringWithin } from "./recommendationService";
import { calculatePriority, getPriorityLabel } from "./priorityService";
import {
  acceptDonation, declineDonation, requestPickup,
  markDistributed, markDelivered, getAcceptedDonations,
} from "./ngoDonationService";
import { getDonorProfile, updateDonorProfile, donorProfileUpdateSchema } from "./donorProfileService";
import { assignVolunteer, getAvailableVolunteers, findNearestVolunteer } from "./volunteerAssignmentService";
import {
  createFoodRequest, getAllFoodRequests, getNgoFoodRequests,
  updateRequestStatus, getEmergencyRequests,
} from "./requestService";
import { getNearbyDonors, getActiveDonorDonations } from "./nearbyDonorService";
import { startRecurringScheduler } from "./scheduledRequestService";

const wsClients = new Set<WebSocket>();

function broadcast(event: string, data: unknown) {
  const payload = JSON.stringify({ event, data });
  wsClients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) client.send(payload);
  });
}

function startExpiryCleanup() {
  setInterval(async () => {
    try {
      await storage.expireOldDonations();
      broadcast("donations_refreshed", { reason: "expiry_cleanup" });
    } catch (err) {
      console.error("Expiry cleanup failed:", err);
    }
  }, 5 * 60 * 1000);
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.use("/api/auth", authRoutes);

  // ─── Donations ───────────────────────────────────────────────

  app.post("/api/donations", async (req, res) => {
    try {
      const session = await getSession(req, res);
      if (!session.userId) return res.status(401).json({ error: "Not authenticated" });
      const parsed = insertDonationSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: fromZodError(parsed.error).toString() });
      const donation = await storage.createDonation(session.userId, parsed.data);
      broadcast("donation_created", donation);
      res.status(201).json(donation);
    } catch (err) {
      console.error("Create donation error:", err);
      res.status(500).json({ error: "Failed to create donation" });
    }
  });

  app.get("/api/donations/my", async (req, res) => {
    try {
      const session = await getSession(req, res);
      if (!session.userId) return res.status(401).json({ error: "Not authenticated" });
      const list = await storage.getDonationsByDonor(session.userId);
      res.json(list);
    } catch (err) {
      res.status(500).json({ error: "Failed to fetch donations" });
    }
  });

  app.get("/api/donations", async (req, res) => {
    try {
      const list = await storage.getAllActiveDonations();
      res.json(list);
    } catch (err) {
      res.status(500).json({ error: "Failed to fetch donations" });
    }
  });

  app.get("/api/donations/recommended", async (req, res) => {
    try {
      const list = await storage.getAllActiveDonations();
      res.json(list.filter(d => d.recommendationLabel === "Recommended for Immediate Pickup"));
    } catch (err) {
      res.status(500).json({ error: "Failed to fetch recommended donations" });
    }
  });

  app.get("/api/donations/priority/:level", async (req, res) => {
    try {
      const { level } = req.params;
      if (!["high", "medium", "low"].includes(level)) return res.status(400).json({ error: "Invalid priority level" });
      const list = await storage.getAllActiveDonations();
      res.json(list.filter(d => d.priorityLevel === level));
    } catch (err) {
      res.status(500).json({ error: "Failed to fetch donations by priority" });
    }
  });

  // NGO requested donations
  app.get("/api/donations/ngo/accepted", async (req, res) => {
    try {
      const session = await getSession(req, res);
      if (!session.userId) return res.status(401).json({ error: "Not authenticated" });
      const list = await getAcceptedDonations(session.userId);
      res.json(list);
    } catch (err) {
      res.status(500).json({ error: "Failed to fetch accepted donations" });
    }
  });

  app.post("/api/donations/score", async (req, res) => {
    try {
      const { simpleFoodType, quantityNumber, expiryTime, location } = req.body;
      if (!expiryTime) return res.status(400).json({ error: "expiryTime is required" });
      const expiry = new Date(expiryTime);
      const recommendation = calculateRecommendationScore({ simpleFoodType, quantityNumber, expiryTime: expiry, location });
      const priority = calculatePriority({ simpleFoodType, quantityNumber, expiryTime: expiry });
      const isExpiringSoon = isExpiringWithin(expiry, 4);
      res.json({ ...recommendation, ...priority, priorityLabel: getPriorityLabel(priority.priorityLevel), isExpiringSoon });
    } catch (err) {
      res.status(500).json({ error: "Failed to calculate score" });
    }
  });

  // Legacy status update
  app.patch("/api/donations/:id/status", async (req, res) => {
    try {
      const session = await getSession(req, res);
      if (!session.userId) return res.status(401).json({ error: "Not authenticated" });
      const { status } = req.body as { status: DonationStatus };
      const validStatuses: DonationStatus[] = ["available", "accepted", "declined", "pickup_requested", "picked_up", "delivered", "distributed", "expired", "pending", "volunteer_accepted"];
      if (!validStatuses.includes(status)) return res.status(400).json({ error: "Invalid status" });
      const donation = await storage.updateDonationStatus(req.params.id, status, session.userId);
      if (!donation) return res.status(404).json({ error: "Donation not found" });
      broadcast("donation_status_updated", { donationId: donation.id, status: donation.status });
      res.json(donation);
    } catch (err) {
      console.error("Update status error:", err);
      res.status(500).json({ error: "Failed to update status" });
    }
  });

  // DELETE /api/donations/:id – donor deletes their own donation
  app.delete("/api/donations/:id", async (req, res) => {
    try {
      const session = await getSession(req, res);
      if (!session.userId) return res.status(401).json({ error: "Not authenticated" });
      const deleted = await storage.deleteDonation(req.params.id, session.userId);
      if (!deleted) return res.status(404).json({ error: "Donation not found or not yours" });
      broadcast("donation_deleted", { donationId: req.params.id });
      res.json({ message: "Donation deleted successfully" });
    } catch (err) {
      console.error("Delete donation error:", err);
      res.status(500).json({ error: "Failed to delete donation" });
    }
  });

  // ─── NGO Donation Actions ─────────────────────────────────────

  // PATCH /api/donations/:id/accept
  app.patch("/api/donations/:id/accept", async (req, res) => {
    try {
      const session = await getSession(req, res);
      if (!session.userId) return res.status(401).json({ error: "Not authenticated" });
      const idSchema = z.string().min(1);
      const parsed = idSchema.safeParse(req.params.id);
      if (!parsed.success) return res.status(400).json({ error: "Invalid donation ID" });
      const donation = await acceptDonation(req.params.id, session.userId);
      if (!donation) return res.status(404).json({ error: "Donation not found" });
      broadcast("donation_status_updated", { donationId: donation.id, status: "accepted" });
      res.json(donation);
    } catch (err) {
      res.status(500).json({ error: "Failed to accept donation" });
    }
  });

  // PATCH /api/donations/:id/decline
  app.patch("/api/donations/:id/decline", async (req, res) => {
    try {
      const session = await getSession(req, res);
      if (!session.userId) return res.status(401).json({ error: "Not authenticated" });
      const bodySchema = z.object({ reason: z.string().max(500).optional() });
      const parsed = bodySchema.safeParse(req.body);
      const reason = parsed.success ? parsed.data.reason : undefined;
      const donation = await declineDonation(req.params.id, session.userId, reason);
      if (!donation) return res.status(404).json({ error: "Donation not found" });
      broadcast("donation_status_updated", { donationId: donation.id, status: "declined" });
      res.json(donation);
    } catch (err) {
      res.status(500).json({ error: "Failed to decline donation" });
    }
  });

  // PATCH /api/donations/:id/request-pickup
  app.patch("/api/donations/:id/request-pickup", async (req, res) => {
    try {
      const session = await getSession(req, res);
      if (!session.userId) return res.status(401).json({ error: "Not authenticated" });
      const idSchema = z.string().min(1);
      const parsed = idSchema.safeParse(req.params.id);
      if (!parsed.success) return res.status(400).json({ error: "Invalid donation ID" });
      const donation = await requestPickup(req.params.id, session.userId);
      if (!donation) return res.status(404).json({ error: "Donation not found" });
      // Auto-assign nearest volunteer if available
      const volunteer = await findNearestVolunteer();
      if (volunteer) {
        await assignVolunteer(donation.id, volunteer.id);
        broadcast("volunteer_assigned", { donationId: donation.id, volunteerId: volunteer.id, volunteerName: volunteer.name });
      }
      broadcast("pickup_requested", { donationId: donation.id });
      res.json({ ...donation, autoAssignedVolunteer: volunteer?.name ?? null });
    } catch (err) {
      res.status(500).json({ error: "Failed to request pickup" });
    }
  });

  // PATCH /api/donations/:id/assign-volunteer
  app.patch("/api/donations/:id/assign-volunteer", async (req, res) => {
    try {
      const { volunteerId } = req.body;
      if (!volunteerId) return res.status(400).json({ error: "volunteerId is required" });
      const donation = await assignVolunteer(req.params.id, volunteerId);
      if (!donation) return res.status(404).json({ error: "Donation not found" });
      broadcast("volunteer_assigned", { donationId: donation.id, volunteerId });
      res.json(donation);
    } catch (err) {
      res.status(500).json({ error: "Failed to assign volunteer" });
    }
  });

  // PATCH /api/donations/:id/delivered
  app.patch("/api/donations/:id/delivered", async (req, res) => {
    try {
      const donation = await markDelivered(req.params.id);
      if (!donation) return res.status(404).json({ error: "Donation not found" });
      broadcast("donation_status_updated", { donationId: donation.id, status: "delivered" });
      res.json(donation);
    } catch (err) {
      res.status(500).json({ error: "Failed to mark delivered" });
    }
  });

  // PATCH /api/donations/:id/distributed
  app.patch("/api/donations/:id/distributed", async (req, res) => {
    try {
      const donation = await markDistributed(req.params.id);
      if (!donation) return res.status(404).json({ error: "Donation not found" });
      broadcast("donation_status_updated", { donationId: donation.id, status: "distributed" });
      res.json(donation);
    } catch (err) {
      res.status(500).json({ error: "Failed to mark distributed" });
    }
  });

  // ─── Volunteer Management ─────────────────────────────────────

  app.get("/api/volunteers/available", async (_req, res) => {
    try {
      const volunteers = await getAvailableVolunteers();
      res.json(volunteers.map(v => ({ id: v.id, name: v.name, volunteerType: v.volunteerType, status: v.volunteerStatus })));
    } catch (err) {
      res.status(500).json({ error: "Failed to fetch volunteers" });
    }
  });

  // ─── Food Requests ────────────────────────────────────────────

  // POST /api/food-requests
  app.post("/api/food-requests", async (req, res) => {
    try {
      const session = await getSession(req, res);
      if (!session.userId) return res.status(401).json({ error: "Not authenticated" });
      const parsed = insertFoodRequestSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: fromZodError(parsed.error).toString() });
      const request = await createFoodRequest(session.userId, parsed.data);
      if (request.isEmergency) broadcast("emergency_request", request);
      else broadcast("food_request_created", request);
      res.status(201).json(request);
    } catch (err) {
      console.error("Create food request error:", err);
      res.status(500).json({ error: "Failed to create food request" });
    }
  });

  // GET /api/food-requests/nearby
  app.get("/api/food-requests/nearby", async (_req, res) => {
    try {
      const requests = await getAllFoodRequests();
      res.json(requests);
    } catch (err) {
      res.status(500).json({ error: "Failed to fetch food requests" });
    }
  });

  // GET /api/food-requests/my
  app.get("/api/food-requests/my", async (req, res) => {
    try {
      const session = await getSession(req, res);
      if (!session.userId) return res.status(401).json({ error: "Not authenticated" });
      const requests = await getNgoFoodRequests(session.userId);
      res.json(requests);
    } catch (err) {
      res.status(500).json({ error: "Failed to fetch NGO food requests" });
    }
  });

  // GET /api/food-requests/emergency
  app.get("/api/food-requests/emergency", async (_req, res) => {
    try {
      const requests = await getEmergencyRequests();
      res.json(requests);
    } catch (err) {
      res.status(500).json({ error: "Failed to fetch emergency requests" });
    }
  });

  // PATCH /api/food-requests/:id/status
  app.patch("/api/food-requests/:id/status", async (req, res) => {
    try {
      const session = await getSession(req, res);
      const { status } = req.body;
      const donorId = session.userId;
      const updated = await updateRequestStatus(req.params.id, status, donorId);
      if (!updated) return res.status(404).json({ error: "Food request not found" });
      broadcast("food_request_updated", { requestId: updated.id, status });
      res.json(updated);
    } catch (err) {
      res.status(500).json({ error: "Failed to update food request status" });
    }
  });

  // ─── Nearby Donors ────────────────────────────────────────────

  app.get("/api/nearby-donors", async (_req, res) => {
    try {
      const donors = await getNearbyDonors();
      const activeDonations = await getActiveDonorDonations();
      const result = donors.map(d => ({
        id: d.id,
        name: d.name,
        donorType: d.donorType,
        organizationName: d.organizationName,
        activeDonations: activeDonations.filter(don => don.donorId === d.id).length,
      }));
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: "Failed to fetch nearby donors" });
    }
  });

  // ─── Profile ──────────────────────────────────────────────────

  // GET /api/profile – get current user's full profile
  app.get("/api/profile", async (req, res) => {
    try {
      const session = await getSession(req, res);
      if (!session.userId) return res.status(401).json({ error: "Not authenticated" });
      const user = await storage.getUser(session.userId);
      if (!user) return res.status(404).json({ error: "User not found" });
      const { passwordHash: _, ...safeUser } = user;
      // Attach donation stats for the profile
      const userDonations = await storage.getDonationsByDonor(session.userId);
      const analytics = await storage.getAnalytics();
      res.json({ user: safeUser, stats: { totalDonations: userDonations.length, analytics } });
    } catch (err) {
      console.error("Get profile error:", err);
      res.status(500).json({ error: "Failed to get profile" });
    }
  });

  // PATCH /api/profile/update – update current user's profile
  app.patch("/api/profile/update", async (req, res) => {
    try {
      const session = await getSession(req, res);
      if (!session.userId) return res.status(401).json({ error: "Not authenticated" });

      const updateSchema = z.object({
        name: z.string().min(1).optional(),
        phone: z.string().optional(),
        address: z.string().optional(),
        bio: z.string().optional(),
        organizationName: z.string().optional(),
        areasServed: z.string().optional(),
        profileImage: z.string().optional(),
        registrationNumber: z.string().optional(),
        volunteerStatus: z.enum(["available", "on_route", "picked_up", "delivered"]).optional(),
      });

      const parsed = updateSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: parsed.error.errors[0].message });

      const updatedUser = await storage.updateUserProfile(session.userId, parsed.data);
      if (!updatedUser) return res.status(404).json({ error: "User not found" });

      const { passwordHash: _, ...safeUser } = updatedUser;
      res.json({ user: safeUser });
    } catch (err) {
      console.error("Update profile error:", err);
      res.status(500).json({ error: "Failed to update profile" });
    }
  });

  // PATCH /api/profile/change-password – change current user's password
  app.patch("/api/profile/change-password", async (req, res) => {
    try {
      const session = await getSession(req, res);
      if (!session.userId) return res.status(401).json({ error: "Not authenticated" });

      const changePasswordSchema = z.object({
        currentPassword: z.string().min(1, "Current password is required"),
        newPassword: z.string().min(6, "New password must be at least 6 characters"),
      });

      const parsed = changePasswordSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: parsed.error.errors[0].message });

      const user = await storage.getUser(session.userId);
      if (!user) return res.status(404).json({ error: "User not found" });

      const isValid = await verifyPassword(user.passwordHash, parsed.data.currentPassword);
      if (!isValid) return res.status(401).json({ error: "Current password is incorrect" });

      const newHash = await hashPassword(parsed.data.newPassword);
      await storage.updateUserPassword(session.userId, newHash);

      res.json({ message: "Password changed successfully" });
    } catch (err) {
      console.error("Change password error:", err);
      res.status(500).json({ error: "Failed to change password" });
    }
  });

  // ─── Donor Profile ────────────────────────────────────────────

  // GET /api/donor/profile – get donor's own profile + badges
  app.get("/api/donor/profile", async (req, res) => {
    try {
      const session = await getSession(req, res);
      if (!session.userId) return res.status(401).json({ error: "Not authenticated" });
      const profile = await getDonorProfile(session.userId);
      if (!profile) return res.status(404).json({ error: "Profile not found" });
      res.json(profile);
    } catch (err) {
      console.error("Get donor profile error:", err);
      res.status(500).json({ error: "Failed to get donor profile" });
    }
  });

  // PATCH /api/donor/profile/update – update donor's own profile
  app.patch("/api/donor/profile/update", async (req, res) => {
    try {
      const session = await getSession(req, res);
      if (!session.userId) return res.status(401).json({ error: "Not authenticated" });
      const parsed = donorProfileUpdateSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: fromZodError(parsed.error).message });
      }
      const updated = await updateDonorProfile(session.userId, parsed.data);
      if (!updated) return res.status(404).json({ error: "User not found" });
      res.json(updated);
    } catch (err) {
      console.error("Update donor profile error:", err);
      res.status(500).json({ error: "Failed to update donor profile" });
    }
  });

  // ─── Analytics ────────────────────────────────────────────────

  app.get("/api/analytics", async (_req, res) => {
    try {
      const analytics = await storage.getAnalytics();
      res.json(analytics);
    } catch (err) {
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  // ─── HTTP + WebSocket ─────────────────────────────────────────

  const httpServer = createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });
  wss.on("connection", (ws) => {
    wsClients.add(ws);
    ws.on("close", () => wsClients.delete(ws));
    ws.send(JSON.stringify({ event: "connected", data: { message: "Real-time tracking active" } }));
  });

  startExpiryCleanup();
  startRecurringScheduler();

  return httpServer;
}
