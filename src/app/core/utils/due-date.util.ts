import { MonthlyExpense } from '../models/monthly-expense.model';

export type DueUrgency = 'ok' | 'soon' | 'overdue';

export const DUE_SOON_DAYS = 2;

export function parseLocalDate(isoDate: string): Date {
  const [year, month, day] = isoDate.slice(0, 10).split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function startOfToday(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function daysUntilDue(dueDate: string, today: Date = startOfToday()): number {
  const due = parseLocalDate(dueDate);
  const diffMs = due.getTime() - today.getTime();
  return Math.round(diffMs / (24 * 60 * 60 * 1000));
}

export function dueUrgency(
  expense: Pick<MonthlyExpense, 'dueDate' | 'paymentStatus'>,
  today: Date = startOfToday()
): DueUrgency {
  if (expense.paymentStatus !== 'PENDING') {
    return 'ok';
  }

  const days = daysUntilDue(expense.dueDate, today);
  if (days < 0) {
    return 'overdue';
  }
  if (days <= DUE_SOON_DAYS) {
    return 'soon';
  }
  return 'ok';
}

export function dueUrgencyLabel(
  expense: Pick<MonthlyExpense, 'dueDate' | 'paymentStatus'>,
  today: Date = startOfToday()
): string | null {
  if (expense.paymentStatus !== 'PENDING') {
    return null;
  }

  const days = daysUntilDue(expense.dueDate, today);
  if (days < 0) {
    return 'Vencida';
  }
  if (days === 0) {
    return 'Vence hoje';
  }
  if (days === 1) {
    return 'Vence amanhã';
  }
  if (days <= DUE_SOON_DAYS) {
    return `Vence em ${days} dias`;
  }
  return null;
}
