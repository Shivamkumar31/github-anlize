const db = require("../config/db");

// Create table if it doesn't exist (called at startup)
const createTable = async () => {
  const sql = `
    CREATE TABLE IF NOT EXISTS github_profiles (
      id SERIAL PRIMARY KEY,
      username VARCHAR(255) UNIQUE,
      name VARCHAR(255),
      bio TEXT,
      location VARCHAR(255),
      followers INT,
      following_count INT,
      public_repos INT,
      account_age_years INT,
      follower_repo_ratio FLOAT,
      total_stars INT DEFAULT 0,
      most_used_language VARCHAR(100),
      github_score INT DEFAULT 0,
      github_rank VARCHAR(50),
      profile_url VARCHAR(255),
      avatar_url VARCHAR(255),
      top_repos JSONB,
      analyzed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;
  await db.query(sql);
  console.log("✅ Table ready: github_profiles");
};

// Upsert (insert or update if username exists)
const upsertProfile = async (data) => {
  const sql = `
    INSERT INTO github_profiles 
      (username, name, bio, location, followers, following_count, public_repos,
       account_age_years, follower_repo_ratio, total_stars, most_used_language,
       github_score, github_rank, profile_url, avatar_url, top_repos, analyzed_at)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16, NOW())
    ON CONFLICT (username) DO UPDATE SET
      name = EXCLUDED.name,
      bio = EXCLUDED.bio,
      location = EXCLUDED.location,
      followers = EXCLUDED.followers,
      following_count = EXCLUDED.following_count,
      public_repos = EXCLUDED.public_repos,
      account_age_years = EXCLUDED.account_age_years,
      follower_repo_ratio = EXCLUDED.follower_repo_ratio,
      total_stars = EXCLUDED.total_stars,
      most_used_language = EXCLUDED.most_used_language,
      github_score = EXCLUDED.github_score,
      github_rank = EXCLUDED.github_rank,
      profile_url = EXCLUDED.profile_url,
      avatar_url = EXCLUDED.avatar_url,
      top_repos = EXCLUDED.top_repos,
      analyzed_at = NOW()
    RETURNING *;
  `;
  const values = [
    data.username, data.name, data.bio, data.location,
    data.followers, data.following_count, data.public_repos,
    data.account_age_years, data.follower_repo_ratio, data.total_stars,
    data.most_used_language, data.github_score, data.github_rank,
    data.profile_url, data.avatar_url, JSON.stringify(data.top_repos),
  ];
  const result = await db.query(sql, values);
  return result.rows[0];
};

const getAllProfiles = async () => {
  const result = await db.query(
    "SELECT * FROM github_profiles ORDER BY analyzed_at DESC"
  );
  return result.rows;
};

const getProfileByUsername = async (username) => {
  const result = await db.query(
    "SELECT * FROM github_profiles WHERE username = $1",
    [username.toLowerCase()]
  );
  return result.rows[0];
};

const deleteProfile = async (username) => {
  const result = await db.query(
    "DELETE FROM github_profiles WHERE username = $1 RETURNING *",
    [username.toLowerCase()]
  );
  return result.rows[0];
};

module.exports = { createTable, upsertProfile, getAllProfiles, getProfileByUsername, deleteProfile };
