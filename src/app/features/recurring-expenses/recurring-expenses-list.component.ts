import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { RecurringExpenseService } from '../../core/services/recurring-expense.service';
import { RecurringExpense } from '../../core/models/recurring-expense.model';
import { EXPENSE_CATEGORY_OPTIONS } from '../../core/models/monthly-expense.model';
import { resolveApiErrorMessage } from '../../core/utils/api-error.util';

@Component({
  selector: 'app-recurring-expenses-list',
  standalone: true,
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './recurring-expenses-list.component.html',
  styleUrl: '../monthly-expenses/monthly-expenses-list.component.scss'
})
export class RecurringExpensesListComponent implements OnInit {
  private readonly recurringExpenseService = inject(RecurringExpenseService);

  readonly items = signal<RecurringExpense[]>([]);
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.loading.set(true);
    this.recurringExpenseService.findAll().subscribe({
      next: (items) => {
        this.items.set(items);
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => this.fail(error, 'Falha ao carregar contas fixas.')
    });
  }

  endThisMonth(item: RecurringExpense): void {
    const now = new Date();
    const current = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const end = item.startMonth > current ? item.startMonth : current;
    const message =
      `Encerrar "${this.name(item)}" em ${this.monthLabel(end)}? ` +
      'As contas pendentes dos meses seguintes serão excluídas.';
    if (confirm(message)) {
      this.changeEnd(item, end);
    }
  }

  removeEnd(item: RecurringExpense): void {
    this.changeEnd(item, null);
  }

  name(item: RecurringExpense): string {
    return item.description || this.categoryLabel(item);
  }

  categoryLabel(item: RecurringExpense): string {
    return EXPENSE_CATEGORY_OPTIONS.find((option) => option.value === item.category)?.label ?? item.category;
  }

  monthLabel(yearMonth: string): string {
    const [year, month] = yearMonth.split('-');
    return `${month}/${year}`;
  }

  private changeEnd(item: RecurringExpense, endMonth: string | null): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.recurringExpenseService.changeEnd(item.id, endMonth).subscribe({
      next: (updated) => {
        this.items.update((items) => items.map((it) => (it.id === updated.id ? updated : it)));
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => this.fail(error, 'Falha ao alterar a conta fixa.')
    });
  }

  private fail(error: HttpErrorResponse, fallback: string): void {
    this.errorMessage.set(resolveApiErrorMessage(error, fallback));
    this.loading.set(false);
  }
}
