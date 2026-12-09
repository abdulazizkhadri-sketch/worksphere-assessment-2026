const express = require("express");
const cors = require("cors");
require("dotenv").config();

const pool = require("./db");

const projectsRoutes = require("./routes/projects");
const tasksRoutes = require("./routes/tasks");
const authRoutes = require("./routes/auth");
const webhooksRoutes = require("./routes/webhooks");

const { authenticateToken } = require("./middleware/auth");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
  res.json({
    message: "WorkSphere Backend API is running successfully!",
  });
});

// Database health check
app.get("/api/health/db", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");

    res.status(200).json({
      message: "PostgreSQL connected successfully!",
      databaseTime: result.rows[0].now,
    });
  } catch (error) {
    console.error("Database connection failed:", error.message);

    res.status(500).json({
      message: "Database connection failed",
    });
  }
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Webhook routes
app.use("/api/webhooks", webhooksRoutes);

// Protected project routes
app.use("/api/projects", authenticateToken, projectsRoutes);

// Protected task routes
app.use("/api/tasks", authenticateToken, tasksRoutes);

// Export app for automated testing
module.exports = app;

// Start server only when this file is run directly
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`WorkSphere API running at http://localhost:${PORT}`);
  });
}