# 🔍 GitHub Profile Analyzer API

A Node.js + Express backend that fetches GitHub user data, computes insights, and stores everything in **Supabase (PostgreSQL)**. Built for a backend development assignment.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔗 GitHub API Integration | Fetches live user data from GitHub public API |
| 💾 Supabase (PostgreSQL) | Stores all insights in cloud DB with upsert support |
| 📊 Bonus: GitHub Score | `followers × 2 + repos × 3 + total_stars` |
| 🏆 Bonus: GitHub Rank | Beginner / Intermediate / Advanced / Expert |
| 🌐 Bonus: Most Used Language | Scans all repos and finds most common language |
| ⭐ Bonus: Total Stars | Sum of stars across all public repos |
| 📦 Bonus: Top 5 Repos | Sorted by stars, with forks, language, URL |
| ⚔️ Bonus: Profile Comparison | Compare two profiles side by side |
| 📚 Swagger Docs | Auto-generated API docs at `/api-docs` |

---

## 🚀 Quick Setup

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd github-profile-analyzer
npm install
```

### 2. Set Up Supabase (Free Cloud Database)

1. Go to [supabase.com](https://supabase.com) → **New Project**
2. Choose a name, password, and region (select one close to India)
3. Wait for project to be ready (~1 minute)
4. Go to **Settings → Database → Connection string → URI**
5. Copy the URI — it looks like:
   ```
   postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres
   ```
6. Go to **SQL Editor → New Query**, paste the contents of `schema.sql`, and click **Run**

### 3. Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@db.YOUR_PROJECT_REF.supabase.co:5432/postgres
GITHUB_TOKEN=your_github_token_here   # optional but recommended
PORT=5000
```

> **GitHub Token (optional):** Without a token, GitHub allows 60 requests/hour per IP. With a token, you get 5,000/hour. Create one at: https://github.com/settings/tokens (no scopes needed for public API)

### 4. Run the Server

```bash
# Development (auto-restart on changes)
npm run dev

# Production
npm start
```

Server runs at: `http://localhost:5000`
Swagger Docs: `http://localhost:5000/api-docs`

---

## 📡 API Endpoints

### `GET /`
Health check — lists all available endpoints.

---

### `GET /api/analyze/:username`
Fetches GitHub profile, computes insights, saves to DB (upserts on re-analyze).

**Example:** `GET /api/analyze/torvalds`

**Response:**
```json
{
  "success": true,
  "message": "Profile analyzed and saved",
  "data": {
    "username": "torvalds",
    "name": "Linus Torvalds",
    "followers": 232000,
    "following_count": 0,
    "public_repos": 8,
    "account_age_years": 15,
    "follower_repo_ratio": 29000.00,
    "total_stars": 215000,
    "most_used_language": "C",
    "github_score": 1109000,
    "github_rank": "Expert",
    "top_repos": [...]
  }
}
```

---

### `GET /api/profiles`
Returns all stored profiles.

---

### `GET /api/profiles/:username`
Returns a single stored profile.

**Example:** `GET /api/profiles/torvalds`

---

### `DELETE /api/profiles/:username`
Deletes a profile from the database.

---

### `GET /api/compare/:user1/:user2`
Compares two stored profiles side by side.

**Example:** `GET /api/compare/torvalds/gaearon`

Both users must be analyzed first.

---

## 🗄️ Database Schema

```sql
CREATE TABLE github_profiles (
  id SERIAL PRIMARY KEY,
  username VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255),
  bio TEXT,
  location VARCHAR(255),
  followers INT,
  following_count INT,
  public_repos INT,
  account_age_years INT,
  follower_repo_ratio FLOAT,
  total_stars INT,
  most_used_language VARCHAR(100),
  github_score INT,
  github_rank VARCHAR(50),
  profile_url VARCHAR(255),
  avatar_url VARCHAR(255),
  top_repos JSONB,
  analyzed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 📁 Project Structure

```
github-profile-analyzer/
├── config/
│   └── db.js              # Supabase PostgreSQL connection
├── controllers/
│   └── githubController.js # All API logic + Swagger annotations
├── models/
│   └── githubModel.js     # All DB queries (create, upsert, fetch, delete)
├── routes/
│   └── githubRoutes.js    # Route definitions
├── schema.sql             # SQL to run in Supabase SQL Editor
├── postman_collection.json # Import into Postman for testing
├── server.js              # Entry point
├── .env.example           # Environment variable template
├── package.json
└── README.md
```

---

## 🌍 Deployment (Render — Free)

1. Push code to GitHub (make sure `.env` is in `.gitignore`)
2. Go to [render.com](https://render.com) → New → **Web Service**
3. Connect your GitHub repo
4. Set:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Add Environment Variables (same as your `.env`):
   - `DATABASE_URL` → your Supabase URI
   - `GITHUB_TOKEN` → your token
6. Click **Deploy**

Your live API URL will be: `https://your-app-name.onrender.com`

---

## 🧪 Testing with Postman

1. Open Postman → **Import** → select `postman_collection.json`
2. Set the `BASE_URL` variable to your deployed URL or `http://localhost:5000`
3. Run requests in order: Analyze → Get Profiles → Compare

---

## 🏗️ Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** Supabase (PostgreSQL via `pg` driver)
- **HTTP Client:** Axios (for GitHub API calls)
- **Docs:** Swagger UI
- **Deployment:** Render
