import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CategoryDonutChart } from './CategoryDonutChart';
import { SpendingTrendChart } from './SpendingTrendChart';

vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="responsive-container">{children}</div>
  ),
  AreaChart: ({ children }: { children: React.ReactNode }) => (
    <svg data-testid="area-chart">{children}</svg>
  ),
  Area: () => <div />,
  CartesianGrid: () => <div />,
  XAxis: () => <div />,
  YAxis: () => <div />,
  Tooltip: () => <div />,
  PieChart: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="pie-chart">{children}</div>
  ),
  Pie: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Cell: () => <div />,
}));

describe('Chart components empty & populated states', () => {
  it('renders empty states when series/breakdown are zero', () => {
    render(<SpendingTrendChart data={[]} />);
    expect(screen.getByText('No spending trend yet')).toBeInTheDocument();

    render(
      <CategoryDonutChart
        data={[
          { category: 'Food', total: 0, count: 0, percentage: 0 },
          { category: 'Travel', total: 0, count: 0, percentage: 0 },
          { category: 'Bills', total: 0, count: 0, percentage: 0 },
          { category: 'Shopping', total: 0, count: 0, percentage: 0 },
          { category: 'Other', total: 0, count: 0, percentage: 0 },
        ]}
      />,
    );
    expect(screen.getByText('No category data yet')).toBeInTheDocument();
  });

  it('renders category breakdown legend items and trend chart when populated', () => {
    render(
      <SpendingTrendChart
        data={[
          { date: '2026-12-18', label: '18 Dec', total: 1500, count: 2 },
        ]}
      />,
    );
    expect(screen.getByTestId('area-chart')).toBeInTheDocument();

    render(
      <CategoryDonutChart
        data={[
          { category: 'Food', total: 1500, count: 2, percentage: 75 },
          { category: 'Travel', total: 500, count: 1, percentage: 25 },
          { category: 'Bills', total: 0, count: 0, percentage: 0 },
          { category: 'Shopping', total: 0, count: 0, percentage: 0 },
          { category: 'Other', total: 0, count: 0, percentage: 0 },
        ]}
      />,
    );

    expect(screen.getByTestId('pie-chart')).toBeInTheDocument();
    expect(screen.getByText('Food')).toBeInTheDocument();
    expect(screen.getByText('75.0%')).toBeInTheDocument();
    expect(screen.getByText('₹1,500.00')).toBeInTheDocument();
  });
});
