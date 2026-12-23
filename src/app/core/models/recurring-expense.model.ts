import { ExpenseCategory } from './monthly-expense.model';

/** Months use the yyyy-MM format. A null endMonth means the bill has no end. */
export interface RecurringExpense {
  id: number;
  description: string | null;
  category: ExpenseCategory;
  amount: number;
  dueDay: number;
  startMonth: string;
  endMonth: string | null;
}

export type RecurringExpenseRequest = Omit<RecurringExpense, 'id'>;
