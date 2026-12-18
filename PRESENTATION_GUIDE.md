# SpendWise — Candidate Presentation & Q&A Guide (5–7 Minutes)

---

## 1. Project Overview (0:00 – 1:00)

- **Hook**: "SpendWise is a full-stack personal expense tracker built to turn daily INR spending entries into clear, real-time financial insights."
- **Problem Solved**: Manual spreadsheets make it hard to track day-to-day category spending, monitor monthly limits, and filter past transactions quickly.
- **Core Capabilities**:
  - Full CRUD for expenses (`title`, `amount`, `category`, `date`) persisted in SQLite.
  - Real-time KPI summaries (*Total Spent*, *This Month*, *Total Transactions*, *Average Expense*).
  - Data-driven spending trend and category breakdown charts.
  - Combined search, category, date range, and sorting filters.
  - Monthly budget alerts and RFC 4180 CSV export.

---

## 2. Technology Stack & Architecture (1:00 – 2:15)

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS v4, Recharts, Lucide Icons.
- **Backend**: Node.js (v24.19.0), Express, TypeScript, Zod validation.
- **Database**: SQLite via Node.js built-in `node:sqlite` (`DatabaseSync`), persisted to `server/data/spendwise.db` in WAL mode.
- **Architecture Pattern**:
  - Clean separation between `client/` and `server/`.
  - Backend follows **Routes -> Controllers -> Zod Validators -> Services -> SQLite**.
  - Centralized API client on the frontend (`client/src/lib/api.ts`) and centralized `errorHandler` middleware on the backend so validation errors (`400`), missing IDs (`404`), and server errors (`500`) return consistent JSON.
  - All summary metrics and chart series are calculated on the server in `summary.service.ts` rather than duplicated in React components.

---

## 3. Live Feature Demonstration Walkthrough (2:15 – 4:30)

1. **Overview Dashboard**:
   - Show the 4 KPI cards and point out that *This Month* reflects the actual current calendar month and year.
   - Switch the **Spending Trend** selector (`Last 7 days`, `Last 30 days`, `Last 6 months`, `Last 1 year`) to show real-time chart updates.
   - Hover over the **Category Breakdown** donut chart to show INR totals and percentage shares.
2. **Add, Edit & Delete Flow**:
   - Click **Add Expense**, demonstrate inline validation (empty title or `0` amount), then submit a real expense and show KPI cards, charts, and Recent Transactions updating immediately.
   - Edit the expense to show prefilled form fields and persistence.
   - Click **Delete** to show the confirmation dialog displaying the expense title and INR amount before removing it.
3. **Transactions, Filters & CSV Export**:
   - Navigate to **Transactions** (`#transactions`).
   - Combine partial case-insensitive title search + category dropdown + inclusive start/end date filters + amount sorting.
   - Click **Export Filtered CSV** to download a properly escaped `expenses-YYYY-MM-DD.csv` file.
4. **Analytics & Monthly Budget**:
   - Open **Analytics** and switch reporting windows (*Current Month*, *All Time*, *Custom Range*) to highlight period-specific totals and top 5 largest expenses.
   - Open **Budgets**, set a monthly limit below current-month spending, and show the accessible exceeded-budget warning on Budgets, Overview, and the Sidebar.

---

## 4. Real Engineering Challenge & Solution (4:30 – 5:30)

- **Challenge Encountered**: During backend setup on Windows running Node.js `v24.19.0`, `better-sqlite3@11.10.0` had no prebuilt binary for Node 24 (`ABI` mismatch) and failed `node-gyp` C++ compilation because Visual Studio C++ Build Tools were not installed in the environment.
- **Solution**: Isolated database initialization inside `server/src/db/database.ts` and adopted Node.js v24's built-in synchronous `node:sqlite` (`DatabaseSync`) driver with WAL mode and parameterized SQL statements. Because the service layer depended on standard `prepare().get/all/run` semantics, the migration required changing only the database adapter and adding a lightweight TypeScript declaration (`node-sqlite.d.ts`)—with zero changes to Express routes or business logic.
- **Secondary Detail Worth Mentioning**: Treated expense dates strictly as `YYYY-MM-DD` calendar strings (validated by calendar day/month rules so `2026-02-30` is rejected) rather than UTC timestamps, preventing off-by-one-day timezone shifts.

---

## 5. Future Improvements (5:30 – 6:00)

- Multi-user authentication (`bcrypt` password hashing + JWT/session cookies + `user_id` ownership checks on every expense query).
- Per-category monthly budgets and recurring expense rules.
- Receipt attachment uploads and automated CI pipeline.

---

## 6. Likely Interviewer Questions & Answers

**Q1: Why did you calculate dashboard summaries and chart series on the backend instead of in React?**
> Centralizing aggregations in `summary.service.ts` guarantees a single source of truth across Overview, Analytics, and Budgets, keeps frontend components lean, and ensures SQLite handles filtering and grouping rather than shipping large datasets to the browser.

**Q2: How do you prevent SQL injection when supporting dynamic search, filters, and sorting?**
> All filter values (`search`, `category`, `startDate`, `endDate`) are bound via parameterized `?` placeholders in SQLite prepared statements. For `ORDER BY`, which cannot use parameter placeholders, user input is validated by Zod and mapped through a strict server-side allowlist (`SORT_COLUMN_MAP`).

**Q3: How do you ensure "This Month" doesn't accidentally include expenses from December of last year?**
> `getCurrentMonthBounds()` computes exact inclusive bounds (`YYYY-MM-01` to `YYYY-MM-<lastDay>`) using the runtime `Date` year and month, and queries `WHERE date >= ? AND date <= ?`. Our Vitest suite (`summary.api.test.ts`) explicitly tests an expense from the same month in the previous year to verify it is excluded.

**Q4: How do you handle timezone shifts with dates?**
> Expense dates are stored as `YYYY-MM-DD` strings and parsed on both client and server using explicit `new Date(year, month - 1, day)` local calendar construction instead of `new Date("YYYY-MM-DD")` (which JavaScript parses as UTC midnight and shifts backward in negative UTC offsets).

**Q5: How does CSV export handle expense titles containing commas or quotes?**
> `escapeCsvField` in `client/src/lib/csv.ts` checks for `,`, `"`, `\r`, or `\n`, doubles internal quotes (`""`), and wraps the field in double quotes per RFC 4180. This is covered by unit tests in `csv.test.ts`.
