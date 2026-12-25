export interface MonthlySummary {
  year: number;
  month: number;
  salariesTotal: number;
  salariesReceived: number;
  salariesPending: number;
  salariesReceivedCount: number;
  salariesPendingCount: number;
  fixedExpensesTotal: number;
  fixedExpensesPaid: number;
  fixedExpensesPending: number;
  fixedExpensesPaidCount: number;
  fixedExpensesPendingCount: number;
  creditCardTotal: number;
  creditCardTransactionCount: number;
  /** Without what was invested. */
  expensesTotal: number;
  investedTotal: number;
  balance: number;
}
