import express from "express";
import pool from "../config/db.js";
import { canAccess, requireAdmin, requireAuth } from "../server.js";

const reservationRouter = express.Router();

function checkReservation(date, time, guests) {
  if (guests < 1) {
    return "Guests must be 1 or more";
  }

  const allowedTimes = [
    "09:00",
    "10:00",
    "11:00",
    "12:00",
    "13:00",
    "14:00",
    "15:00",
    "16:00",
    "17:00",
    "18:00",
    "19:00",
    "20:00",
    "21:00",
    "22:00",
    "23:00",
  ];

  if (!allowedTimes.includes(time.slice(0, 5))) {
    return "Please select a valid reservation time";
  }

  const dateTime = new Date(date + "T" + time);
  if (isNaN(dateTime) || dateTime < new Date()) {
    return "Date and time must be valid and in the future";
  }

  return "";
}

async function assignTable(date, time, id) {
  for (let table = 1; table <= 13; table++) {
    const sql = `
      SELECT id FROM reservations
      WHERE table_number = ?
      AND reservation_date = ?
      AND reservation_time = ?
      AND status != 'Cancelled'
      AND id != ?
    `;

    const [rows] = await pool.execute(sql, [table, date, time, id]);

    if (rows.length === 0) {
      return table;
    }
  }

  return null;
}

// CREATE
reservationRouter.post("/", requireAuth, async (req, res) => {
  try {
    const { reservation_date, reservation_time, guests, type } = req.body;
    const user_id = req.session.user.id;

    if (!reservation_date || !reservation_time || !guests) {
      return res.status(400).json({
        message:
          "user_id, reservation_date, reservation_time and guests are required",
      });
    }

    const problem = await checkReservation(
      reservation_date,
      reservation_time,
      guests,
    );
    if (problem) {
      return res.status(400).json({ message: problem });
    }

    const table_number = await assignTable(
      reservation_date,
      reservation_time,
      0,
    );

    if (table_number === null) {
      return res.status(400).json({
        message: "All 13 tables are booked for this time.",
      });
    }

    const sql =
      "INSERT INTO reservations (user_id, table_number, reservation_date, reservation_time, guests, type) VALUES (?, ?, ?, ?, ?, ?)";
    const [result] = await pool.execute(sql, [
      user_id,
      table_number,
      reservation_date,
      reservation_time,
      guests,
      type || "Regular",
    ]);

    res.json({
      id: result.insertId,
      table_number,
      message: "Reservation made successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Database error" });
  }
});

// GET all reservations
reservationRouter.get("/", requireAuth, requireAdmin, async (req, res) => {
  try {
    // const sql = "SELECT * FROM reservations";
    const sql =
      "SELECT r.*, u.name AS customer FROM reservations r JOIN users u ON r.user_id = u.id ORDER BY r.reservation_date, r.reservation_time";
    const [rows] = await pool.execute(sql);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Database error" });
  }
});

// GET my reservations (the signed-in user)
reservationRouter.get("/mine", requireAuth, async (req, res) => {
  try {
    const sql =
      "SELECT * FROM reservations WHERE user_id = ? ORDER BY reservation_date DESC, reservation_time DESC";
    const [rows] = await pool.execute(sql, [req.session.user.id]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Database error" });
  }
});

// GET one reservation
reservationRouter.get("/:id", requireAuth, async (req, res) => {
  try {
    const sql = "SELECT * FROM reservations WHERE id = ?";
    const [rows] = await pool.execute(sql, [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "Reservation not found" });
    }
    if (!canAccess(req, rows[0].user_id)) {
      return res
        .status(403)
        .json({ message: "You can only view your own reservations" });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: "Database error" });
  }
});

// UPDATE
reservationRouter.put("/:id", requireAuth, async (req, res) => {
  try {
    const { reservation_date, reservation_time, guests, type } = req.body;

    if (!reservation_date || !reservation_time || !guests) {
      return res.status(400).json({
        message: "reservation_date, reservation_time and guests are required",
      });
    }

    const [existing] = await pool.execute(
      "SELECT id, user_id FROM reservations WHERE id = ?",
      [req.params.id],
    );

    if (existing.length === 0) {
      return res.status(404).json({
        message: "Reservation not found",
      });
    }

    if (!canAccess(req, existing[0].user_id)) {
      return res.status(403).json({
        message: "You can only update your own reservation",
      });
    }

    const problem = checkReservation(
      reservation_date,
      reservation_time,
      guests,
    );

    if (problem) {
      return res.status(400).json({ message: problem });
    }

    const table_number = await assignTable(
      reservation_date,
      reservation_time,
      req.params.id,
    );

    if (table_number === null) {
      return res.status(400).json({
        message: "All 13 tables are booked for this time.",
      });
    }

    const sql =
      "UPDATE reservations SET table_number = ?, reservation_date = ?, reservation_time = ?, guests = ?, type = ? WHERE id = ?";

    await pool.execute(sql, [
      table_number,
      reservation_date,
      reservation_time,
      guests,
      type || "Regular",
      req.params.id,
    ]);
    res.json({ message: "Reservation updated" });
  } catch (error) {
    res.status(500).json({ message: "Database error" });
  }
});

// UPDATE status (admin: any status, owner: cancel only)
reservationRouter.put("/:id/status", requireAuth, async (req, res) => {
  try {
    const { status } = req.body;

    const [rows] = await pool.execute(
      "SELECT user_id FROM reservations WHERE id = ?",
      [req.params.id],
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Reservation not found" });
    }

    const isAdmin = req.session.user.role === "admin";
    const isOwnerCancel =
      status === "Cancelled" && canAccess(req, rows[0].user_id);

    if (!isAdmin && !isOwnerCancel) {
      return res.status(403).json({ message: "Not allowed" });
    }

    await pool.execute("UPDATE reservations SET status = ? WHERE id = ?", [
      status,
      req.params.id,
    ]);
    res.json({ message: "Reservation status updated" });
  } catch (error) {
    res.status(500).json({ message: "Database error" });
  }
});

export default reservationRouter;
