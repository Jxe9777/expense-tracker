# SpendWise — Project Explanation

This guide explains how the SpendWise codebase works from end to end, written for anyone reviewing or learning from the project.

---

## 1. What the Project Does

SpendWise is a full-stack personal expense manager. Users record daily expenses in Indian Rupees (`₹`), categorize them under five fixed categories (`Food`, `Travel`, `Bills`, `Shopping`, `Other`), monitor overall and current-month spending, inspect trends and category shares through charts, search and filter transactions, export CSV reports, and track a monthly budget target.

---

## 2. User Workflows

1. **Dashboard Inspection (`Overview`)**: On opening the app, the frontend fetches `/api/summary` and `/api/budget`. The user sees four real-time KPI cards, a spending trend area chart with switchable time windows, a category donut chart, and their latest 6 transactions.
2. **Recording or Editing an Expense**: Clicking **Add Expense** (or an expense's **Edit** icon) opens `ExpenseFormModal`. Both client validation and server Zod schemas enforce valid title, positive amount, valid category, and valid calendar date. On save, all views refresh immediately.
3. **Deleting an Expense**: Clicking **Delete** opens `ConfirmDialog`, displaying the expense title and amount to prevent accidental deletion.
4. **Filtering & Exporting (`Transactions`)**: Users combine partial title search, category filtering, start/end date bounds, and sorting. Clicking **Export CSV** downloads the currently visible filtered list.
5. **Period Analytics (`Analytics`)**: Users switch between presets (*Current Month*, *Previous Month*, *Last 30/90 Days*, *Year to Date*, *All Time*) or a custom date range to view period totals, trend series, category share, and top 5 largest expenses.
6. **Budget Monitoring (`Budgets`)**: Users save a monthly limit in SQLite. If current-month spending exceeds that limit, accessible alerts appear on the Budgets page, Overview banner, and Sidebar.

---

## 3. Architecture Diagram

```
+-------------------------------------------------------------+
|                   React + Vite Frontend                     |
|  App.tsx -> Pages (Overview, Transactions, Analytics, ...)  |
|  Components (Charts, FilterBar, ExpenseTable, Modal, ...)   |
|  Central API Client: client/src/lib/api.ts                  |
+------------------------------+------------------------------+
                               | HTTP JSON (/api/*)
                               v
+-------------------------------------------------------------+
|                  Express + TypeScript API                   |
|  Routes -> Controllers -> Zod Validators -> Services        |
|  Central Error Handler: server/src/middleware/errorHandler  |
+------------------------------+------------------------------+
                               | Parameterized SQL
                               v
+-------------------------------------------------------------+
|                SQLite (server/data/spendwise.db)            |
|  Tables: expenses, settings (via Node built-in node:sqlite) |
+-------------------------------------------------------------+
```

---

## 4. Folder & Key File Responsibilities

- `client/src/App.tsx`: Top-level state coordinator managing active page navigation, expense filters, modal dialogs, toast feedback, and `refreshToken` synchronization across pages.
- `client/src/lib/api.ts`: Single centralized `fetch` client (`apiClient`) with typed `ApiClientError` parsing server `fieldErrors`.
- `client/src/lib/formatters.ts`: INR currency formatting (`Intl.NumberFormat("en-IN")`) and timezone-safe `YYYY-MM-DD` local calendar date parsing.
- `client/src/lib/csv.ts`: RFC 4180 CSV builder and browser download trigger.
- `client/src/components/charts/`: Recharts visualizations (`SpendingTrendChart.tsx` and `CategoryDonutChart.tsx`).
- `server/src/app.ts` & `server/src/server.ts`: Express app factory (separated from `.listen()` so Supertest can test routes cleanly) and HTTP server lifecycle with graceful DB shutdown.
- `server/src/db/database.ts` & `schema.ts`: Initializes SQLite (`WAL` mode, foreign keys, `expenses` & `settings` tables, and indexes).
- `server/src/validators/`: Zod schemas validating request bodies, route IDs, and query filters.
- `server/src/services/`: Business logic and parameterized SQL queries (`expenses.service.ts`, `summary.service.ts`, `budget.service.ts`).

---

## 5. Expense Data Model

Every expense record in SQLite (`expenses` table) contains:
- `id`: Auto-incrementing integer primary key.
- `title`: Non-empty string (1–120 characters).
- `amount`: Positive real number (`> 0`).
- `category`: Constrained to `'Food' | 'Travel' | 'Bills' | 'Shopping' | 'Other'`.
- `date`: Calendar date stored as `'YYYY-MM-DD'` text (never shifted by UTC timezones).
- `created_at`: Creation timestamp defaulted by SQLite `datetime('now')`.

---

## 6. How an "Add Expense" Request Flows

1. User submits `ExpenseFormModal` in React.
2. Client validates fields (`title`, positive `amount`, `category`, `YYYY-MM-DD` `date`).
3. `apiClient.createExpense(payload)` sends `POST /api/expenses` with JSON body.
4. `createExpenseController` passes `req.body` through `expenseBodySchema.parse(...)` (Zod).
5. `createExpense()` in `expenses.service.ts` runs a parameterized `INSERT INTO expenses ...` statement and returns the newly saved row.
6. Express responds with `201 Created` and `{ expense }`.
7. `App.tsx` closes the modal, shows a success toast, and increments `refreshToken`, triggering fresh `/api/summary`, `/api/budget`, and `/api/expenses` reads so every KPI card, chart, and table reflects the persisted expense.

---

## 7. Search, Filter, Dashboard Calculations & Charts

- **Search & Filter (`expenses.service.ts`)**: Dynamically builds a `WHERE` clause using parameterized `?` placeholders:
  - `lower(title) LIKE ?` for case-insensitive partial title matching.
  - `category = ?` for exact category matching.
  - `date >= ?` and `date <= ?` for inclusive boundary date filtering.
  - `ORDER BY` uses a strict allowlist map (`SORT_COLUMN_MAP`) so user-supplied sort values can never inject SQL.
- **Dashboard Calculations (`summary.service.ts`)**:
  - `overall`: Sums all expenses with no date filter.
  - `currentMonth`: Computes `startDate` (`YYYY-MM-01`) and `endDate` (`YYYY-MM-<lastDay>`) from the current runtime year and month so the same month in previous years is strictly excluded.
  - `categoryBreakdown`: Groups by category with `SUM(amount)` and `COUNT(*)`, maps all 5 fixed categories (defaulting missing ones to `0`), and calculates percentage shares.
  - `trendSeries`: Groups spending by day (`7d`, `30d`, `90d`, `current_month`, `prev_month`) or month (`6m`, `1y`, `ytd`, `all`), filling continuous calendar buckets when expenses exist and returning `[]` when a period has zero transactions so charts show clean empty states.

---

## 8. Validation, Error Handling & Persistence

- **Validation**: Invalid inputs (empty title, `amount <= 0`, bad category, impossible dates like `2026-02-30`, or `startDate > endDate`) are caught by Zod and converted by `errorHandler.ts` into `400 Bad Request` JSON with `fieldErrors`.
- **Missing Resources**: Missing expense IDs throw `AppError(404, ...)` returning `404 Not Found`.
- **Persistence**: Data writes directly to `server/data/spendwise.db` with `PRAGMA journal_mode = WAL`, persisting across server restarts.

---

## 9. Technical Decisions & Trade-offs

- **`node:sqlite` vs `better-sqlite3`**: Node v24 ships with built-in synchronous `node:sqlite` (`DatabaseSync`), avoiding native C++ compilation failures on Windows machines without Visual Studio Build Tools. If moving to Node 18/20, `database.ts` is isolated as a single file that can swap to `better-sqlite3`.
- **Server-side Summary Calculations**: All totals, percentages, and chart series are computed in `summary.service.ts` rather than duplicated across React components, ensuring Overview and Analytics stay consistent.
- **Date-Only Strings (`YYYY-MM-DD`)**: Avoiding ISO UTC timestamps for expense dates eliminates off-by-one-day timezone bugs across browsers and servers.

---

## 10. Limitations & Future Improvements

- **Authentication**: Single-user workspace by design; multi-user auth (`bcrypt`/JWT + user ownership foreign keys) is the natural next step for cloud hosting.
- **Recurring Expenses & Category Budgets**: Currently supports one global monthly budget; per-category limits and scheduled recurring bills can build on the existing `settings` and `expenses` schema.

---

## 11. Glossary

- **React**: Component-based UI library that updates the DOM declaratively when state changes.
- **TypeScript**: JavaScript with static type checking to catch bugs at compile time.
- **Express**: Minimalist Node.js HTTP web framework for routing REST APIs and middleware.
- **REST**: Architectural style mapping HTTP verbs (`GET`, `POST`, `PUT`, `DELETE`) to resource endpoints.
- **CRUD**: Create, Read, Update, and Delete — the four core persistence operations.
- **SQLite**: Lightweight, serverless relational database stored in a single local `.db` file.
- **Validation (Zod)**: Runtime schema checking ensuring untrusted inputs match expected types and constraints.
- **HTTP Status Codes**: Standard server response codes (`200` OK, `201` Created, `400` Bad Request, `404` Not Found, `500` Server Error).
- **Recharts**: React charting library built on SVG components for responsive area and donut charts.
