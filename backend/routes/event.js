import express from "express";
import pool from "../config/db.js";
import { canAccess, requireAdmin, requireAuth } from "../server.js";

const eventRouter = express.Router();

function checkEvent(date, time, guests) {
  if (guests < 1) {
    return "Guests must be 1 or more";
  }

  const dateTime = new Date(date + "T" + time);
  if (isNaN(dateTime) || dateTime < new Date()) {
    return "Date and time must be valid and in the future";
  }

  return "";
}

// CREATE
eventRouter.post("/", requireAuth, async (req, res) => {
  try {
    const { event_type, event_date, event_time, guests, requirements } =
      req.body;

    const user_id = req.session.user.id;

    if (!event_type || !event_date || !event_time || !guests) {
      return res.status(400).json({
        message:
          "user_id, event_type, event_date, event_time and guests are required",
      });
    }

    const problem = checkEvent(event_date, event_time, guests);
    if (problem) {
      return res.status(400).json({ message: problem });
    }

    const sql =
      "INSERT INTO events (user_id, event_type, event_date, event_time, guests, requirements) VALUES (?, ?, ?, ?, ?, ?)";
    const [result] = await pool.execute(sql, [
      user_id,
      event_type,
      event_date,
      event_time,
      guests,
      requirements || null,
    ]);

    res.json({ id: result.insertId, message: "Event booked" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Database error" });
  }
});

// GET all events
eventRouter.get("/", requireAuth, requireAdmin, async (req, res) => {
  try {
    // const sql = "SELECT * FROM events";
    const sql =
      "SELECT e.*, u.name AS customer FROM events e JOIN users u ON e.user_id = u.id ORDER BY e.event_date, e.event_time";
    const [rows] = await pool.execute(sql);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Database error" });
  }
});

// GET my events
eventRouter.get("/mine", requireAuth, async (req, res) => {
  try {
    const sql = "SELECT * FROM events WHERE user_id = ?";
    const [rows] = await pool.execute(sql, [req.session.user.id]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Database error" });
  }
});

// GET one event
eventRouter.get("/:id", requireAuth, async (req, res) => {
  try {
    const sql = "SELECT * FROM events WHERE id = ?";
    const [rows] = await pool.execute(sql, [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "Event not found" });
    }
    if (!canAccess(req, rows[0].user_id)) {
      return res
        .status(403)
        .json({ message: "You can only view your own events" });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Database error" });
  }
});

// UPDATE event status
eventRouter.put("/:id/status", requireAuth, requireAdmin, async (req, res) => {
  try {
    const sql = "UPDATE events SET status = ? WHERE id = ?";
    await pool.execute(sql, [req.body.status, req.params.id]);
    res.json({ message: "Event status updated" });
  } catch (error) {
    res.status(500).json({ message: "Database error" });
  }
});

export default eventRouter;
