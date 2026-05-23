import argon2 from "argon2";
import { getIronSession, type SessionOptions } from "iron-session";
import { type Request, type Response } from "express";
import { type UserRole, type DonorType } from "@shared/schema";

// Session data structure
export interface SessionData {
  userId?: string;
  role?: UserRole;
  donorType?: DonorType;
}

// Validate session secret - fail in production if not set
if (!process.env.SESSION_SECRET) {
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "SESSION_SECRET environment variable is required in production. " +
      "Please set a strong secret (at least 32 characters)."
    );
  } else {
    console.warn(
      "⚠️  WARNING: SESSION_SECRET is not set! Using insecure default for development. " +
      "This is NOT safe for production. Please set SESSION_SECRET environment variable."
    );
  }
}

// Session configuration
const sessionOptions: SessionOptions = {
  password: process.env.SESSION_SECRET || "dev_secret_only_do_not_use_in_production_minimum_32_chars",
  cookieName: "food_donation_session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  },
};

// Password hashing utilities
export async function hashPassword(password: string): Promise<string> {
  return await argon2.hash(password);
}

export async function verifyPassword(hash: string, password: string): Promise<boolean> {
  try {
    return await argon2.verify(hash, password);
  } catch {
    return false;
  }
}

// Session helper
export async function getSession(req: Request, res: Response) {
  return await getIronSession<SessionData>(req, res, sessionOptions);
}
