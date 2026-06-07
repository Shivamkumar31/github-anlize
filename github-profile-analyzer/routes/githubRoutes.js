const express = require("express");
const router = express.Router();

const {
  analyzeProfile,
  getProfiles,
  getProfile,
  deleteProfile,
  compareProfiles,
} = require("../controllers/githubController");

// Analyze & save a GitHub profile
router.get("/analyze/:username", analyzeProfile);

// Get all stored profiles
router.get("/profiles", getProfiles);

// Get / delete a single profile
router.get("/profiles/:username", getProfile);
router.delete("/profiles/:username", deleteProfile);

// Bonus: Compare two profiles
router.get("/compare/:user1/:user2", compareProfiles);

module.exports = router;
