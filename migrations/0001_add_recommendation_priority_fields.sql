-- Migration: Add AI Recommendation and Priority fields to donations table
-- Run this after the initial schema migration

ALTER TABLE donations
  ADD COLUMN IF NOT EXISTS simple_food_type TEXT,
  ADD COLUMN IF NOT EXISTS quantity_number INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS recommendation_score INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS recommendation_label TEXT,
  ADD COLUMN IF NOT EXISTS priority_level TEXT DEFAULT 'low',
  ADD COLUMN IF NOT EXISTS priority_score INTEGER DEFAULT 0;
