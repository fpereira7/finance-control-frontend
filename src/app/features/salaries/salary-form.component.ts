import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { SalaryService } from '../../core/services/salary.service';
import {
  SALARY_TYPE_OPTIONS,
  Salary,
  SalaryRequest,
  SalaryStatus,
  SalaryType,
  salaryTypeLabel
} from '../../core/models/salary.model';
import { resolveApiErrorMessage } from '../../core/utils/api-error.util';

@Component({
  selector: 'app-salary-form',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, ReactiveFormsModule, RouterLink],
  templateUrl: './salary-form.component.html',
  styleUrl: './salary-form.component.scss'
})
export class SalaryFormComponent implements OnInit {
  private readonly salaryService = inject(SalaryService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly types = SALARY_TYPE_OPTIONS;
  readonly typeLabel = salaryTypeLabel;

  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);
  readonly salaryId = signal<number | null>(null);
  readonly sessionSalaries = signal<Salary[]>([]);

  readonly sessionTotal = computed(() =>
    this.sessionSalaries().reduce((sum, salary) => sum + Number(salary.amount), 0)
  );

  readonly form = this.formBuilder.nonNullable.group({
    type: this.formBuilder.nonNullable.control<SalaryType>('CLT', Validators.required),
    description: this.formBuilder.control<string>(''),
    amount: this.formBuilder.nonNullable.control<number | null>(null, [
      Validators.required,
      Validators.min(0.01)
    ]),
    paymentDate: this.formBuilder.nonNullable.control('', Validators.required),
    status: this.formBuilder.nonNullable.control<SalaryStatus>('PENDING', Validators.required)
  });

  get isEditMode(): boolean {
    return this.salaryId() !== null;
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      return;
    }

    const id = Number(idParam);
    if (Number.isNaN(id)) {
      this.errorMessage.set('Identificador de salário inválido.');
      return;
    }

    this.salaryId.set(id);
    this.loadSalary(id);
  }

  submit(): void {
    if (this.form.invalid || this.loading()) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const request: SalaryRequest = {
      type: raw.type,
      description: raw.description?.trim() ? raw.description.trim() : null,
      amount: Number(raw.amount),
      paymentDate: raw.paymentDate,
      status: raw.status
    };

    this.loading.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    if (this.isEditMode) {
      this.salaryService.update(this.salaryId()!, request).subscribe({
        next: () => {
          this.loading.set(false);
          void this.router.navigate(['/salaries']);
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage.set(resolveApiErrorMessage(error, 'Falha ao salvar salário.'));
          this.loading.set(false);
        }
      });
      return;
    }

    this.salaryService.create(request).subscribe({
      next: (created) => {
        this.sessionSalaries.update((items) => [...items, created]);
        this.resetFormForNextEntry();
        this.successMessage.set('Salário adicionado. Você pode cadastrar outro ou voltar à lista.');
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage.set(resolveApiErrorMessage(error, 'Falha ao salvar salário.'));
        this.loading.set(false);
      }
    });
  }

  statusLabel(status: SalaryStatus): string {
    return status === 'RECEIVED' ? 'Recebido' : 'Pendente';
  }

  private resetFormForNextEntry(): void {
    const { type, paymentDate, status } = this.form.getRawValue();
    this.form.reset({
      type,
      description: '',
      amount: null,
      paymentDate,
      status
    });
    this.form.markAsUntouched();
    this.form.markAsPristine();
  }

  private loadSalary(id: number): void {
    this.loading.set(true);
    this.salaryService.findById(id).subscribe({
      next: (salary) => {
        this.form.patchValue({
          type: salary.type,
          description: salary.description ?? '',
          amount: salary.amount,
          paymentDate: salary.paymentDate,
          status: salary.status
        });
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage.set(resolveApiErrorMessage(error, 'Falha ao carregar salário.'));
        this.loading.set(false);
      }
    });
  }
}
