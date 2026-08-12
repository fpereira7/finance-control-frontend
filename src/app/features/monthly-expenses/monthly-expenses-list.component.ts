import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { MonthlyExpenseService } from '../../core/services/monthly-expense.service';
import {
  EXPENSE_CATEGORY_OPTIONS,
  ExpenseCategory,
  MonthlyExpense,
  PaymentStatus
} from '../../core/models/monthly-expense.model';
import { resolveApiErrorMessage } from '../../core/utils/api-error.util';
import { DueUrgency, dueUrgency, dueUrgencyLabel } from '../../core/utils/due-date.util';

@Component({
  selector: 'app-monthly-expenses-list',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, FormsModule, RouterLink],
  templateUrl: './monthly-expenses-list.component.html',
  styleUrl: './monthly-expenses-list.component.scss'
})
export class MonthlyExpensesListComponent implements OnInit {
  private readonly monthlyExpenseService = inject(MonthlyExpenseService);

  readonly expenses = signal<MonthlyExpense[]>([]);
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly categories = EXPENSE_CATEGORY_OPTIONS;

  filterYear: number | null = new Date().getFullYear();
  filterMonth: number | null = new Date().getMonth() + 1;
  filterCategory: ExpenseCategory | '' = '';
  filterStatus: PaymentStatus | '' = '';

  readonly months = [
    { value: 1, label: 'Janeiro' },
    { value: 2, label: 'Fevereiro' },
    { value: 3, label: 'Março' },
    { value: 4, label: 'Abril' },
    { value: 5, label: 'Maio' },
    { value: 6, label: 'Junho' },
    { value: 7, label: 'Julho' },
    { value: 8, label: 'Agosto' },
    { value: 9, label: 'Setembro' },
    { value: 10, label: 'Outubro' },
    { value: 11, label: 'Novembro' },
    { value: 12, label: 'Dezembro' }
  ];

  ngOnInit(): void {
    this.loadExpenses();
  }

  loadExpenses(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.monthlyExpenseService
      .findAll({
        year: this.filterYear,
        month: this.filterMonth,
        category: this.filterCategory,
        status: this.filterStatus
      })
      .subscribe({
        next: (expenses) => {
          this.expenses.set(expenses);
          this.loading.set(false);
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage.set(resolveApiErrorMessage(error, 'Falha ao carregar despesas.'));
          this.loading.set(false);
        }
      });
  }

  clearFilters(): void {
    this.filterYear = new Date().getFullYear();
    this.filterMonth = new Date().getMonth() + 1;
    this.filterCategory = '';
    this.filterStatus = '';
    this.loadExpenses();
  }

  markAsPaid(expense: MonthlyExpense): void {
    if (expense.paymentStatus === 'PAID' || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.monthlyExpenseService
      .update(expense.id, {
        category: expense.category,
        amount: expense.amount,
        dueDate: expense.dueDate,
        paymentStatus: 'PAID'
      })
      .subscribe({
        next: () => this.loadExpenses(),
        error: (error: HttpErrorResponse) => {
          this.errorMessage.set(resolveApiErrorMessage(error, 'Falha ao atualizar status.'));
          this.loading.set(false);
        }
      });
  }

  deleteExpense(expense: MonthlyExpense): void {
    const label = this.categoryLabel(expense.category);
    if (!confirm(`Excluir a despesa "${label}"?`)) {
      return;
    }

    this.loading.set(true);
    this.monthlyExpenseService.delete(expense.id).subscribe({
      next: () => this.loadExpenses(),
      error: (error: HttpErrorResponse) => {
        this.errorMessage.set(resolveApiErrorMessage(error, 'Falha ao excluir despesa.'));
        this.loading.set(false);
      }
    });
  }

  categoryLabel(category: ExpenseCategory): string {
    return this.categories.find((item) => item.value === category)?.label ?? category;
  }

  statusLabel(status: PaymentStatus): string {
    return status === 'PAID' ? 'Pago' : 'Pendente';
  }

  expenseDueUrgency(expense: MonthlyExpense): DueUrgency {
    return dueUrgency(expense);
  }

  expenseDueLabel(expense: MonthlyExpense): string | null {
    return dueUrgencyLabel(expense);
  }
}
