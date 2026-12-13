# Smart Restaurant Management System

A full-stack restaurant web app for **SODV2201 – Web Programming** (Bow Valley College).

| Part | Status |
| --- | --- |
| Assignment 1 – React frontend (`frontend/`) | Done |
| Assignment 2 – Node.js + Express + MySQL backend (`backend/`) | Done |
| Final project – connect the frontend to the backend | Done |

The React frontend is connected to the Express API, so users, menu items, orders, reservations and events are saved in MySQL. The cart is kept in React until the order is placed.

## Project Structure

```
Smart-Restaurant-Management-System/
├── frontend/   React app (Vite)
└── backend/    Express REST API with MySQL
```

## Features

**Customer**

- Sign up, sign in and log out, with protected pages
- Browse the menu, search, and filter by category and price
- Add items to a cart, choose pickup or delivery and place an order
- View order history and order status
- Book, edit and cancel a table reservation
- Book a birthday party or corporate gathering
- Ask the simulated AI chatbot common questions

**Admin**

- Add, edit and remove menu items
- View orders and update their status
- Approve or cancel reservations and events

## Tech Stack

- **Frontend:** React, Vite, React Router, Context API, CSS
- **Backend:** Node.js, Express, MySQL (`mysql2`), `express-session` with `express-mysql-session`, `bcrypt`, `cors`, `dotenv`

## Setup

### 1. Database

1. Make sure MySQL is running.
2. Run `backend/schema.sql` in MySQL Workbench. It creates the `restaurant_db` database, the tables and the starting menu.

### 2. Backend

In the `backend` folder, copy `.env.example` to `.env` and fill in your values:

```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=restaurant_db
SESSION_SECRET=any_long_random_text
PORT=3000
```

Then install and start the server:

```bash
cd backend
npm install
npm run dev
```

The API runs on <http://localhost:3000>. The `sessions` table is created automatically the first time the server starts.

### 3. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The app runs on <http://localhost:5173>.

### Admin Account

Every signup creates a **customer**. To make an account an admin, sign up first, then run this in MySQL Workbench with your email, and sign in again:

```sql
USE restaurant_db;
UPDATE users SET role = 'admin' WHERE email = 'your_email@example.com';
```

## API Endpoints

**Authentication**

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/signup` | Create an account |
| POST | `/api/signin` | Sign in and start a session |
| GET | `/api/profile` | Get the signed-in user |
| POST | `/api/logout` | End the session |

**Menu**

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/menu`, `/api/menu/:id` | View menu items |
| POST | `/api/menu` | Add an item (admin) |
| PUT | `/api/menu/:id` | Update an item (admin) |
| DELETE | `/api/menu/:id` | Delete an item (admin) |

**Orders**

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/order` | Place an order (signed in) |
| GET | `/api/order` | View all orders (admin) |
| GET | `/api/order/mine` | View my orders (signed in) |
| GET | `/api/order/:id` | View one order with its items (owner or admin) |
| PUT | `/api/order/:id/status` | Update the status (admin) |

**Reservations**

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/reservation` | Make a reservation (signed in) |
| GET | `/api/reservation` | View all reservations (admin) |
| GET | `/api/reservation/mine` | View my reservations (signed in) |
| GET | `/api/reservation/:id` | View one reservation (owner or admin) |
| PUT | `/api/reservation/:id` | Update a reservation (owner or admin) |
| PUT | `/api/reservation/:id/status` | Admin sets any status; owner can cancel |

**Events**

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/event` | Book an event (signed in) |
| GET | `/api/event` | View all events (admin) |
| GET | `/api/event/mine` | View my events (signed in) |
| GET | `/api/event/:id` | View one event (owner or admin) |
| PUT | `/api/event/:id/status` | Approve or cancel (admin) |

**Users**

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/user` | View all users (admin) |
| GET | `/api/user/:id` | View a user (the user or admin) |
| PUT | `/api/user/:id` | Update a user (the user or admin) |
| DELETE | `/api/user/:id` | Delete a user (the user or admin) |

## Security and Validation

- Passwords are hashed with bcrypt, and the API never returns them.
- Sessions are stored in MySQL, and the browser only keeps a session cookie.
- Access is role-based: customers can only see and change their own data, and admin-only routes return `403` for customers.
- Orders, reservations and events are always saved for the signed-in user, never for a user id sent in the request.
- Validation covers required fields, valid order quantities, available menu items, valid future dates and times, and duplicate emails.
- Reservations are assigned one of 13 tables automatically, so the same table cannot be double booked.

## Author

Jeet Patel – Bow Valley College
