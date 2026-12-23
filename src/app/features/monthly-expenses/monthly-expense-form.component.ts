import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { MonthlyExpenseService } from '../../core/services/monthly-expense.service';
import { RecurringExpenseService } from '../../core/services/recurring-expense.service';
import {
  EXPENSE_CATEGORY_OPTIONS,
  ExpenseCategory,
  MonthlyExpense,
  MonthlyExpenseRequest,
  PaymentStatus,
  RecurrenceScope
} from '../../core/models/monthly-expense.model';
import { resolveApiErrorMessage } from '../../core/utils/api-error.util';

type ExpenseKind = 'ONE_OFF' | 'RECURRING';

@Component({
  selector: 'app-monthly-expense-form',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, ReactiveFormsModule, RouterLink],
  templateUrl: './monthly-expense-form.component.html',
  styleUrl: './monthly-expense-form.component.scss'
})
export class MonthlyExpenseFormComponent implements OnInit {
  private readonly monthlyExpenseService = inject(MonthlyExpenseService);
  private readonly recurringExpenseService = inject(RecurringExpenseService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);
  readonly expenseId = signal<number | null>(null);
  readonly partOfRecurring = signal(false);
  readonly sessionExpenses = signal<MonthlyExpense[]>([]);
  readonly categories = EXPENSE_CATEGORY_OPTIONS;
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

  readonly sessionTotal = computed(() =>
    this.sessionExpenses().reduce((sum, expense) => sum + Number(expense.amount), 0)
  );

  readonly form = this.formBuilder.nonNullable.group({
    kind: this.formBuilder.nonNullable.control<ExpenseKind>('RECURRING'),
    description: this.formBuilder.nonNullable.control('', Validators.maxLength(255)),
    scope: this.formBuilder.nonNullable.control<RecurrenceScope>('THIS'),
    category: this.formBuilder.nonNullable.control<ExpenseCategory>('RENT', Validators.required),
    amount: this.formBuilder.nonNullable.control<number | null>(null, [
      Validators.required,
      Validators.min(0.01)
    ]),
    dueDate: this.formBuilder.nonNullable.control(''),
    paymentStatus: this.formBuilder.nonNullable.control<PaymentStatus>('PENDING'),
    dueDay: this.formBuilder.nonNullable.control<number | null>(10, [
      Validators.min(1),
      Validators.max(31)
    ]),
    startYear: this.formBuilder.nonNullable.control<number>(new Date().getFullYear(), Validators.required),
    startMonth: this.formBuilder.nonNullable.control<number>(new Date().getMonth() + 1, Validators.required),
    hasEnd: this.formBuilder.nonNullable.control(false),
    endYear: this.formBuilder.nonNullable.control<number>(new Date().getFullYear(), Validators.required),
    endMonth: this.formBuilder.nonNullable.control<number>(12, Validators.required)
  });

  get isEditMode(): boolean {
    return this.expenseId() !== null;
  }

  get isRecurring(): boolean {
    return !this.isEditMode && this.form.controls.kind.value === 'RECURRING';
  }

  ngOnInit(): void {
    this.form.controls.kind.valueChanges.subscribe(() => this.applyKindValidators());
    this.applyKindValidators();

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
    this.form.controls.kind.setValue('ONE_OFF');
    this.loadExpense(id);
  }

  submit(): void {
    if (this.form.invalid || this.loading()) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    if (this.isEditMode || !this.isRecurring) {
      this.submitOneOff();
      return;
    }

    const raw = this.form.getRawValue();
    this.recurringExpenseService
      .create({
        description: raw.description.trim() || null,
        category: raw.category,
        amount: Number(raw.amount),
        dueDay: Number(raw.dueDay),
        startMonth: this.toYearMonth(raw.startYear, raw.startMonth),
        endMonth: raw.hasEnd ? this.toYearMonth(raw.endYear, raw.endMonth) : null
      })
      .subscribe({
        next: () => {
          this.resetFormForNextEntry();
          this.successMessage.set(
            'Conta fixa criada. Ela aparece como pendente em cada mês do período. Você pode cadastrar outra ou voltar à lista.'
          );
          this.loading.set(false);
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage.set(resolveApiErrorMessage(error, 'Falha ao salvar despesa fixa.'));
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

  private submitOneOff(): void {
    const raw = this.form.getRawValue();
    const request: MonthlyExpenseRequest = {
      description: raw.description.trim() || null,
      category: raw.category,
      amount: Number(raw.amount),
      dueDate: raw.dueDate,
      paymentStatus: raw.paymentStatus
    };

    if (this.isEditMode) {
      this.monthlyExpenseService.update(this.expenseId()!, request, raw.scope).subscribe({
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

  private applyKindValidators(): void {
    const dueDate = this.form.controls.dueDate;
    const paymentStatus = this.form.controls.paymentStatus;
    const dueDay = this.form.controls.dueDay;

    if (this.isRecurring) {
      dueDate.clearValidators();
      paymentStatus.clearValidators();
      dueDay.setValidators([Validators.required, Validators.min(1), Validators.max(31)]);
    } else {
      dueDate.setValidators(Validators.required);
      paymentStatus.setValidators(Validators.required);
      dueDay.clearValidators();
    }

    dueDate.updateValueAndValidity({ emitEvent: false });
    paymentStatus.updateValueAndValidity({ emitEvent: false });
    dueDay.updateValueAndValidity({ emitEvent: false });
  }

  private toYearMonth(year: number, month: number): string {
    return `${year}-${String(month).padStart(2, '0')}`;
  }

  private resetFormForNextEntry(): void {
    const current = this.form.getRawValue();
    this.form.reset({
      kind: current.kind,
      hasEnd: current.hasEnd,
      category: 'RENT',
      amount: null,
      dueDate: current.dueDate,
      paymentStatus: 'PENDING',
      dueDay: current.dueDay ?? 10,
      startYear: current.startYear,
      startMonth: current.startMonth,
      endYear: current.endYear,
      endMonth: current.endMonth
    });
    this.applyKindValidators();
    this.form.markAsUntouched();
    this.form.markAsPristine();
  }

  private loadExpense(id: number): void {
    this.loading.set(true);
    this.monthlyExpenseService.findById(id).subscribe({
      next: (expense) => {
        this.form.patchValue({
          kind: 'ONE_OFF',
          description: expense.description ?? '',
          category: expense.category,
          amount: expense.amount,
          dueDate: expense.dueDate,
          paymentStatus: expense.paymentStatus
        });
        this.partOfRecurring.set(expense.recurringExpenseId !== null);
        this.applyKindValidators();
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage.set(resolveApiErrorMessage(error, 'Falha ao carregar despesa.'));
        this.loading.set(false);
      }
    });
  }
}
