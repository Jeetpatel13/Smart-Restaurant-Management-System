# Smart Restaurant Management System

A restaurant web app for **SODV2201 – Web Programming** (Bow Valley College).

| Part | Status |
| --- | --- |
| Assignment 1 – React frontend (`frontend/`) | Done |
| Assignment 2 – Node.js + Express + MySQL backend (`backend/`) | Done |
| Final project – connect the frontend to the backend | Planned |

The frontend currently runs on its own with local React state. Connecting it to the backend API is part of the final project.

## Project Structure

```
Smart-Restaurant-Management-System/
├── frontend/   React app (Vite)
└── backend/    Express REST API with MySQL
```

## Frontend (Assignment 1)

### Features

- **Customer:** browse the menu with search and category filter, add items to a cart with quantities, choose pickup or delivery and place an order, book a table with a date and time, ask the simulated AI chatbot about the menu
- **Admin:** dashboard to manage menu items, update order status and approve or cancel reservations

### Tech Stack

React, Vite, React Router, Context API, CSS

### Run Locally

```bash
cd frontend
npm install
npm run dev
```

Runs on <http://localhost:5173>

## Backend (Assignment 2)

A REST API built with Node.js and Express. Data is stored in MySQL, and users stay signed in with server-side sessions.

### Tech Stack

Node.js, Express, MySQL (`mysql2`), `express-session` with `express-mysql-session`, `bcrypt`, `cors`, `dotenv`

### Setup

1. Make sure MySQL is running.
2. Run `backend/schema.sql` in MySQL Workbench. It creates the `restaurant_db` database, the tables and the starting menu.
3. In the `backend` folder, copy `.env.example` to `.env` and fill in your values:

   ```
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=restaurant_db
   SESSION_SECRET=any_long_random_text
   PORT=3000
   ```

4. Install and start the server:

   ```bash
   cd backend
   npm install
   npm run dev
   ```

The API runs on <http://localhost:3000>. The `sessions` table is created automatically the first time the server starts.

### Admin Account

Every signup creates a **customer**. To create the admin account, sign up with the name `Jeet` and the email `jeet@test.com`.

### API Endpoints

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
| GET | `/api/order/:id` | View one order with its items (owner or admin) |
| PUT | `/api/order/:id/status` | Update the status (admin) |

**Reservations**

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/reservation` | Make a reservation (signed in) |
| GET | `/api/reservation` | View all reservations (admin) |
| GET | `/api/reservation/:id` | View one reservation (owner or admin) |
| PUT | `/api/reservation/:id` | Update a reservation (owner or admin) |
| PUT | `/api/reservation/:id/status` | Approve or cancel (admin) |

**Events**

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/event` | Book an event (signed in) |
| GET | `/api/event` | View all events (admin) |
| GET | `/api/event/:id` | View one event (owner or admin) |
| PUT | `/api/event/:id/status` | Approve or cancel (admin) |

**Users**

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/user` | View all users (admin) |
| GET | `/api/user/:id` | View a user (the user or admin) |
| PUT | `/api/user/:id` | Update a user (the user or admin) |
| DELETE | `/api/user/:id` | Delete a user (the user or admin) |

### Security and Validation

- Passwords are hashed with bcrypt, and the API never returns them.
- Sessions are stored in MySQL, and the browser only keeps a session cookie.
- Access is role-based: customers can only see and change their own data, and admin-only routes return `403` for customers.
- Orders, reservations and events are always saved for the signed-in user, never for a user id sent in the request.
- Validation covers required fields, valid order quantities, available menu items, valid future dates and times, and duplicate emails.
- Reservations are assigned one of 13 tables automatically, so the same table cannot be double booked.

## Author

Jeet Patel – Bow Valley College
