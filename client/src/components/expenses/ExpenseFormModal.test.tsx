import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ApiClientError } from '../../lib/api';
import { ExpenseFormModal } from './ExpenseFormModal';

describe('ExpenseFormModal', () => {
  it('validates empty title and non-positive amount inline', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <ExpenseFormModal
        isOpen
        editingExpense={null}
        onClose={() => {}}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Add Expense' }));
    expect(await screen.findByText('Please enter an expense title.')).toBeInTheDocument();
    expect(screen.getByText('Please enter an amount.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('prefills values when editing and preserves input when API fails', async () => {
    const onSubmit = vi
      .fn()
      .mockRejectedValue(new ApiClientError(400, 'Server rejected input'));

    render(
      <ExpenseFormModal
        isOpen
        editingExpense={{
          id: 7,
          title: 'Airport Cab',
          amount: 850,
          category: 'Travel',
          date: '2026-12-10',
          created_at: '2026-12-10 08:00:00',
        }}
        onClose={() => {}}
        onSubmit={onSubmit}
      />,
    );

    const titleInput = screen.getByLabelText(/Title/i) as HTMLInputElement;
    expect(titleInput.value).toBe('Airport Cab');

    fireEvent.change(titleInput, { target: { value: 'Airport Express Cab' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Server rejected input');
    });
    expect(titleInput.value).toBe('Airport Express Cab');
  });
});
