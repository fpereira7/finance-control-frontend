import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { SalaryService } from '../../core/services/salary.service';
import {
  SALARY_TYPE_OPTIONS,
  Salary,
  SalaryStatus,
  SalaryType,
  salaryTypeLabel
} from '../../core/models/salary.model';
import { resolveApiErrorMessage } from '../../core/utils/api-error.util';

@Component({
  selector: 'app-salaries-list',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, FormsModule, RouterLink],
  templateUrl: './salaries-list.component.html',
  styleUrl: './salaries-list.component.scss'
})
export class SalariesListComponent implements OnInit {
  private readonly salaryService = inject(SalaryService);

  readonly salaries = signal<Salary[]>([]);
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  filterYear: number | null = new Date().getFullYear();
  filterMonth: number | null = new Date().getMonth() + 1;
  filterType: SalaryType | '' = '';
  filterStatus: SalaryStatus | '' = '';

  readonly types = SALARY_TYPE_OPTIONS;
  readonly typeLabel = salaryTypeLabel;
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
    this.loadSalaries();
  }

  loadSalaries(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.salaryService
      .findAll({
        year: this.filterYear,
        month: this.filterMonth,
        type: this.filterType,
        status: this.filterStatus
      })
      .subscribe({
        next: (salaries) => {
          this.salaries.set(salaries);
          this.loading.set(false);
        },
        error: (error: HttpErrorResponse) => {
          this.errorMessage.set(resolveApiErrorMessage(error, 'Falha ao carregar salários.'));
          this.loading.set(false);
        }
      });
  }

  clearFilters(): void {
    this.filterYear = new Date().getFullYear();
    this.filterMonth = new Date().getMonth() + 1;
    this.filterType = '';
    this.filterStatus = '';
    this.loadSalaries();
  }

  markAsReceived(salary: Salary): void {
    if (salary.status === 'RECEIVED' || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.salaryService
      .update(salary.id, {
        type: salary.type,
        description: salary.description,
        amount: salary.amount,
        paymentDate: salary.paymentDate,
        status: 'RECEIVED'
      })
      .subscribe({
        next: () => this.loadSalaries(),
        error: (error: HttpErrorResponse) => {
          this.errorMessage.set(resolveApiErrorMessage(error, 'Falha ao atualizar status.'));
          this.loading.set(false);
        }
      });
  }

  deleteSalary(salary: Salary): void {
    const label = salary.description || `${salary.type} ${salary.paymentDate}`;
    if (!confirm(`Excluir o salário "${label}"?`)) {
      return;
    }

    this.loading.set(true);
    this.salaryService.delete(salary.id).subscribe({
      next: () => this.loadSalaries(),
      error: (error: HttpErrorResponse) => {
        this.errorMessage.set(resolveApiErrorMessage(error, 'Falha ao excluir salário.'));
        this.loading.set(false);
      }
    });
  }

  statusLabel(status: SalaryStatus): string {
    return status === 'RECEIVED' ? 'Recebido' : 'Pendente';
  }
}
