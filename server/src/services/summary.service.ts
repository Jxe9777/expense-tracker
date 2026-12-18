import { getDatabase } from '../db/database.js';
import {
  EXPENSE_CATEGORIES,
  type CategoryBreakdownItem,
  type Expense,
  type ExpenseCategory,
  type MetricsTotals,
  type SummaryPeriod,
  type SummaryResponse,
  type TrendPoint,
} from '../types/expense.js';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const SHORT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export function getCurrentMonthBounds(now: Date = new Date()): {
  month: string;
  label: string;
  startDate: string;
  endDate: string;
} {
  const year = now.getFullYear();
  const monthIdx = now.getMonth();
  const monthNum = String(monthIdx + 1).padStart(2, '0');
  const lastDay = new Date(year, monthIdx + 1, 0).getDate();

  return {
    month: `${year}-${monthNum}`,
    label: `${MONTH_NAMES[monthIdx]} ${year}`,
    startDate: `${year}-${monthNum}-01`,
    endDate: `${year}-${monthNum}-${String(lastDay).padStart(2, '0')}`,
  };
}

function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

function computeTotals(startDate: string | null, endDate: string | null): MetricsTotals {
  const db = getDatabase();
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (startDate) {
    conditions.push('date >= ?');
    params.push(startDate);
  }
  if (endDate) {
    conditions.push('date <= ?');
    params.push(endDate);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const row = db
    .prepare(
      `SELECT COALESCE(SUM(amount), 0) AS totalSpent, COUNT(*) AS transactionCount FROM expenses ${whereClause}`,
    )
    .get(...params) as { totalSpent: number; transactionCount: number };

  const totalSpent = roundCurrency(row.totalSpent ?? 0);
  const transactionCount = row.transactionCount ?? 0;
  const averageExpense =
    transactionCount > 0 ? roundCurrency(totalSpent / transactionCount) : 0;

  return { totalSpent, transactionCount, averageExpense };
}

function computeCategoryBreakdown(
  startDate: string | null,
  endDate: string | null,
): CategoryBreakdownItem[] {
  const db = getDatabase();
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (startDate) {
    conditions.push('date >= ?');
    params.push(startDate);
  }
  if (endDate) {
    conditions.push('date <= ?');
    params.push(endDate);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = db
    .prepare(
      `SELECT category, COALESCE(SUM(amount), 0) AS total, COUNT(*) AS count FROM expenses ${whereClause} GROUP BY category`,
    )
    .all(...params) as Array<{ category: ExpenseCategory; total: number; count: number }>;

  const rowMap = new Map<ExpenseCategory, { total: number; count: number }>();
  let grandTotal = 0;
  for (const row of rows) {
    const total = roundCurrency(row.total);
    rowMap.set(row.category, { total, count: row.count });
    grandTotal += total;
  }

  return EXPENSE_CATEGORIES.map((category) => {
    const entry = rowMap.get(category) ?? { total: 0, count: 0 };
    const percentage =
      grandTotal > 0 ? Math.round((entry.total / grandTotal) * 1000) / 10 : 0;
    return {
      category,
      total: entry.total,
      count: entry.count,
      percentage,
    };
  });
}

function resolvePeriodRange(
  period: SummaryPeriod,
  customStart?: string,
  customEnd?: string,
  now: Date = new Date(),
): {
  startDate: string | null;
  endDate: string | null;
  granularity: 'day' | 'month';
} {
  const todayStr = formatLocalDate(now);

  switch (period) {
    case '7d':
      return {
        startDate: formatLocalDate(addDays(now, -6)),
        endDate: todayStr,
        granularity: 'day',
      };
    case '30d':
      return {
        startDate: formatLocalDate(addDays(now, -29)),
        endDate: todayStr,
        granularity: 'day',
      };
    case '90d':
      return {
        startDate: formatLocalDate(addDays(now, -89)),
        endDate: todayStr,
        granularity: 'day',
      };
    case '6m': {
      const start = new Date(now.getFullYear(), now.getMonth() - 5, 1);
      return {
        startDate: formatLocalDate(start),
        endDate: todayStr,
        granularity: 'month',
      };
    }
    case '1y': {
      const start = new Date(now.getFullYear(), now.getMonth() - 11, 1);
      return {
        startDate: formatLocalDate(start),
        endDate: todayStr,
        granularity: 'month',
      };
    }
    case 'current_month': {
      const bounds = getCurrentMonthBounds(now);
      return {
        startDate: bounds.startDate,
        endDate: bounds.endDate,
        granularity: 'day',
      };
    }
    case 'prev_month': {
      const prevYear = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
      const prevMonthIdx = now.getMonth() === 0 ? 11 : now.getMonth() - 1;
      const monthNum = String(prevMonthIdx + 1).padStart(2, '0');
      const lastDay = new Date(prevYear, prevMonthIdx + 1, 0).getDate();
      return {
        startDate: `${prevYear}-${monthNum}-01`,
        endDate: `${prevYear}-${monthNum}-${String(lastDay).padStart(2, '0')}`,
        granularity: 'day',
      };
    }
    case 'ytd': {
      return {
        startDate: `${now.getFullYear()}-01-01`,
        endDate: todayStr,
        granularity: 'month',
      };
    }
    case 'custom': {
      const start = customStart ?? todayStr;
      const end = customEnd ?? todayStr;
      const diffMs = parseLocalDate(end).getTime() - parseLocalDate(start).getTime();
      const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24)) + 1;
      return {
        startDate: start,
        endDate: end,
        granularity: diffDays <= 62 ? 'day' : 'month',
      };
    }
    case 'all':
    default:
      return {
        startDate: null,
        endDate: null,
        granularity: 'month',
      };
  }
}

