import type {
  BudgetStatus,
  Expense,
  ExpenseFilters,
  ExpensePayload,
  SummaryPeriod,
  SummaryResponse,
} from '../types/expense';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api';

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly fieldErrors?: Record<string, string>;

  constructor(
    status: number,
    message: string,
    fieldErrors?: Record<string, string>,
  ) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
      ...init,
    });
  } catch {
    throw new ApiClientError(
      0,
      'Unable to reach the SpendWise server. Please make sure the backend is running.',
    );
  }

  let body: Record<string, unknown> | null = null;
  try {
    body = (await response.json()) as Record<string, unknown>;
  } catch {
    body = null;
  }

  if (!response.ok) {
    const message =
      (typeof body?.message === 'string' && body.message) ||
      (typeof body?.error === 'string' && body.error) ||
      `Request failed with status ${response.status}`;
    const fieldErrors =
      body?.fieldErrors && typeof body.fieldErrors === 'object'
        ? (body.fieldErrors as Record<string, string>)
        : undefined;
    throw new ApiClientError(response.status, message, fieldErrors);
  }

  return body as T;
}

export const apiClient = {
  getHealth(): Promise<{ status: string; database: string; timestamp: string }> {
    return requestJson('/health');
  },

  listExpenses(
    filters?: Partial<ExpenseFilters>,
  ): Promise<{ expenses: Expense[]; total: number }> {
    const params = new URLSearchParams();
    if (filters?.search?.trim()) params.set('search', filters.search.trim());
    if (filters?.category && filters.category !== 'All') {
      params.set('category', filters.category);
    }
    if (filters?.startDate) params.set('startDate', filters.startDate);
    if (filters?.endDate) params.set('endDate', filters.endDate);
    if (filters?.sortBy) params.set('sortBy', filters.sortBy);
    if (filters?.sortOrder) params.set('sortOrder', filters.sortOrder);

    const qs = params.toString();
    return requestJson(`/expenses${qs ? `?${qs}` : ''}`);
  },

  getExpense(id: number): Promise<{ expense: Expense }> {
    return requestJson(`/expenses/${id}`);
  },

  createExpense(payload: ExpensePayload): Promise<{ expense: Expense }> {
    return requestJson('/expenses', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateExpense(id: number, payload: ExpensePayload): Promise<{ expense: Expense }> {
    return requestJson(`/expenses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  deleteExpense(id: number): Promise<{ message: string; id: number }> {
    return requestJson(`/expenses/${id}`, {
      method: 'DELETE',
    });
  },

  getSummary(options?: {
    period?: SummaryPeriod;
    startDate?: string;
    endDate?: string;
  }): Promise<SummaryResponse> {
    const params = new URLSearchParams();
    if (options?.period) params.set('period', options.period);
    if (options?.startDate) params.set('startDate', options.startDate);
    if (options?.endDate) params.set('endDate', options.endDate);
    const qs = params.toString();
    return requestJson(`/summary${qs ? `?${qs}` : ''}`);
  },

  getBudget(): Promise<BudgetStatus> {
    return requestJson('/budget');
  },

  updateBudget(monthlyBudget: number | null): Promise<BudgetStatus> {
    return requestJson('/budget', {
      method: 'PUT',
      body: JSON.stringify({ monthlyBudget }),
    });
  },

  seedDemoData(): Promise<{ message: string; inserted: number }> {
    return requestJson('/demo/seed', { method: 'POST' });
  },

  clearAllData(): Promise<{ message: string }> {
    return requestJson('/demo/clear', { method: 'DELETE' });
  },
};
