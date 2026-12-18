# SpendWise — Personal Finance & Expense Tracker

SpendWise is a full-stack personal expense tracking web application built with **React, TypeScript, Tailwind CSS, Recharts, Node.js, Express, Zod, and SQLite**. It provides real-time INR spending metrics, interactive period analytics, search and multi-criteria filtering, monthly budget tracking with exceeded-budget alerts, and RFC 4180 CSV export backed by a persistent SQLite database.

---

## Feature List

- **Overview Dashboard**: Live KPI cards (*Total Spent*, *This Month*, *Total Transactions*, *Average Expense*), interactive spending trend chart (`7d`, `30d`, `6m`, `1y`), category breakdown donut chart, recent transactions with quick edit/delete, and empty/loading/error states.
- **Expense CRUD**: Add, view, edit, and delete expenses with inline client-side validation and strict server-side Zod validation.
- **Fixed Categories**: `Food`, `Travel`, `Bills`, `Shopping`, `Other` with consistent color coding and icons.
- **Search, Filter & Sort**: Case-insensitive partial title search, category filter, inclusive start/end date filters (`startDate <= endDate`), and sorting by date or amount (`asc`/`desc`).
- **Analytics Page**: Reporting window selector (*Current Month*, *Previous Month*, *Last 30 Days*, *Last 90 Days*, *Year to Date*, *All Time*, *Custom Range*) with period-specific totals, trend series, category share, highest-spend category, and top 5 largest expenses.
- **Monthly Budget Tracking (Bonus)**: Persisted monthly budget limit in SQLite with progress indicator, remaining amount, and accessible exceeded-budget alerts.
- **CSV Export (Bonus)**: Exports the currently filtered transaction list (or full ledger from Settings) with proper escaping for commas, double quotes, and newlines (`expenses-YYYY-MM-DD.csv`).
- **Light & Dark Theme**: Default light SaaS finance theme with an accessible dark mode toggle persisted in `localStorage`.
- **Optional Sample Demo Data**: Clean initial database with an explicit one-click **Load Demo Data** option (`POST /api/demo/seed`) for quick evaluation.

---

## Screenshots

> Add screenshots of the Overview dashboard, Transactions table, Analytics view, Budgets view, and mobile layout here before final submission.

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS v4 |
| Charts & Icons | Recharts, Lucide React |
| Backend | Node.js (v24+), Express, TypeScript |
| Validation | Zod |
| Database | SQLite via Node.js built-in `node:sqlite` (`DatabaseSync`) |
| Testing | Vitest, Supertest, React Testing Library, jsdom |

> **SQLite Library Note**: Node.js `v24.19.0` is used in this environment without Visual Studio C++ Build Tools, so `better-sqlite3` could not compile native binaries on Windows. SpendWise uses Node's built-in synchronous `node:sqlite` (`DatabaseSync`) driver with WAL mode and parameterized SQL queries, providing identical synchronous SQLite persistence with zero native compilation issues.

---

## Prerequisites

- **Node.js**: v22.5+ or v24+ (built with `v24.19.0` for `node:sqlite` support)
- **npm**: v10+ (tested with `11.17.0`)

---

## Installation

1. Install backend dependencies:
   ```bash
   cd server
   npm install
   ```

2. Install frontend dependencies:
   ```bash
   cd ../client
   npm install
   ```

---

## Environment Variables

Copy `.env.example` to `server/.env` if you want to override the defaults:

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `4000` | Express API port |
| `NODE_ENV` | `development` | Runtime environment |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed CORS origin(s), comma-separated |
| `DATABASE_PATH` | `./data/spendwise.db` | Path to the SQLite database file |
| `VITE_API_BASE_URL` | `/api` | Frontend API base path (Vite proxies `/api` to `http://localhost:4000` in dev) |

---

## Running the Application

Open two terminals from the project root (`expense-tracker/`):

**Terminal 1 — Backend API (`http://localhost:4000`):**
```bash
cd server
npm run dev
```

