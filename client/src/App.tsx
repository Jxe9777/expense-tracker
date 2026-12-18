import { useCallback, useEffect, useState } from 'react';
import { ExpenseFormModal } from './components/expenses/ExpenseFormModal';
import { AppShell } from './components/layout/AppShell';
import { ConfirmDialog } from './components/ui/ConfirmDialog';
import { ToastContainer } from './components/ui/Toast';
import { useTheme } from './hooks/useTheme';
import { useToast } from './hooks/useToast';
import { apiClient, ApiClientError } from './lib/api';
import { downloadExpensesCsv } from './lib/csv';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { BudgetsPage } from './pages/BudgetsPage';
import { OverviewPage } from './pages/OverviewPage';
import { SettingsPage } from './pages/SettingsPage';
import { TransactionsPage } from './pages/TransactionsPage';
import type {
  BudgetStatus,
  Expense,
  ExpenseFilters,
  ExpensePayload,
  NavPage,
  SummaryPeriod,
  SummaryResponse,
} from './types/expense';

const DEFAULT_FILTERS: ExpenseFilters = {
  search: '',
  category: 'All',
  startDate: '',
  endDate: '',
  sortBy: 'date',
  sortOrder: 'desc',
};

const VALID_PAGES: NavPage[] = [
  'overview',
  'transactions',
  'analytics',
  'budgets',
  'settings',
];

function getInitialPage(): NavPage {
  const hash = window.location.hash.replace('#', '') as NavPage;
  return VALID_PAGES.includes(hash) ? hash : 'overview';
}

