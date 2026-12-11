# NOVA STORE — Full-Stack E-Commerce Web Application

A clean, responsive e-commerce prototype built with **React (Vite + Tailwind CSS)**, **Node.js + Express**, and **PostgreSQL**. Customers can browse and search products, filter by category, sort by price, manage a persistent shopping cart, place Cash on Delivery orders, and track fulfillment progress. Administrators get a separate console to monitor live store metrics, manage product inventory, and update order statuses.

---

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router, Lucide React, React Hot Toast
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), password hashing (`bcryptjs`)
- **Database:** PostgreSQL (`pg` connection pool, parameterized SQL queries, transactional stock locking)

---

## Project Structure

```text
e-commerce site/
├── backend/
│   ├── config/
│   │   ├── db.js               # PostgreSQL pool & schema initializer
│   │   └── schema.sql          # Relational schema, constraints, triggers
│   ├── controllers/            # Request handlers (auth, products, orders, admin)
│   ├── middleware/             # JWT authentication, admin role guard, error handler
│   ├── models/                 # Parameterized PostgreSQL data access & transactions
│   ├── routes/                 # Express API routes
│   ├── seed/
│   │   └── seed.js             # Idempotent seed script (admin, customer, 14 products, sample orders)
│   ├── tests/                  # Automated backend unit tests
│   ├── utils/                  # Token helpers and input validators
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/images/          # Product photos and SVG fallback
│   ├── src/
│   │   ├── components/         # Navbar, Footer, ProductCard, StatusBadge, ProtectedRoute
│   │   ├── context/            # AuthContext (JWT session) & CartContext (localStorage)
│   │   ├── hooks/              # Document title helper
│   │   ├── layouts/            # StoreLayout & AdminLayout
│   │   ├── pages/              # Storefront & Admin pages
│   │   ├── services/           # Fetch API client & resource services
│   │   ├── utils/              # Currency, date, and order-status helpers
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## Local Setup Instructions

### 1. Prerequisites

- **Node.js** v18+ and **npm**
- **PostgreSQL** 14+ running locally

### 2. Create the PostgreSQL Database

Create a database named `nova_store` (using `psql` or pgAdmin):

```sql
CREATE DATABASE nova_store;
```

### 3. Configure Backend Environment

Copy `backend/.env.example` to `backend/.env` and update your PostgreSQL credentials and JWT secret:

```bash
cd backend
cp .env.example .env
```

Example `backend/.env`:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/nova_store
JWT_SECRET=change_this_to_a_long_random_secret
JWT_EXPIRES_IN=7d
```

### 4. Install Dependencies & Seed the Database

Install backend dependencies and run the seed script (creates tables, indexes, triggers, 14 sample products, demo customer, admin account, and sample orders):

```bash
cd backend
npm install
npm run seed
```

Install frontend dependencies:

```bash
cd ../frontend
npm install
```

### 5. Run the Application

Start the backend API (`http://localhost:5000`) and frontend dev server (`http://localhost:5173`) in separate terminals:

```bash
# Terminal 1 — Backend
cd backend
npm run dev
```

```bash
# Terminal 2 — Frontend
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Development Seed Credentials

For local testing and evaluation only (seeded by `npm run seed`):

- **Admin Account**
  - Email: `admin@novastore.com`
  - Password: `Admin@1234`
- **Customer Account**
  - Email: `alex@example.com`
  - Password: `Customer@1234`

---

## API Endpoints Summary

### Authentication
- `POST /api/auth/register` — Register a customer account (`role` is always `'user'`)
- `POST /api/auth/login` — Authenticate and receive a JWT
- `GET /api/auth/me` — Return the authenticated user profile

### Products
- `GET /api/products` — List products (`search`, `category`, `sort`, `featured`, `limit`)
- `GET /api/products/categories` — List categories with product counts
- `GET /api/products/:id` — Get single product details and related products
- `POST /api/products` — Create product *(Admin only)*
- `PUT /api/products/:id` — Update product *(Admin only)*
- `DELETE /api/products/:id` — Delete product *(Admin only)*

### Orders
- `POST /api/orders` — Create Cash on Delivery order *(Authenticated; validates stock and calculates totals server-side inside a PostgreSQL transaction)*
- `GET /api/orders/my-orders` — List authenticated user's orders
- `GET /api/orders/:id` — Fetch order by numeric ID or order number *(Owner or Admin)*
- `GET /api/orders` — List all orders with optional `?status=` filter *(Admin only)*
- `PATCH /api/orders/:id/status` — Update order status and log history *(Admin only)*

### Admin
- `GET /api/admin/dashboard` — Live counts (products, orders, pending orders, users) and recent orders *(Admin only)*
