-- Run this in Supabase SQL Editor to create the table
-- Dashboard → SQL Editor → New Query → Paste this → Run

CREATE TABLE IF NOT EXISTS github_profiles (
  id SERIAL PRIMARY KEY,
  username VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255),
  bio TEXT,
  location VARCHAR(255),
  followers INT DEFAULT 0,
  following_count INT DEFAULT 0,
  public_repos INT DEFAULT 0,
  account_age_years INT DEFAULT 0,
  follower_repo_ratio FLOAT DEFAULT 0,
  total_stars INT DEFAULT 0,
  most_used_language VARCHAR(100),
  github_score INT DEFAULT 0,
  github_rank VARCHAR(50),
  profile_url VARCHAR(255),
  avatar_url VARCHAR(255),
  top_repos JSONB,
  analyzed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Optional: index for faster username lookups
CREATE INDEX IF NOT EXISTS idx_username ON github_profiles(username);