export function App() {
  const { theme, setTheme, toggleTheme } = useTheme();
  const { toasts, showToast, dismissToast } = useToast();

  const [activePage, setActivePage] = useState<NavPage>(getInitialPage);
  const [refreshToken, setRefreshToken] = useState(0);

  // Overview state
  const [trendPeriod, setTrendPeriod] = useState<SummaryPeriod>('30d');
  const [summary, setSummary] = useState<SummaryResponse | null>(null);
  const [isSummaryLoading, setIsSummaryLoading] = useState(true);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  // Transactions state
  const [filters, setFilters] = useState<ExpenseFilters>(DEFAULT_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isExpensesLoading, setIsExpensesLoading] = useState(true);
  const [expensesError, setExpensesError] = useState<string | null>(null);

  // Budget state
  const [budgetStatus, setBudgetStatus] = useState<BudgetStatus | null>(null);
  const [isBudgetLoading, setIsBudgetLoading] = useState(true);

  // Modal & Action states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [deletingExpense, setDeletingExpense] = useState<Expense | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isSeedingDemo, setIsSeedingDemo] = useState(false);

  const handleNavigate = useCallback((page: NavPage) => {
    setActivePage(page);
    window.location.hash = page;
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '') as NavPage;
      if (VALID_PAGES.includes(hash)) {
        setActivePage(hash);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [filters.search]);

  const dateRangeError =
    filters.startDate &&
    filters.endDate &&
    filters.startDate > filters.endDate
      ? 'Start date cannot be after end date.'
      : null;

  const fetchSummary = useCallback(async () => {
    setIsSummaryLoading(true);
    setSummaryError(null);
    try {
      const data = await apiClient.getSummary({ period: trendPeriod });
      setSummary(data);
    } catch (err) {
      setSummaryError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to load dashboard summary.',
      );
    } finally {
      setIsSummaryLoading(false);
    }
  }, [trendPeriod]);

  const fetchBudget = useCallback(async () => {
    setIsBudgetLoading(true);
    try {
      const data = await apiClient.getBudget();
      setBudgetStatus(data);
    } catch {
      // Keep non-fatal if budget query fails while summary displays error
    } finally {
      setIsBudgetLoading(false);
    }
  }, []);

  const {
    category: filterCategory,
    startDate: filterStartDate,
    endDate: filterEndDate,
    sortBy: filterSortBy,
    sortOrder: filterSortOrder,
  } = filters;

  const fetchExpenses = useCallback(async () => {
    if (dateRangeError) return;

    setIsExpensesLoading(true);
    setExpensesError(null);
    try {
      const data = await apiClient.listExpenses({
        search: debouncedSearch,
        category: filterCategory,
        startDate: filterStartDate,
        endDate: filterEndDate,
        sortBy: filterSortBy,
        sortOrder: filterSortOrder,
      });
      setExpenses(data.expenses);
    } catch (err) {
      setExpensesError(
        err instanceof ApiClientError
          ? err.message
          : 'Failed to load expenses.',
      );
    } finally {
      setIsExpensesLoading(false);
    }
  }, [
    debouncedSearch,
    filterCategory,
    filterStartDate,
    filterEndDate,
    filterSortBy,
    filterSortOrder,
    dateRangeError,
  ]);

  useEffect(() => {
    void fetchSummary();
  }, [fetchSummary, refreshToken]);

  useEffect(() => {
    void fetchBudget();
  }, [fetchBudget, refreshToken]);

  useEffect(() => {
    void fetchExpenses();
  }, [fetchExpenses, refreshToken]);

  const triggerRefresh = useCallback(() => {
    setRefreshToken((prev) => prev + 1);
  }, []);

  const handleOpenAdd = () => {
    setEditingExpense(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (expense: Expense) => {
    setEditingExpense(expense);
    setIsFormOpen(true);
  };

  const handleSubmitExpense = async (
    payload: ExpensePayload,
    editingId?: number,
  ) => {
    if (editingId !== undefined) {
      await apiClient.updateExpense(editingId, payload);
      showToast('success', 'Expense updated', `${payload.title} saved.`);
    } else {
      await apiClient.createExpense(payload);
      showToast('success', 'Expense added', `${payload.title} recorded.`);
    }
    setIsFormOpen(false);
    setEditingExpense(null);
    triggerRefresh();
  };

  const handleRequestDelete = (expense: Expense) => {
    setDeleteError(null);
    setDeletingExpense(expense);
  };

  const handleConfirmDelete = async () => {
    if (!deletingExpense || isDeleting) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await apiClient.deleteExpense(deletingExpense.id);
      const removedTitle = deletingExpense.title;
      setDeletingExpense(null);
      showToast('success', 'Expense deleted', `${removedTitle} removed.`);
      triggerRefresh();
    } catch (err) {
      const msg =
        err instanceof ApiClientError
          ? err.message
          : 'Unable to delete expense. Please try again.';
      setDeleteError(msg);
      showToast('error', 'Delete failed', msg);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSaveBudget = async (monthlyBudget: number | null) => {
    const updated = await apiClient.updateBudget(monthlyBudget);
    setBudgetStatus(updated);
    showToast(
      'success',
      monthlyBudget === null ? 'Monthly budget removed' : 'Monthly budget saved',
    );
  };

  const handleLoadDemoData = async () => {
    if (isSeedingDemo) return;
    setIsSeedingDemo(true);
    try {
      const res = await apiClient.seedDemoData();
      showToast(
        'info',
        'Demo data loaded',
        `Added ${res.inserted} sample expenses to SQLite.`,
      );
      triggerRefresh();
    } catch (err) {
      showToast(
        'error',
        'Failed to load demo data',
        err instanceof ApiClientError ? err.message : undefined,
      );
    } finally {
      setIsSeedingDemo(false);
    }
  };

  const handleClearAllData = async () => {
    try {
      await apiClient.clearAllData();
      showToast('info', 'Ledger cleared', 'All expenses and budgets removed.');
      triggerRefresh();
    } catch (err) {
      showToast(
        'error',
        'Failed to clear data',
        err instanceof ApiClientError ? err.message : undefined,
      );
    }
  };

  const handleExportFilteredCsv = () => {
    try {
      downloadExpensesCsv(expenses);
      showToast(
        'success',
        'CSV exported',
        `Downloaded ${expenses.length} ${expenses.length === 1 ? 'expense' : 'expenses'}.`,
      );
    } catch {
      showToast('error', 'CSV export failed', 'Please try again.');
    }
  };

  const handleExportAllCsv = async () => {
    try {
      const { expenses: all } = await apiClient.listExpenses();
      downloadExpensesCsv(all);
      showToast(
        'success',
        'Full ledger exported',
        `Downloaded ${all.length} ${all.length === 1 ? 'expense' : 'expenses'}.`,
      );
    } catch {
      showToast('error', 'CSV export failed', 'Could not fetch expenses.');
    }
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setDebouncedSearch('');
  };

  return (
    <>
      <AppShell
        activePage={activePage}
        onNavigate={handleNavigate}
        budgetStatus={budgetStatus}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenAddExpense={handleOpenAdd}
      >
        {activePage === 'overview' && (
          <OverviewPage
            summary={summary}
            budgetStatus={budgetStatus}
            trendPeriod={trendPeriod}
            onChangeTrendPeriod={setTrendPeriod}
            isLoading={isSummaryLoading}
            error={summaryError}
            onRetry={() => void fetchSummary()}
            onNavigate={handleNavigate}
            onOpenAdd={handleOpenAdd}
            onEditExpense={handleOpenEdit}
            onDeleteExpense={handleRequestDelete}
            onLoadDemoData={handleLoadDemoData}
            isSeedingDemo={isSeedingDemo}
          />
        )}

        {activePage === 'transactions' && (
          <TransactionsPage
            expenses={expenses}
            filters={filters}
            dateRangeError={dateRangeError}
            isLoading={isExpensesLoading}
            error={expensesError}
            onChangeFilters={setFilters}
            onResetFilters={handleResetFilters}
            onRetry={() => void fetchExpenses()}
            onOpenAdd={handleOpenAdd}
            onEditExpense={handleOpenEdit}
            onDeleteExpense={handleRequestDelete}
            onExportCsv={handleExportFilteredCsv}
          />
        )}

        {activePage === 'analytics' && (
          <AnalyticsPage
            refreshToken={refreshToken}
            onEditExpense={handleOpenEdit}
          />
        )}

        {activePage === 'budgets' && (
          <BudgetsPage
            budgetStatus={budgetStatus}
            isLoading={isBudgetLoading}
            onSaveBudget={handleSaveBudget}
          />
        )}

        {activePage === 'settings' && (
          <SettingsPage
            theme={theme}
            onSetTheme={setTheme}
            totalExpensesCount={summary?.overall.transactionCount ?? 0}
            onExportAllCsv={() => void handleExportAllCsv()}
            onLoadDemoData={handleLoadDemoData}
            onClearAllData={handleClearAllData}
            isSeedingDemo={isSeedingDemo}
          />
        )}
      </AppShell>

      <ExpenseFormModal
        isOpen={isFormOpen}
        editingExpense={editingExpense}
        onClose={() => {
          setIsFormOpen(false);
          setEditingExpense(null);
        }}
        onSubmit={handleSubmitExpense}
      />

      <ConfirmDialog
        expense={deletingExpense}
        isDeleting={isDeleting}
        errorMessage={deleteError}
        onCancel={() => {
          setDeletingExpense(null);
          setDeleteError(null);
        }}
        onConfirm={() => void handleConfirmDelete()}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}

export default App;