**Terminal 2 — Frontend App (`http://localhost:5173`):**
```bash
cd client
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Database Location & Initialization

- **Location**: `server/data/spendwise.db` (created automatically on first server startup; excluded from Git via `.gitignore`).
- **Schema (`server/src/db/schema.ts`)**:
  - `expenses`: `id` (PK), `title` (non-empty text), `amount` (`REAL > 0`), `category` (`Food | Travel | Bills | Shopping | Other`), `date` (`YYYY-MM-DD`), `created_at`.
  - `settings`: `key` (PK), `value` (text), `updated_at` — persists `monthly_budget`.

---

## API Endpoints

### `GET /api/health`
Health and SQLite connectivity check.
- **200 OK**:
  ```json
  { "status": "ok", "database": "connected", "timestamp": "2026-12-18T13:55:00.000Z" }
  ```

### `GET /api/expenses`
List expenses with optional filtering and sorting.
- **Query Parameters**:
  - `search`: Case-insensitive partial title match
  - `category`: `Food` | `Travel` | `Bills` | `Shopping` | `Other`
  - `startDate`: `YYYY-MM-DD` (inclusive)
  - `endDate`: `YYYY-MM-DD` (inclusive; must be `>= startDate`)
  - `sortBy`: `date` | `amount` | `title` | `created_at` (default `date`)
  - `sortOrder`: `asc` | `desc` (default `desc`)
- **200 OK**: `{ "expenses": [...], "total": 5 }`
- **400 Bad Request**: Invalid query parameter or `startDate > endDate`

### `GET /api/expenses/:id`
Retrieve a single expense by numeric ID.
- **200 OK**: `{ "expense": { ... } }`
- **400 Bad Request**: Non-integer ID
- **404 Not Found**: Missing expense ID

### `POST /api/expenses`
Create a new expense.
- **Request Body**:
  ```json
  {
    "title": "Team Lunch",
    "amount": 1250.5,
    "category": "Food",
    "date": "2026-12-18"
  }
  ```
- **201 Created**: `{ "expense": { "id": 1, ... } }`
- **400 Bad Request**: Validation error with `fieldErrors`

### `PUT /api/expenses/:id`
Update an existing expense.
- **200 OK**: `{ "expense": { ... } }`
- **400 Bad Request**: Validation error
- **404 Not Found**: Expense ID does not exist

### `DELETE /api/expenses/:id`
Delete an expense by ID.
- **200 OK**: `{ "message": "Expense deleted successfully", "id": 1 }`
- **404 Not Found**: Expense ID does not exist

### `GET /api/summary`
Returns overall totals, current calendar month totals, selected-period analytics, category breakdown, trend series, recent transactions, and largest transactions.
- **Query Parameters**: `period` (`7d`, `30d`, `90d`, `6m`, `1y`, `current_month`, `prev_month`, `ytd`, `all`, `custom`), `startDate`, `endDate` (when `period=custom`).
- **200 OK**: Structured summary payload.

### `GET /api/budget` & `PUT /api/budget`
Read or update the monthly budget limit in INR (`{ "monthlyBudget": 25000 }` or `{ "monthlyBudget": null }` to clear).

### `POST /api/demo/seed` & `DELETE /api/demo/clear`
Optional endpoints to load 14 sample demo expenses or reset the database.

---

## Validation Rules

- `title`: Required, trimmed, 1–120 characters.
- `amount`: Required, finite number strictly greater than `0`, rounded to 2 decimal places.
- `category`: Must be one of `Food`, `Travel`, `Bills`, `Shopping`, `Other`.
- `date`: Required valid calendar date in `YYYY-MM-DD` format (e.g., `2026-02-30` is rejected).
- `monthlyBudget`: Positive finite number `> 0` or `null`.

---

## Test, Lint, and Build Commands

```bash
# Backend
cd server
npm test
npm run lint
npm run build

# Frontend
cd client
npm test
npm run lint
npm run build
```

---

## Deployment Status & Steps

This project has been built and verified locally; it is **not** hosted on a remote cloud platform yet.

To deploy to production (e.g., Render, Railway, or a VPS):
1. Build the frontend (`cd client && npm run build` -> `client/dist`) and backend (`cd server && npm run build` -> `server/dist`).
2. Configure production environment variables (`PORT`, `CLIENT_ORIGIN`, `DATABASE_PATH` pointing to a persistent volume disk so SQLite survives container restarts).
3. Serve `client/dist` via Vercel/Netlify/Nginx (proxying `/api` to the Express service) or configure Express static serving, and run `node dist/server.js` with Node.js v22.5+ / v24+.
