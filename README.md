# Smart Restaurant Management System

A full-stack restaurant web app where customers can browse the menu, order food, book tables and plan events, and an admin manages everything from a dashboard. Built for **SODV2201 – Web Programming** at Bow Valley College.

![Home page](docs/screenshots/HomePage-1.jpeg)

## Highlights

- **React + Express + MySQL** full-stack app with a REST API
- **Session-based authentication** with role-based access (customer and admin)
- **Server-side validation**, including order totals calculated from database prices and automatic table assignment that prevents double booking
- **Responsive Bootstrap UI** with a custom restaurant theme
- **Admin dashboard** with sales summary and menu, order, reservation and event management

## Screenshots

| Menu | Cart |
| --- | --- |
| ![Menu](docs/screenshots/Menu.jpeg) | ![Cart](docs/screenshots/Cart.jpeg) |

| Sign up | Admin dashboard |
| --- | --- |
| ![Sign up](docs/screenshots/SignUp.jpeg) | ![Admin dashboard](docs/screenshots/Admin.jpeg) |

| Chatbot |
| --- |
| ![Chatbot](docs/screenshots/HomePage-2.jpeg) |

## Features

**Customer**

- Sign up, sign in and log out, with protected pages
- Browse the menu with search, category chips, and dietary and price filters
- Add items to a cart with a live item count, change quantities, and choose pickup or delivery
- Place orders and track their status in My Orders
- Book, edit and cancel table reservations
- Book birthday parties and corporate events
- Ask the simulated AI chatbot about specials, vegetarian meals and more

**Admin**

- Dashboard summary: orders, revenue, pending reservations and pending events
- Add, edit, remove and enable or disable menu items, including dietary information
- View all orders and update their status (Preparing, Ready, Delivered)
- Approve or cancel reservations and events

## Tech Stack

| Area | Technologies |
| --- | --- |
| Frontend | React, Vite, React Router, Context API, Bootstrap 5, custom CSS |
| Backend | Node.js, Express, MySQL (`mysql2`) |
| Authentication | `express-session` with `express-mysql-session`, `bcrypt` |
| Security | `helmet`, `express-rate-limit`, `cors` |
| Configuration | `dotenv` |

## Project Structure

```
Smart-Restaurant-Management-System/
├── frontend/   React app (Vite)
│   ├── public/images/   food and hero photos
│   └── src/             pages, components, context and styles
├── backend/    Express REST API
│   ├── config/          database connection and session store
│   ├── routes/          menu, order, reservation, event and user routes
│   └── schema.sql       database tables and starting menu
└── docs/screenshots/    images used in this README
```

## Getting Started

### Requirements

- Node.js 18 or newer
- MySQL 8 and MySQL Workbench (or any MySQL client)

### 1. Database

1. Make sure MySQL is running.
2. Run `backend/schema.sql`. It creates the `restaurant_db` database, the tables and the starting menu.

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
CLIENT_URL=http://localhost:5173
NODE_ENV=development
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

The app runs on <http://localhost:5173>. To use a different API address, copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL`.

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

- Passwords are hashed with bcrypt, must be at least 8 characters, and are never returned by the API.
- Sessions are stored in MySQL, and the browser only keeps an HTTP-only session cookie.
- Access is role-based: customers can only see and change their own data, and admin-only routes return `403` for customers.
- Every signup is a customer, so nobody can make themselves an admin.
- Sign-in is rate limited to 10 attempts per 15 minutes, and `helmet` adds secure HTTP headers.
- Order totals are calculated on the server from database prices, so a modified request cannot change what an order costs.
- Orders, reservations and events are always saved for the signed-in user, never for a user id sent in the request.
- Validation covers required fields, valid order quantities, available menu items, valid future dates and times, and duplicate emails.
- Reservations are assigned one of 13 tables automatically, so the same table cannot be double booked.
- All database queries use parameters to prevent SQL injection.

## What I Learned

- Building a REST API with Express and MySQL, and connecting it to a React frontend
- Session-based authentication, role-based access control and secure cookie settings
- Sharing state across pages with the Context API
- Designing a responsive interface with Bootstrap and custom CSS

## Author

**Jeet Patel** – Software Development student, Bow Valley College
[Portfolio](https://pateljeet.com) · [GitHub](https://github.com/Jeetpatel13)
