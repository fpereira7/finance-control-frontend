import { ExpenseCategory } from './monthly-expense.model';
import { SalaryType } from './salary.model';

export interface AnnualMonth {
  month: number;
  forecast: boolean;
  income: number;
  fixedExpenses: number;
  /** Same order as AnnualSummary.cardNames. */
  cards: number[];
  /** Without what was invested. */
  expenses: number;
  invested: number;
  balance: number;
}

export interface IncomeSource {
  type: SalaryType;
  description: string;
  months: number[];
  total: number;
}

export interface CategorySpending {
  category: ExpenseCategory;
  fixedExpenses: number;
  creditCard: number;
  total: number;
}

export interface MerchantSpending {
  merchantKey: string;
  name: string;
  category: ExpenseCategory;
  transactionCount: number;
  /** Already subtracted from the total. */
  refunded: number;
  total: number;
}

export interface AnnualSummary {
  year: number;
  monthsWithMovement: number;
  incomeTotal: number;
  fixedExpensesTotal: number;
  creditCardTotal: number;
  /** Without what was invested. */
  expensesTotal: number;
  investedTotal: number;
  balance: number;
  /** Counts the investments as saved. */
  savingsRate: number | null;
  averageIncome: number;
  averageExpenses: number;
  cardNames: string[];
  months: AnnualMonth[];
  incomeSources: IncomeSource[];
  categories: CategorySpending[];
  merchants: MerchantSpending[];
}
