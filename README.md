# ClearLedger — Personal Expense Tracker

A clean, mobile-first (iPhone-optimized) Personal Expense, Income, Budget, and Analytics Tracker built with **Next.js (App Router)**, **Express.js**, **TypeScript**, and **MongoDB Atlas**.

---

## Features

- **Dashboard Overview**: Live totals for Total Income, Total Expenses, Remaining Balance, Total Savings, Monthly Spending, Daily Spending, Highest Spending Category, Monthly Trend Chart, and Income vs Expense Comparison.
- **Fast Expense Tracking**: Full CRUD with search, date/month filters, category & payment method filters (`Cash`, `UPI`, `Debit Card`, `Credit Card`, `Bank Transfer`), sorting, detail inspection, and confirmation dialogs before deleting.
- **15 Default Categories + Custom Categories**: Starts with PG / Rent, Food, Groceries, Transportation, Metro, Bus, Auto, Mobile Recharge, Shopping, Laundry, Medical, Entertainment, Subscriptions, Personal Expenses, and Miscellaneous. Safely archive or reassign transactions before deleting categories.
- **Income Tracking**: Track Monthly Salary, Additional Income, Freelance Income, and Other Income with monthly filtering and totals.
- **Monthly Financial Summary & Budgeting**: Switch months, track budget utilization %, receive 80% warning and 100% exceeded alerts, and view non-negative daily safe spending limits.
- **Reports & CSV Export**: Daily, Weekly, Monthly, Category-wise, Payment-method, and Income vs Expense charts via Recharts with date-range filtering and CSV export from live database records.
- **Secure Authentication**: Email/password registration and login with `bcrypt` hashing, JWT access & refresh tokens stored in HTTP-only cookies, Helmet headers, rate limiting, Zod validation, and strict per-user data isolation.
- **Timezone Discipline**: Timestamps stored in UTC; financial calendar dates and calculations use `Asia/Kolkata` (IST) with `₹` as the default currency.

---

## Technology Stack

**Frontend (`frontend/`)**
- Next.js (App Router) + React + TypeScript
- Tailwind CSS + shadcn/ui + Lucide React
- TanStack Query + React Hook Form + Zod
- Recharts + Sonner

**Backend (`backend/`)**
- Node.js + Express.js + TypeScript
- MongoDB Atlas + Mongoose
- JWT + bcrypt + HTTP-only cookies
- Zod + Helmet + Express Rate Limit

---

## Folder Structure

```text
.
├── backend/
│   ├── src/
│   │   ├── config/        # Environment & MongoDB connection
│   │   ├── controllers/   # Express route handlers
│   │   ├── middleware/    # Auth, Zod validation, CSRF, error handling
│   │   ├── models/        # User, Transaction, Category, Budget, UserSettings
│   │   ├── routes/        # /api/v1 route definitions
│   │   ├── services/      # Business logic & MongoDB aggregations
│   │   ├── utils/         # IST timezone helpers, JWT, default categories
│   │   ├── validators/    # Zod input schemas
│   │   ├── app.ts
│   │   └── server.ts
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── public/
    ├── src/
    │   ├── app/           # login, register, dashboard, expenses, income, reports, settings
    │   ├── components/    # dashboard, expenses, income, charts, layout, ui
    │   ├── hooks/
    │   ├── lib/
    │   ├── services/
    │   ├── types/
    │   └── utils/
    ├── .env.example
    └── package.json
```

---

## Prerequisites

- **Node.js** v20+ and **npm** v10+
- A **MongoDB Atlas** cluster and connection string

---

## 1. MongoDB Atlas Setup

