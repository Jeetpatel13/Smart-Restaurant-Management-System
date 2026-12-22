import bcrypt from "bcrypt";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import rateLimit from "express-rate-limit";
import session from "express-session";
import helmet from "helmet";
import pool, { sessionStore } from "./config/db.js";
import eventRouter from "./routes/event.js";
import menuRouter from "./routes/menu.js";
import orderRouter from "./routes/order.js";
import reservationRouter from "./routes/reservation.js";
import userRouter from "./routes/user.js";
dotenv.config();
const PORT = process.env.PORT || 3000;

const app = express();
// app.use(cors());
app.use(helmet());
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());

app.use(
  session({
    name: "restaurant_sid",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: sessionStore,
    cookie: {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 1000 * 60 * 60,
    },
  }),
);

export function requireAuth(req, res, next) {
  if (!req.session.user) {
    return res.status(401).json({ message: "Please sign in first" });
  }
  next();
}

export function requireAdmin(req, res, next) {
  if (req.session.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access only" });
  }
  next();
}

export function canAccess(req, ownerId) {
  return (
    req.session.user.role === "admin" || req.session.user.id === Number(ownerId)
  );
}

app.get("/api/profile", requireAuth, (req, res) => {
  res.json({ user: req.session.user });
});

app.post("/api/logout", (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      return res.status(500).json({ message: "Unable to log out" });
    }
    res.clearCookie("restaurant_sid");
    res.json({ message: "Logout successful" });
  });
});

app.post("/api/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "name, email and password are required" });
    }

    if (password.length < 8) {
      return res
        .status(400)
        .json({ message: "Password must be at least 8 characters" });
    }

    const [existing] = await pool.execute(
      "SELECT id FROM users WHERE email = ?",
      [email],
    );

    if (existing.length > 0) {
      return res.status(400).json({ message: "Email already registered" });
    }

    // every signup is a customer
    const role = "customer";

    // Hash password
    const hashed = await bcrypt.hash(password, 10);

    const sql =
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)";

    const [result] = await pool.execute(sql, [name, email, hashed, role]);

    res.status(201).json({
      id: result.insertId,
      role: role,
      message: "User created",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Database error" });
  }
});

const signinLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  message: {
    message: "Too many attempts, please try again later",
  },
});

app.post("/api/signin", signinLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const sql =
      "SELECT id, name, email, password, role FROM users WHERE email = ?";
    const [rows] = await pool.execute(sql, [email]);
    const user = rows[0];

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    req.session.regenerate((error) => {
      if (error) {
        return res.status(500).json({ message: "Unable to create session" });
      }

      req.session.user = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      };

      req.session.save((saveError) => {
        if (saveError) {
          return res.status(500).json({ message: "Unable to save session" });
        }
        res.json({ message: "Signin successful", user: req.session.user });
      });
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Database error" });
  }
});

app.use("/api/menu", menuRouter);
app.use("/api/order", orderRouter);
app.use("/api/reservation", reservationRouter);
app.use("/api/event", eventRouter);
app.use("/api/user", userRouter);

app.get("/", (req, res) => {
  res.send("Smart Restaurant Management System ");
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
