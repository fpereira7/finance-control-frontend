import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { MonthlyExpenseService } from '../../core/services/monthly-expense.service';
import {
  EXPENSE_CATEGORY_OPTIONS,
  ExpenseCategory,
  MonthlyExpense,
  MonthlyExpenseRequest,
  PaymentStatus
} from '../../core/models/monthly-expense.model';
import { resolveApiErrorMessage } from '../../core/utils/api-error.util';

@Component({
  selector: 'app-monthly-expense-form',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, ReactiveFormsModule, RouterLink],
  templateUrl: './monthly-expense-form.component.html',
  styleUrl: './monthly-expense-form.component.scss'
})
export class MonthlyExpenseFormComponent implements OnInit {
  private readonly monthlyExpenseService = inject(MonthlyExpenseService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);
  readonly expenseId = signal<number | null>(null);
  readonly sessionExpenses = signal<MonthlyExpense[]>([]);
  readonly categories = EXPENSE_CATEGORY_OPTIONS;

  readonly sessionTotal = computed(() =>
    this.sessionExpenses().reduce((sum, expense) => sum + Number(expense.amount), 0)
  );

  readonly form = this.formBuilder.nonNullable.group({
    category: this.formBuilder.nonNullable.control<ExpenseCategory>('RENT', Validators.required),
    amount: this.formBuilder.nonNullable.control<number | null>(null, [
      Validators.required,
      Validators.min(0.01)
    ]),
    dueDate: this.formBuilder.nonNullable.control('', Validators.required),
    paymentStatus: this.formBuilder.nonNullable.control<PaymentStatus>('PENDING', Validators.required)
  });

  get isEditMode(): boolean {
    return this.expenseId() !== null;
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      return;
    }

    const id = Number(idParam);
    if (Number.isNaN(id)) {
      this.errorMessage.set('Identificador de despesa inválido.');
      return;
    }

    this.expenseId.set(id);
    this.loadExpense(id);
  }

  submit(): void {
    if (this.form.invalid || this.loading()) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const request: MonthlyExpenseRequest = {
      category: raw.category,
      amount: Number(raw.amount),
      dueDate: raw.dueDate,
      paymentStatus: raw.paymentStatus
    };

    this.loading.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    if (this.isEditMode) {
      this.monthlyExpenseService.update(this.expenseId()!, request).subscribe({
        next: () => {
          this.loading.set(false);
          void this.router.navigate(['/monthly-expenses']);
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage.set(resolveApiErrorMessage(error, 'Falha ao salvar despesa.'));
          this.loading.set(false);
        }
      });
      return;
    }

    this.monthlyExpenseService.create(request).subscribe({
      next: (created) => {
        this.sessionExpenses.update((items) => [...items, created]);
        this.resetFormForNextEntry();
        this.successMessage.set('Despesa adicionada. Você pode cadastrar outra ou voltar à lista.');
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage.set(resolveApiErrorMessage(error, 'Falha ao salvar despesa.'));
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

  private resetFormForNextEntry(): void {
    const { dueDate, paymentStatus } = this.form.getRawValue();
    this.form.reset({
      category: 'RENT',
      amount: null,
      dueDate,
      paymentStatus
    });
    this.form.markAsUntouched();
    this.form.markAsPristine();
  }

  private loadExpense(id: number): void {
    this.loading.set(true);
    this.monthlyExpenseService.findById(id).subscribe({
      next: (expense) => {
        this.form.patchValue({
          category: expense.category,
          amount: expense.amount,
          dueDate: expense.dueDate,
          paymentStatus: expense.paymentStatus
        });
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage.set(resolveApiErrorMessage(error, 'Falha ao carregar despesa.'));
        this.loading.set(false);
      }
    });
  }
}
