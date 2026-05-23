-- Migration: NGO Features - Food Requests, Volunteer tracking, emergency fields

-- Add new columns to donations
ALTER TABLE donations
  ADD COLUMN IF NOT EXISTS donation_status TEXT DEFAULT 'available',
  ADD COLUMN IF NOT EXISTS ngo_status TEXT DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS accepted_at TIMESTAMP,
  ADD COLUMN IF NOT EXISTS declined_at TIMESTAMP,
  ADD COLUMN IF NOT EXISTS delivered_at TIMESTAMP,
  ADD COLUMN IF NOT EXISTS distributed_at TIMESTAMP,
  ADD COLUMN IF NOT EXISTS volunteer_assigned BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_emergency BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS emergency_level TEXT;

-- Update existing 'pending' statuses to 'available'
UPDATE donations SET status = 'available' WHERE status = 'pending';

-- Add volunteer fields to users
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS volunteer_status TEXT DEFAULT 'available',
  ADD COLUMN IF NOT EXISTS latitude TEXT,
  ADD COLUMN IF NOT EXISTS longitude TEXT;

-- Create food_requests table
CREATE TABLE IF NOT EXISTS food_requests (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  ngo_id VARCHAR NOT NULL,
  meals_needed INTEGER NOT NULL,
  food_type TEXT NOT NULL,
  required_before TIMESTAMP NOT NULL,
  location TEXT NOT NULL,
  priority_level TEXT DEFAULT 'medium',
  notes TEXT,
  request_status TEXT DEFAULT 'pending',
  is_emergency BOOLEAN DEFAULT false,
  emergency_level TEXT,
  is_recurring BOOLEAN DEFAULT false,
  repeat_type TEXT DEFAULT 'none',
  next_request_date TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW() NOT NULL,
  accepted_by_donor_id VARCHAR,
  fulfilled_at TIMESTAMP
);
