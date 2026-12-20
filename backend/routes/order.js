import express from "express";
import pool from "../config/db.js";
import { canAccess, requireAdmin, requireAuth } from "../server.js";

const orderRouter = express.Router();

// returns the total from database prices, or null if an item is invalid
async function getTotal(items) {
  let total = 0;
  for (const item of items) {
    const [rows] = await pool.query(
      "SELECT price, available FROM menu_items WHERE id = ?",
      [item.menu_item_id],
    );
    if (
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      rows.length === 0 ||
      !rows[0].available
    ) {
      return null;
    }
    total += Number(rows[0].price) * item.quantity;
  }
  return total.toFixed(2);
}

// CREATE
orderRouter.post("/", requireAuth, async (req, res) => {
  try {
    const { type, items } = req.body;
    const user_id = req.session.user.id;

    if (!type || !items || items.length === 0) {
      return res.status(400).json({ message: "type and items are required" });
    }

    const total = await getTotal(items);
    if (total === null) {
      return res
        .status(400)
        .json({ message: "Invalid quantity or menu item not available" });
    }

    let total_items = 0;
    for (const item of items) {
      total_items = total_items + item.quantity;
    }

    const sql =
      "INSERT INTO orders (user_id, type, total, total_items) VALUES (?, ?, ?, ?)";
    const [result] = await pool.execute(sql, [
      user_id,
      type,
      total,
      total_items,
    ]);

    const sql1 =
      "INSERT INTO order_items (order_id, menu_item_id, quantity) VALUES (?, ?, ?)";
    for (const item of items) {
      await pool.execute(sql1, [
        result.insertId,
        item.menu_item_id,
        item.quantity,
      ]);
    }

    res.json({ id: result.insertId, message: "Order placed" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Database error" });
  }
});

// GET all orders
orderRouter.get("/", requireAuth, requireAdmin, async (req, res) => {
  try {
    // const sql = "SELECT * FROM orders";
    const sql =
      "SELECT o.*, u.name AS customer FROM orders o JOIN users u ON o.user_id = u.id ORDER BY o.id DESC";
    const [rows] = await pool.execute(sql);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Database error" });
  }
});

// GET my orders (the signed-in user)
orderRouter.get("/mine", requireAuth, async (req, res) => {
  try {
    const sql = "SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC";
    const [rows] = await pool.execute(sql, [req.session.user.id]);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Database error" });
  }
});

// GET one order with its items
orderRouter.get("/:id", requireAuth, async (req, res) => {
  try {
    const sql = "SELECT * FROM orders WHERE id = ?";

    const [orders] = await pool.execute(sql, [req.params.id]);

    if (orders.length === 0) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (!canAccess(req, orders[0].user_id)) {
      return res
        .status(403)
        .json({ message: "You can only view your own orders" });
    }

    const sql1 =
      "SELECT oi.id, oi.menu_item_id, m.name, m.price, oi.quantity FROM order_items oi JOIN menu_items m ON oi.menu_item_id = m.id WHERE oi.order_id = ?";
    const [items] = await pool.execute(sql1, [req.params.id]);
    res.json({ ...orders[0], items });
  } catch (error) {
    res.status(500).json({ message: "Database error" });
  }
});

// UPDATE order status
orderRouter.put("/:id/status", requireAuth, requireAdmin, async (req, res) => {
  try {
    const sql = "UPDATE orders SET status = ? WHERE id = ?";
    await pool.query(sql, [req.body.status, req.params.id]);
    res.json({ message: "Order status updated" });
  } catch (error) {
    res.status(500).json({ message: "Database error" });
  }
});

export default orderRouter;
