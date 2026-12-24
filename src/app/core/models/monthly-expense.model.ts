export type ExpenseCategory =
  | 'RENT'
  | 'ENERGY'
  | 'GAS'
  | 'WATER'
  | 'INTERNET'
  | 'PHONE'
  | 'INSURANCE'
  | 'EDUCATION'
  | 'HEALTH'
  | 'TRANSPORT'
  | 'FOOD'
  | 'GROCERIES'
  | 'SHOPPING'
  | 'LEISURE'
  | 'SUBSCRIPTIONS'
  | 'FEES'
  | 'INVESTMENT'
  | 'OTHER';

export type PaymentStatus = 'PAID' | 'PENDING';

export interface MonthlyExpense {
  id: number;
  description: string | null;
  category: ExpenseCategory;
  amount: number;
  dueDate: string;
  paymentStatus: PaymentStatus;
  recurringExpenseId: number | null;
  createdAt: string;
  updatedAt: string;
}

export type RecurrenceScope = 'THIS' | 'THIS_AND_FUTURE';

export interface MonthlyExpenseRequest {
  description: string | null;
  category: ExpenseCategory;
  amount: number;
  dueDate: string;
  paymentStatus: PaymentStatus;
}

export interface MonthlyExpenseFilters {
  category?: ExpenseCategory | '';
  status?: PaymentStatus | '';
  year?: number | null;
  month?: number | null;
}

export const EXPENSE_CATEGORY_OPTIONS: { value: ExpenseCategory; label: string }[] = [
  { value: 'RENT', label: 'Aluguel' },
  { value: 'ENERGY', label: 'Energia' },
  { value: 'GAS', label: 'Gás' },
  { value: 'WATER', label: 'Água' },
  { value: 'INTERNET', label: 'Internet' },
  { value: 'PHONE', label: 'Telefone' },
  { value: 'INSURANCE', label: 'Seguro' },
  { value: 'EDUCATION', label: 'Educação' },
  { value: 'HEALTH', label: 'Saúde' },
  { value: 'TRANSPORT', label: 'Transporte' },
  { value: 'FOOD', label: 'Alimentação' },
  { value: 'GROCERIES', label: 'Mercado' },
  { value: 'SHOPPING', label: 'Compras' },
  { value: 'LEISURE', label: 'Lazer' },
  { value: 'SUBSCRIPTIONS', label: 'Assinaturas' },
  { value: 'FEES', label: 'Taxas e IOF' },
  { value: 'INVESTMENT', label: 'Investimento' },
  { value: 'OTHER', label: 'Outros' }
];
