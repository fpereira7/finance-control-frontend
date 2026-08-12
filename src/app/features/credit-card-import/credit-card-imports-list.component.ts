import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { CreditCardImportService } from '../../core/services/credit-card-import.service';
import { CreditCardImportSummary } from '../../core/models/credit-card-import.model';
import { resolveApiErrorMessage } from '../../core/utils/api-error.util';

@Component({
  selector: 'app-credit-card-imports-list',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, DecimalPipe, RouterLink],
  templateUrl: './credit-card-imports-list.component.html',
  styleUrl: './credit-card-imports-list.component.scss'
})
export class CreditCardImportsListComponent implements OnInit {
  private readonly creditCardImportService = inject(CreditCardImportService);
  private readonly route = inject(ActivatedRoute);

  readonly imports = signal<CreditCardImportSummary[]>([]);
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  year = new Date().getFullYear();
  month = new Date().getMonth() + 1;

  readonly months = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  ngOnInit(): void {
    const yearParam = this.route.snapshot.queryParamMap.get('year');
    const monthParam = this.route.snapshot.queryParamMap.get('month');

    if (yearParam) {
      this.year = Number(yearParam);
    }
    if (monthParam) {
      this.month = Number(monthParam);
    }

    this.loadImports();
  }

  loadImports(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.creditCardImportService.findByMonth(this.year, this.month).subscribe({
      next: (imports) => {
        this.imports.set(imports);
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage.set(resolveApiErrorMessage(error, 'Falha ao carregar faturas importadas.'));
        this.loading.set(false);
      }
    });
  }

  monthLabel(): string {
    return this.months[this.month - 1] ?? String(this.month);
  }
}
