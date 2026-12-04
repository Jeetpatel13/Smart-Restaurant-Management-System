import express from "express";
import pool from "../config/db.js";
import { requireAdmin, requireAuth } from "../server.js";

const menuRouter = express.Router();

// GET all items
menuRouter.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM menu_items");
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Database error" });
  }
});

// GET one item
menuRouter.get("/:id", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM menu_items WHERE id = ?", [
      req.params.id,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "Menu item not found" });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Database error" });
  }
});

// CREATE
menuRouter.post("/", requireAuth, requireAdmin, async (req, res) => {
  const { name, category, description, ingredients, price, dietary, image } =
    req.body;

  if (!name || !category || !price) {
    return res
      .status(400)
      .json({ message: "Name, category and price are required" });
  }
  if (price <= 0) {
    return res.status(400).json({ message: "Price must be greater than 0" });
  }

  try {
    const [result] = await pool.query(
      "INSERT INTO menu_items (name, category, description, ingredients, price, dietary, image) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [
        name,
        category,
        description || null,
        ingredients || null,
        price,
        dietary || "none",
        image || null,
      ],
    );
    res.status(201).json({ id: result.insertId, message: "Menu item added" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Database error" });
  }
});

// UPDATE
menuRouter.put("/:id", requireAuth, requireAdmin, async (req, res) => {
  const {
    name,
    category,
    description,
    ingredients,
    price,
    dietary,
    image,
    available,
  } = req.body;

  if (!name || !category || !price) {
    return res
      .status(400)
      .json({ message: "Name, category and price are required" });
  }
  if (price <= 0) {
    return res.status(400).json({ message: "Price must be greater than 0" });
  }

  try {
    const [result] = await pool.query(
      "UPDATE menu_items SET name = ?, category = ?, description = ?, ingredients = ?, price = ?, dietary = ?, image = ?, available = ? WHERE id = ?",
      [
        name,
        category,
        description || null,
        ingredients || null,
        price,
        dietary || "none",
        image || null,
        available ?? true,
        req.params.id,
      ],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Menu item not found" });
    }
    res.json({ message: "Menu item updated" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Database error" });
  }
});

// DELETE
menuRouter.delete("/:id", requireAuth, requireAdmin, async (req, res) => {
  try {
    const [result] = await pool.query("DELETE FROM menu_items WHERE id = ?", [
      req.params.id,
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Menu item not found" });
    }
    res.json({ message: "Menu item deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Database error" });
  }
});

export default menuRouter;
