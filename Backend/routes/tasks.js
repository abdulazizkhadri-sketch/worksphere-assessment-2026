const express = require("express");
const router = express.Router();
const pool = require("../db");
const { authorizeRoles } = require("../middleware/auth");
const notificationQueue = require("../queues/notificationQueue");

// Add background notification jobs safely
async function enqueueNotification(action, task, organizationId, userId) {
  try {
    await notificationQueue.add(
      "task-notification",
      {
        action,
        taskId: task.id,
        title: task.title,
        organizationId,
        userId,
      },
      {
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 1000,
        },
        removeOnComplete: 1000,
        removeOnFail: 5000,
      }
    );

    console.log(`Notification queued: ${action}, task ${task.id}`);
  } catch (error) {
    console.error("Notification queue error:", error.message);
  }
}

// GET: Retrieve organization tasks
router.get("/", async (req, res) => {
  try {
    const organizationId = req.user.organizationId;
    const { project_id } = req.query;

    if (!project_id) {
      return res.status(400).json({ message: "Project ID is required" });
    }

    const result = await pool.query(
      `SELECT t.*
       FROM tasks t
       JOIN projects p ON t.project_id = p.id
       WHERE t.project_id = $1
       AND p.organization_id = $2
       ORDER BY t.id`,
      [project_id, organizationId]
    );

    res.status(200).json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to retrieve tasks" });
  }
});

// GET: Retrieve one task
router.get("/:id", async (req, res) => {
  try {
    const organizationId = req.user.organizationId;

    const result = await pool.query(
      `SELECT t.*
       FROM tasks t
       JOIN projects p ON t.project_id = p.id
       WHERE t.id = $1
       AND p.organization_id = $2`,
      [req.params.id, organizationId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to retrieve task" });
  }
});

// POST: Create task
router.post("/", authorizeRoles("owner", "manager"), async (req, res) => {
  let client;

  try {
    client = await pool.connect();

    const organizationId = req.user.organizationId;
    const userId = req.user.userId;

    const { project_id, title, description, assigned_to, priority, status } =
      req.body;

    if (!project_id || !title) {
      return res.status(400).json({
        message: "Project ID and title are required",
      });
    }

    await client.query("BEGIN");

    const project = await client.query(
      `SELECT id FROM projects
       WHERE id = $1 AND organization_id = $2`,
      [project_id, organizationId]
    );

    if (project.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ message: "Project not found" });
    }

    if (assigned_to) {
      const assignedUser = await client.query(
        `SELECT id FROM users
         WHERE id = $1 AND organization_id = $2`,
        [assigned_to, organizationId]
      );

      if (assignedUser.rows.length === 0) {
        await client.query("ROLLBACK");
        return res.status(400).json({
          message: "Assigned user does not belong to this organization",
        });
      }
    }

    const result = await client.query(
      `INSERT INTO tasks
       (project_id, title, description, assigned_to, priority, status)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        project_id,
        title,
        description || null,
        assigned_to || null,
        priority || "Medium",
        status || "To Do",
      ]
    );

    const task = result.rows[0];

    await client.query(
      `INSERT INTO activity_history
       (organization_id, user_id, project_id, task_id, action)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        organizationId,
        userId,
        project_id,
        task.id,
        `Created task: ${task.title}`,
      ]
    );

    await client.query("COMMIT");

    await enqueueNotification("created", task, organizationId, userId);

    res.status(201).json({
      message: "Task created successfully",
      task,
    });
  } catch (error) {
    if (client) await client.query("ROLLBACK");
    console.error(error);
    res.status(500).json({ message: "Failed to create task" });
  } finally {
    if (client) client.release();
  }
});

// PUT: Update task
router.put("/:id", authorizeRoles("owner", "manager"), async (req, res) => {
  let client;

  try {
    client = await pool.connect();

    const organizationId = req.user.organizationId;
    const userId = req.user.userId;

    const { title, description, assigned_to, priority, status } = req.body;

    await client.query("BEGIN");

    const existingTask = await client.query(
      `SELECT t.*, p.organization_id
       FROM tasks t
       JOIN projects p ON t.project_id = p.id
       WHERE t.id = $1 AND p.organization_id = $2
       FOR UPDATE`,
      [req.params.id, organizationId]
    );

    if (existingTask.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ message: "Task not found" });
    }

    if (assigned_to) {
      const assignedUser = await client.query(
        `SELECT id FROM users
         WHERE id = $1 AND organization_id = $2`,
        [assigned_to, organizationId]
      );

      if (assignedUser.rows.length === 0) {
        await client.query("ROLLBACK");
        return res.status(400).json({
          message: "Assigned user does not belong to this organization",
        });
      }
    }

    const taskResult = await client.query(
      `UPDATE tasks
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           assigned_to = COALESCE($3, assigned_to),
           priority = COALESCE($4, priority),
           status = COALESCE($5, status),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $6
       RETURNING *`,
      [
        title ?? null,
        description ?? null,
        assigned_to ?? null,
        priority ?? null,
        status ?? null,
        req.params.id,
      ]
    );

    const task = taskResult.rows[0];

    await client.query(
      `INSERT INTO activity_history
       (organization_id, user_id, project_id, task_id, action)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        organizationId,
        userId,
        task.project_id,
        task.id,
        `Updated task: ${task.title}`,
      ]
    );

    await client.query("COMMIT");

    await enqueueNotification("updated", task, organizationId, userId);

    res.status(200).json({
      message: "Task updated successfully",
      task,
    });
  } catch (error) {
    if (client) await client.query("ROLLBACK");
    console.error(error);
    res.status(500).json({ message: "Failed to update task" });
  } finally {
    if (client) client.release();
  }
});

// DELETE: Delete task
router.delete("/:id", authorizeRoles("owner", "manager"), async (req, res) => {
  let client;

  try {
    client = await pool.connect();

    const organizationId = req.user.organizationId;
    const userId = req.user.userId;

    await client.query("BEGIN");

    const existingTask = await client.query(
      `SELECT t.*, p.organization_id
       FROM tasks t
       JOIN projects p ON t.project_id = p.id
       WHERE t.id = $1 AND p.organization_id = $2
       FOR UPDATE`,
      [req.params.id, organizationId]
    );

    if (existingTask.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ message: "Task not found" });
    }

    const task = existingTask.rows[0];

    await client.query(
      `INSERT INTO activity_history
       (organization_id, user_id, project_id, task_id, action)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        organizationId,
        userId,
        task.project_id,
        task.id,
        `Deleted task: ${task.title}`,
      ]
    );

    await client.query("DELETE FROM tasks WHERE id = $1", [task.id]);

    await client.query("COMMIT");

    await enqueueNotification("deleted", task, organizationId, userId);

    res.status(200).json({
      message: "Task deleted successfully",
    });
  } catch (error) {
    if (client) await client.query("ROLLBACK");
    console.error(error);
    res.status(500).json({ message: "Failed to delete task" });
  } finally {
    if (client) client.release();
  }
});

module.exports = router;