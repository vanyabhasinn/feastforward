import { Router } from "express";
import { storage } from "./storage";
import { insertUserSchema, loginSchema, type SafeUser } from "@shared/schema";
import { hashPassword, verifyPassword, getSession } from "./auth";
import { fromZodError } from "zod-validation-error";

const router = Router();

// Register endpoint
router.post("/register", async (req, res) => {
  try {
    // Validate request body
    const validation = insertUserSchema.safeParse(req.body);
    if (!validation.success) {
      const errorMessage = fromZodError(validation.error).toString();
      return res.status(400).json({ error: errorMessage });
    }

    const { password, ...userData } = validation.data;

    // Check if user already exists
    const existingUser = await storage.getUserByEmail(userData.email);
    if (existingUser) {
      return res.status(409).json({ error: "User with this email already exists" });
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create user
    const user = await storage.createUser({
      ...userData,
      passwordHash,
    });

    // Create session
    const session = await getSession(req, res);
    session.userId = user.id;
    session.role = user.role;
    if (user.donorType) {
      session.donorType = user.donorType;
    }
    await session.save();

    // Return safe user data (without password hash)
    const { passwordHash: _, ...safeUser } = user;
    res.status(201).json({ 
      user: safeUser, 
      role: user.role,
      donorType: user.donorType 
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ error: "Failed to register user" });
  }
});

// Login endpoint
router.post("/login", async (req, res) => {
  try {
    // Validate request body
    const validation = loginSchema.safeParse(req.body);
    if (!validation.success) {
      const errorMessage = fromZodError(validation.error).toString();
      return res.status(400).json({ error: errorMessage });
    }

    const { email, password } = validation.data;

    // Find user
    const user = await storage.getUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // Verify password
    const isValid = await verifyPassword(user.passwordHash, password);
    if (!isValid) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // Create session
    const session = await getSession(req, res);
    session.userId = user.id;
    session.role = user.role;
    if (user.donorType) {
      session.donorType = user.donorType;
    }
    await session.save();

    // Return safe user data
    const { passwordHash: _, ...safeUser } = user;
    res.status(200).json({ 
      user: safeUser, 
      role: user.role,
      donorType: user.donorType 
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Failed to login" });
  }
});

// Get current user endpoint
router.get("/me", async (req, res) => {
  try {
    const session = await getSession(req, res);
    
    if (!session.userId) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const user = await storage.getUser(session.userId);
    if (!user) {
      // User was deleted, clear session
      session.destroy();
      return res.status(401).json({ error: "User not found" });
    }

    // Return safe user data
    const { passwordHash: _, ...safeUser } = user;
    res.status(200).json({ 
      user: safeUser, 
      role: user.role,
      donorType: user.donorType 
    });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({ error: "Failed to get user" });
  }
});

// Logout endpoint
router.post("/logout", async (req, res) => {
  try {
    const session = await getSession(req, res);
    // Explicitly clear all session data before destroying
    session.userId = undefined;
    session.role = undefined;
    session.donorType = undefined;
    session.destroy();
    res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({ error: "Failed to logout" });
  }
});

export default router;
