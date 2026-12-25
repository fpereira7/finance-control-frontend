import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { MonthlySummaryService } from '../../core/services/monthly-summary.service';
import { MonthlySummary } from '../../core/models/monthly-summary.model';
import { resolveApiErrorMessage } from '../../core/utils/api-error.util';

@Component({
  selector: 'app-monthly-summary',
  standalone: true,
  imports: [CurrencyPipe, FormsModule, RouterLink],
  templateUrl: './monthly-summary.component.html',
  styleUrl: './monthly-summary.component.scss'
})
export class MonthlySummaryComponent implements OnInit {
  private readonly monthlySummaryService = inject(MonthlySummaryService);
  private readonly route = inject(ActivatedRoute);
  private request?: Subscription;

  readonly summary = signal<MonthlySummary | null>(null);
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  filterYear = new Date().getFullYear();
  filterMonth = new Date().getMonth() + 1;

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
    const params = this.route.snapshot.queryParamMap;
    const year = Number(params.get('year'));
    const month = Number(params.get('month'));
    if (year >= 1900 && year <= 2100 && month >= 1 && month <= 12) {
      this.filterYear = year;
      this.filterMonth = month;
    }
    this.loadSummary();
  }

  loadSummary(): void {
    this.request?.unsubscribe();
    this.loading.set(true);
    this.errorMessage.set(null);

    this.request = this.monthlySummaryService.getSummary(this.filterYear, this.filterMonth).subscribe({
      next: (summary) => {
        this.summary.set(summary);
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage.set(resolveApiErrorMessage(error, 'Falha ao carregar o resumo do mês.'));
        this.loading.set(false);
      }
    });
  }

  isNegativeBalance(balance: number): boolean {
    return balance < 0;
  }
}
