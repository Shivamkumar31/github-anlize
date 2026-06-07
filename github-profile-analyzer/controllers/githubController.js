const axios = require("axios");
const { upsertProfile, getAllProfiles, getProfileByUsername, deleteProfile } = require("../models/githubModel");

// GitHub API headers (token optional but avoids rate limits)
const githubHeaders = () => {
  const headers = { "User-Agent": "github-profile-analyzer" };
  if (process.env.GITHUB_TOKEN) {
    headers["Authorization"] = `token ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
};

// ─── BONUS: Calculate GitHub rank ─────────────────────────────────────────
const getGithubRank = (followers, score) => {
  if (followers > 5000 || score > 15000) return "Expert";
  if (followers > 1000 || score > 5000) return "Advanced";
  if (followers > 100 || score > 1000) return "Intermediate";
  return "Beginner";
};

// ─── BONUS: Get repo insights (languages, stars, top repos) ───────────────
const getRepoInsights = async (username) => {
  try {
    const response = await axios.get(
      `https://api.github.com/users/${username}/repos?per_page=100&sort=stars`,
      { headers: githubHeaders() }
    );

    const repos = response.data;

    // Count languages
    const langCount = {};
    let totalStars = 0;

    repos.forEach((repo) => {
      totalStars += repo.stargazers_count || 0;
      if (repo.language) {
        langCount[repo.language] = (langCount[repo.language] || 0) + 1;
      }
    });

    // Most used language
    const mostUsedLanguage =
      Object.keys(langCount).sort((a, b) => langCount[b] - langCount[a])[0] || "Unknown";

    // Top 5 repos by stars
    const topRepos = repos
      .sort((a, b) => b.stargazers_count - a.stargazers_count)
      .slice(0, 5)
      .map((r) => ({
        name: r.name,
        stars: r.stargazers_count,
        forks: r.forks_count,
        language: r.language,
        url: r.html_url,
        description: r.description,
      }));

    return { totalStars, mostUsedLanguage, topRepos };
  } catch {
    return { totalStars: 0, mostUsedLanguage: "Unknown", topRepos: [] };
  }
};

// ─── API 1: Analyze & Save Profile ────────────────────────────────────────
/**
 * @swagger
 * /api/analyze/{username}:
 *   get:
 *     summary: Analyze a GitHub profile and save to DB
 *     tags: [Analyze]
 *     parameters:
 *       - in: path
 *         name: username
 *         required: true
 *         schema:
 *           type: string
 *         example: torvalds
 *     responses:
 *       200:
 *         description: Profile analyzed and saved
 *       404:
 *         description: GitHub user not found
 *       500:
 *         description: Server error
 */
exports.analyzeProfile = async (req, res) => {
  try {
    const username = req.params.username.toLowerCase();

    // Fetch GitHub user
    const ghResponse = await axios.get(
      `https://api.github.com/users/${username}`,
      { headers: githubHeaders() }
    );
    const user = ghResponse.data;

    // Compute insights
    const accountAgeYears =
      new Date().getFullYear() - new Date(user.created_at).getFullYear();

    const followerRepoRatio =
      user.public_repos === 0
        ? 0
        : parseFloat((user.followers / user.public_repos).toFixed(2));

    // Bonus: repo insights
    const { totalStars, mostUsedLanguage, topRepos } = await getRepoInsights(username);

    // Bonus: score & rank
    const githubScore = user.followers * 2 + user.public_repos * 3 + totalStars;
    const githubRank = getGithubRank(user.followers, githubScore);

    const profileData = {
      username: user.login,
      name: user.name || user.login,
      bio: user.bio || null,
      location: user.location || null,
      followers: user.followers,
      following_count: user.following,
      public_repos: user.public_repos,
      account_age_years: accountAgeYears,
      follower_repo_ratio: followerRepoRatio,
      total_stars: totalStars,
      most_used_language: mostUsedLanguage,
      github_score: githubScore,
      github_rank: githubRank,
      profile_url: user.html_url,
      avatar_url: user.avatar_url,
      top_repos: topRepos,
    };

    const saved = await upsertProfile(profileData);

    res.json({
      success: true,
      message: "Profile analyzed and saved",
      data: saved,
    });
  } catch (error) {
    if (error.response?.status === 404) {
      return res.status(404).json({ success: false, message: "GitHub user not found" });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── API 2: Get All Profiles ───────────────────────────────────────────────
/**
 * @swagger
 * /api/profiles:
 *   get:
 *     summary: Get all analyzed profiles
 *     tags: [Profiles]
 *     responses:
 *       200:
 *         description: List of profiles
 */
exports.getProfiles = async (req, res) => {
  try {
    const profiles = await getAllProfiles();
    res.json({ success: true, count: profiles.length, data: profiles });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── API 3: Get Single Profile ─────────────────────────────────────────────
/**
 * @swagger
 * /api/profiles/{username}:
 *   get:
 *     summary: Get a single analyzed profile by username
 *     tags: [Profiles]
 *     parameters:
 *       - in: path
 *         name: username
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Profile data
 *       404:
 *         description: Profile not found in DB
 */
exports.getProfile = async (req, res) => {
  try {
    const profile = await getProfileByUsername(req.params.username);
    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Profile not found. Analyze it first via GET /api/analyze/:username",
      });
    }
    res.json({ success: true, data: profile });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── API 4: Delete Profile ─────────────────────────────────────────────────
/**
 * @swagger
 * /api/profiles/{username}:
 *   delete:
 *     summary: Delete a profile from DB
 *     tags: [Profiles]
 *     parameters:
 *       - in: path
 *         name: username
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Profile deleted
 *       404:
 *         description: Profile not found
 */
exports.deleteProfile = async (req, res) => {
  try {
    const deleted = await deleteProfile(req.params.username);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Profile not found" });
    }
    res.json({ success: true, message: "Profile deleted", data: deleted });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── API 5: Compare Two Profiles ───────────────────────────────────────────
/**
 * @swagger
 * /api/compare/{user1}/{user2}:
 *   get:
 *     summary: Compare two GitHub profiles side by side
 *     tags: [Compare]
 *     parameters:
 *       - in: path
 *         name: user1
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: user2
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Comparison result
 */
exports.compareProfiles = async (req, res) => {
  try {
    const [p1, p2] = await Promise.all([
      getProfileByUsername(req.params.user1),
      getProfileByUsername(req.params.user2),
    ]);

    if (!p1 || !p2) {
      return res.status(404).json({
        success: false,
        message: "One or both profiles not found. Analyze them first.",
      });
    }

    const winner = p1.github_score >= p2.github_score ? p1.username : p2.username;

    res.json({
      success: true,
      data: {
        profiles: [p1, p2],
        comparison: {
          higher_score: winner,
          score_diff: Math.abs(p1.github_score - p2.github_score),
          more_followers: p1.followers >= p2.followers ? p1.username : p2.username,
          more_repos: p1.public_repos >= p2.public_repos ? p1.username : p2.username,
        },
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
