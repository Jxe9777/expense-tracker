export const EXPENSE_CATEGORIES = [
  'Food',
  'Travel',
  'Bills',
  'Shopping',
  'Other',
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export interface Expense {
  id: number;
  title: string;
  amount: number;
  category: ExpenseCategory;
  date: string;
  created_at: string;
}

export interface ExpensePayload {
  title: string;
  amount: number;
  category: ExpenseCategory;
  date: string;
}

export type ExpenseSortBy = 'date' | 'amount' | 'title' | 'created_at';
export type SortOrder = 'asc' | 'desc';

export interface ExpenseFilters {
  search: string;
  category: ExpenseCategory | 'All';
  startDate: string;
  endDate: string;
  sortBy: ExpenseSortBy;
  sortOrder: SortOrder;
}

export type SummaryPeriod =
  | '7d'
  | '30d'
  | '90d'
  | '6m'
  | '1y'
  | 'current_month'
  | 'prev_month'
  | 'ytd'
  | 'all'
  | 'custom';

export interface CategoryBreakdownItem {
  category: ExpenseCategory;
  total: number;
  count: number;
  percentage: number;
}

export interface TrendPoint {
  date: string;
  label: string;
  total: number;
  count: number;
}

export interface MetricsTotals {
  totalSpent: number;
  transactionCount: number;
  averageExpense: number;
}

export interface SummaryResponse {
  overall: MetricsTotals;
  currentMonth: MetricsTotals & {
    month: string;
    label: string;
  };
  selectedPeriod: MetricsTotals & {
    period: SummaryPeriod;
    startDate: string | null;
    endDate: string | null;
    highestCategory: CategoryBreakdownItem | null;
  };
  categoryBreakdown: CategoryBreakdownItem[];
  overallCategoryBreakdown: CategoryBreakdownItem[];
  trendSeries: TrendPoint[];
  recentExpenses: Expense[];
  largestExpenses: Expense[];
}

export interface BudgetStatus {
  monthlyBudget: number | null;
  currentMonth: string;
  currentMonthLabel: string;
  currentMonthSpent: number;
  remaining: number | null;
  percentUsed: number | null;
  isExceeded: boolean;
  updatedAt: string | null;
}

export type NavPage =
  | 'overview'
  | 'transactions'
  | 'analytics'
  | 'budgets'
  | 'settings';
