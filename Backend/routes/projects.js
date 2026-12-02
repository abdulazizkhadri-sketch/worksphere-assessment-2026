const express = require("express");
const router = express.Router();
const pool = require("../db");
const { authorizeRoles } = require("../middleware/auth");

// GET: Retrieve projects belonging to the logged-in user's organization
router.get("/", async (req, res) => {
  try {
    const organizationId = req.user.organizationId;

    const result = await pool.query(
      "SELECT * FROM projects WHERE organization_id = $1 ORDER BY id",
      [organizationId]
    );

    res.status(200).json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to retrieve projects" });
  }
});

// GET: Retrieve one project belonging to the logged-in user's organization
router.get("/:id", async (req, res) => {
  try {
    const organizationId = req.user.organizationId;

    const result = await pool.query(
      "SELECT * FROM projects WHERE id = $1 AND organization_id = $2",
      [req.params.id, organizationId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to retrieve project" });
  }
});

// POST: Create a project (owners and managers only)
router.post("/", authorizeRoles("owner", "manager"), async (req, res) => {
  try {
    const organizationId = req.user.organizationId;
    const { name, description, team } = req.body;

    if (!name || !description || !team) {
      return res.status(400).json({
        message: "Name, description and team are required",
      });
    }

    const result = await pool.query(
      `INSERT INTO projects
       (organization_id, name, description, team)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [organizationId, name, description, team]
    );

    res.status(201).json({
      message: "Project created successfully",
      project: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to create project" });
  }
});

// PUT: Update a project (owners and managers only)
router.put("/:id", authorizeRoles("owner", "manager"), async (req, res) => {
  try {
    const organizationId = req.user.organizationId;
    const { name, description, team, progress, status } = req.body;

    if (
      progress !== undefined &&
      (!Number.isInteger(progress) || progress < 0 || progress > 100)
    ) {
      return res.status(400).json({
        message: "Progress must be an integer between 0 and 100",
      });
    }

    const result = await pool.query(
      `UPDATE projects
       SET name = COALESCE($1, name),
           description = COALESCE($2, description),
           team = COALESCE($3, team),
           progress = COALESCE($4, progress),
           status = COALESCE($5, status)
       WHERE id = $6 AND organization_id = $7
       RETURNING *`,
      [
        name ?? null,
        description ?? null,
        team ?? null,
        progress ?? null,
        status ?? null,
        req.params.id,
        organizationId,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.status(200).json({
      message: "Project updated successfully",
      project: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to update project" });
  }
});

// DELETE: Delete a project (owners and managers only)
router.delete("/:id", authorizeRoles("owner", "manager"), async (req, res) => {
  try {
    const organizationId = req.user.organizationId;

    const result = await pool.query(
      `DELETE FROM projects
       WHERE id = $1 AND organization_id = $2
       RETURNING id`,
      [req.params.id, organizationId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.status(200).json({
      message: "Project deleted successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to delete project" });
  }
});

module.exports = router;