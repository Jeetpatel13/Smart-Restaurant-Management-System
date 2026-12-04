import express from "express";
import pool from "../config/db.js";
import { canAccess, requireAdmin, requireAuth } from "../server.js";

const userRouter = express.Router();

// GET all users
userRouter.get("/", requireAuth, requireAdmin, async (req, res) => {
  try {
    const sql = "SELECT id, name, email, role FROM users";
    const [rows] = await pool.execute(sql);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Database error" });
  }
});

// GET one user
userRouter.get("/:id", requireAuth, async (req, res) => {
  try {
    if (!canAccess(req, req.params.id)) {
      return res
        .status(403)
        .json({ message: "You can only view your own account" });
    }
    const sql = "SELECT id, name, email, role FROM users WHERE id = ?";
    const [rows] = await pool.execute(sql, [req.params.id]);
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Database error" });
  }
});

// UPDATE
userRouter.put("/:id", requireAuth, async (req, res) => {
  try {
    if (!canAccess(req, req.params.id)) {
      return res
        .status(403)
        .json({ message: "You can only update your own account" });
    }

    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: "name and email are required" });
    }

    const [existing] = await pool.execute(
      "SELECT id FROM users WHERE email = ? AND id != ?",
      [email, req.params.id],
    );
    if (existing.length > 0) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const sql = "UPDATE users SET name = ?, email = ? WHERE id = ?";
    await pool.execute(sql, [name, email, req.params.id]);
    res.json({ message: "User updated" });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(400).json({ message: "Email already registered" });
    }
    res.status(500).json({ message: "Database error" });
  }
});

// DELETE a user
userRouter.delete("/:id", requireAuth, async (req, res) => {
  try {
    if (!canAccess(req, req.params.id)) {
      return res
        .status(403)
        .json({ message: "You can only delete your own account" });
    }

    const sql = "DELETE FROM users WHERE id = ?";
    await pool.execute(sql, [req.params.id]);
    res.json({ message: "User deleted" });
  } catch (error) {
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(400).json({
        message:
          "User has orders, reservations or events and cannot be deleted",
      });
    }
    res.status(500).json({ message: "Database error" });
  }
});

export default userRouter;