function formatDayLabel(dateStr: string): string {
  const [, m, d] = dateStr.split('-').map(Number);
  return `${d} ${SHORT_MONTH_NAMES[m - 1]}`;
}

function formatMonthLabel(monthStr: string): string {
  const [y, m] = monthStr.split('-').map(Number);
  return `${SHORT_MONTH_NAMES[m - 1]} ${String(y).slice(2)}`;
}

function computeTrendSeries(
  startDate: string | null,
  endDate: string | null,
  granularity: 'day' | 'month',
  hasTransactions: boolean,
): TrendPoint[] {
  if (!hasTransactions) {
    return [];
  }

  const db = getDatabase();
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (startDate) {
    conditions.push('date >= ?');
    params.push(startDate);
  }
  if (endDate) {
    conditions.push('date <= ?');
    params.push(endDate);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const groupExpr = granularity === 'day' ? 'date' : 'substr(date, 1, 7)';

  const rows = db
    .prepare(
      `SELECT ${groupExpr} AS bucket, COALESCE(SUM(amount), 0) AS total, COUNT(*) AS count
       FROM expenses
       ${whereClause}
       GROUP BY bucket
       ORDER BY bucket ASC`,
    )
    .all(...params) as Array<{ bucket: string; total: number; count: number }>;

  if (rows.length === 0) {
    return [];
  }

  const bucketMap = new Map<string, { total: number; count: number }>();
  for (const row of rows) {
    bucketMap.set(row.bucket, { total: roundCurrency(row.total), count: row.count });
  }

  // For 'all' without explicit bounds, fill months from earliest expense month to latest expense month
  const effectiveStart = startDate ?? rows[0].bucket + (granularity === 'month' ? '-01' : '');
  const effectiveEnd =
    endDate ?? rows[rows.length - 1].bucket + (granularity === 'month' ? '-01' : '');

  const series: TrendPoint[] = [];

  if (granularity === 'day') {
    let cursor = parseLocalDate(effectiveStart);
    const end = parseLocalDate(effectiveEnd);
    let safety = 0;
    while (cursor <= end && safety < 400) {
      const key = formatLocalDate(cursor);
      const entry = bucketMap.get(key) ?? { total: 0, count: 0 };
      series.push({
        date: key,
        label: formatDayLabel(key),
        total: entry.total,
        count: entry.count,
      });
      cursor = addDays(cursor, 1);
      safety++;
    }
  } else {
    const startParsed = parseLocalDate(
      effectiveStart.length === 7 ? `${effectiveStart}-01` : effectiveStart,
    );
    const endParsed = parseLocalDate(
      effectiveEnd.length === 7 ? `${effectiveEnd}-01` : effectiveEnd,
    );
    let year = startParsed.getFullYear();
    let month = startParsed.getMonth();
    const endYear = endParsed.getFullYear();
    const endMonth = endParsed.getMonth();
    let safety = 0;

    while ((year < endYear || (year === endYear && month <= endMonth)) && safety < 120) {
      const key = `${year}-${String(month + 1).padStart(2, '0')}`;
      const entry = bucketMap.get(key) ?? { total: 0, count: 0 };
      series.push({
        date: key,
        label: formatMonthLabel(key),
        total: entry.total,
        count: entry.count,
      });
      month++;
      if (month > 11) {
        month = 0;
        year++;
      }
      safety++;
    }
  }

  return series;
}

export function getSummary(
  options: {
    period?: SummaryPeriod;
    startDate?: string;
    endDate?: string;
    now?: Date;
  } = {},
): SummaryResponse {
  const db = getDatabase();
  const now = options.now ?? new Date();
  const period = options.period ?? '30d';

  const overall = computeTotals(null, null);
  const currentMonthBounds = getCurrentMonthBounds(now);
  const currentMonthTotals = computeTotals(
    currentMonthBounds.startDate,
    currentMonthBounds.endDate,
  );

  const range = resolvePeriodRange(period, options.startDate, options.endDate, now);
  const periodTotals = computeTotals(range.startDate, range.endDate);
  const categoryBreakdown = computeCategoryBreakdown(range.startDate, range.endDate);
  const overallCategoryBreakdown = computeCategoryBreakdown(null, null);

  const nonZeroCategories = categoryBreakdown.filter((c) => c.total > 0);
  const highestCategory =
    nonZeroCategories.length > 0
      ? nonZeroCategories.reduce((max, curr) => (curr.total > max.total ? curr : max))
      : null;

  const trendSeries = computeTrendSeries(
    range.startDate,
    range.endDate,
    range.granularity,
    periodTotals.transactionCount > 0,
  );

  const recentExpenses = db
    .prepare(
      'SELECT id, title, amount, category, date, created_at FROM expenses ORDER BY date DESC, id DESC LIMIT 6',
    )
    .all() as Expense[];

  const largestConditions: string[] = [];
  const largestParams: unknown[] = [];
  if (range.startDate) {
    largestConditions.push('date >= ?');
    largestParams.push(range.startDate);
  }
  if (range.endDate) {
    largestConditions.push('date <= ?');
    largestParams.push(range.endDate);
  }
  const largestWhere =
    largestConditions.length > 0 ? `WHERE ${largestConditions.join(' AND ')}` : '';
  const largestExpenses = db
    .prepare(
      `SELECT id, title, amount, category, date, created_at FROM expenses ${largestWhere} ORDER BY amount DESC, date DESC, id DESC LIMIT 5`,
    )
    .all(...largestParams) as Expense[];

  return {
    overall,
    currentMonth: {
      ...currentMonthTotals,
      month: currentMonthBounds.month,
      label: currentMonthBounds.label,
    },
    selectedPeriod: {
      ...periodTotals,
      period,
      startDate: range.startDate,
      endDate: range.endDate,
      highestCategory,
    },
    categoryBreakdown,
    overallCategoryBreakdown,
    trendSeries,
    recentExpenses,
    largestExpenses,
  };
}
