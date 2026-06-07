require("dotenv").config();
const express = require("express");
const cors = require("cors");
const swaggerJsdoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");

const { createTable } = require("./models/githubModel");
const githubRoutes = require("./routes/githubRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ─── Swagger Docs ──────────────────────────────────────────────────────────
const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "GitHub Profile Analyzer API",
      version: "1.0.0",
      description:
        "Analyze GitHub profiles, store insights in Supabase (PostgreSQL), and compare developers.",
    },
    servers: [{ url: `http://localhost:${PORT}` }],
  },
  apis: ["./controllers/githubController.js"],
};
const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ─── Health check ─────────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({
    message: "GitHub Profile Analyzer API is running 🚀",
    docs: "/api-docs",
    endpoints: {
      analyze: "GET /api/analyze/:username",
      allProfiles: "GET /api/profiles",
      singleProfile: "GET /api/profiles/:username",
      deleteProfile: "DELETE /api/profiles/:username",
      compare: "GET /api/compare/:user1/:user2",
    },
  });
});

// ─── Routes ───────────────────────────────────────────────────────────────
app.use("/api", githubRoutes);

// ─── 404 handler ──────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// ─── Start server ─────────────────────────────────────────────────────────
const start = async () => {
  await createTable(); // Ensure DB table exists
  app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
    console.log(`📚 Swagger Docs: http://localhost:${PORT}/api-docs`);
  });
};

start();