1. Log in to [MongoDB Atlas](https://cloud.mongodb.com/).
2. Create a free M0 cluster (or open your existing cluster).
3. Under **Database Access**, create a database user with a username and password.
4. Under **Network Access**, allow your IP address (or `0.0.0.0/0` during development).
5. Click **Connect -> Drivers** and copy your connection string. It looks like:
   ```text
   mongodb+srv://<username>:<password>@<cluster-url>/clearledger?retryWrites=true&w=majority
   ```
6. Paste that connection string into `backend/.env` as `MONGODB_URI=...`.

---

## 2. Environment Variables

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/clearledger?retryWrites=true&w=majority
JWT_ACCESS_SECRET=replace_with_a_long_random_64_char_secret
JWT_REFRESH_SECRET=replace_with_another_long_random_64_char_secret
CLIENT_URL=http://localhost:3000
```

You can generate secure secrets in your terminal using:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### Frontend (`frontend/.env.local`)
Copy `frontend/.env.example` to `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
```

> **Never commit `.env` or `.env.local` files to Git.**

---

## 3. Installation & Running Locally

### Backend
```bash
cd backend
npm install
npm run dev
```
The API server starts on `http://localhost:5000/api/v1`.

### Frontend (open a second terminal)
```bash
cd frontend
npm install
npm run dev
```
The web app starts on `http://localhost:3000`.

### Production Build
```bash
# Backend
cd backend && npm run build && npm start

# Frontend
cd frontend && npm run build && npm start
```

---

## 4. API Reference (`/api/v1`)

### Authentication
- `POST /api/v1/auth/register`
  ```json
  {
    "name": "Aniranjan Kumar",
    "email": "user@example.com",
    "password": "StrongPassword123"
  }
  ```
- `POST /api/v1/auth/login`
  ```json
  {
    "email": "user@example.com",
    "password": "StrongPassword123"
  }
  ```
- `POST /api/v1/auth/logout`
- `POST /api/v1/auth/refresh`
- `GET /api/v1/auth/me`

### Transactions (Expenses)
- `POST /api/v1/transactions`
  ```json
  {
    "amount": 240,
    "categoryId": "6745abc1234567890abcdef1",
    "description": "Lunch",
    "date": "2026-11-26",
    "time": "13:15",
    "paymentMethod": "UPI",
    "notes": "South Indian meal"
  }
  ```
- `GET /api/v1/transactions?month=2026-11&paymentMethod=UPI&sortBy=date&sortOrder=desc`
- `GET /api/v1/transactions/:id`
- `PATCH /api/v1/transactions/:id`
- `DELETE /api/v1/transactions/:id`

### Income
- `POST /api/v1/income`
  ```json
  {
    "amount": 65000,
    "incomeType": "Monthly Salary",
    "description": "November Salary",
    "date": "2026-11-01",
    "time": "10:00",
    "notes": "Direct bank credit"
  }
  ```
- `GET /api/v1/income?month=2026-11`
- `GET /api/v1/income/:id`
- `PATCH /api/v1/income/:id`
- `DELETE /api/v1/income/:id`

### Categories
- `GET /api/v1/categories`
- `POST /api/v1/categories` — `{ "name": "Gym", "icon": "Dumbbell", "color": "#2563EB" }`
- `PATCH /api/v1/categories/:id`
- `DELETE /api/v1/categories/:id` (supports `?mode=archive` or `?mode=reassign&targetCategoryId=...`)

### Budgets
- `POST /api/v1/budgets` — `{ "month": "2026-11", "monthlyLimit": 25000 }`
- `GET /api/v1/budgets`
- `GET /api/v1/budgets/overview?month=2026-11`
- `PATCH /api/v1/budgets/:id` — `{ "monthlyLimit": 30000 }`
- `DELETE /api/v1/budgets/:id`

### Dashboard & Reports & Settings
- `GET /api/v1/dashboard/summary?month=2026-11`
- `GET /api/v1/dashboard/recent-transactions?limit=8`
- `GET /api/v1/dashboard/spending-chart?month=2026-11`
- `GET /api/v1/dashboard/insights?month=2026-11`
- `GET /api/v1/reports/daily?startDate=2026-11-01&endDate=2026-11-30`
- `GET /api/v1/reports/weekly?startDate=2026-11-01&endDate=2026-11-30`
- `GET /api/v1/reports/monthly?month=2026-11`
- `GET /api/v1/reports/category-wise?startDate=2026-11-01&endDate=2026-11-30`
- `GET /api/v1/reports/comparison?startDate=2026-11-01&endDate=2026-11-30`
- `GET /api/v1/settings`
- `PATCH /api/v1/settings`

---

## 5. Deployment

1. **Backend**: Deploy `backend/` to Render, Railway, or Fly.io with `npm run build` and `npm start`. Set `NODE_ENV=production`, `MONGODB_URI`, strong `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET`, and `CLIENT_URL` pointing to your deployed frontend URL.
2. **Frontend**: Deploy `frontend/` to Vercel or Cloud Run with `NEXT_PUBLIC_API_URL` (or `BACKEND_INTERNAL_URL` for Next.js proxy rewrites) pointing to your deployed backend URL.
