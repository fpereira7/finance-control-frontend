import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { CreditCardImportService } from '../../core/services/credit-card-import.service';
import { CreditCardImportDetail } from '../../core/models/credit-card-import.model';
import { resolveApiErrorMessage } from '../../core/utils/api-error.util';

@Component({
  selector: 'app-credit-card-import-detail',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, DecimalPipe, RouterLink],
  templateUrl: './credit-card-import-detail.component.html',
  styleUrl: './credit-card-import-detail.component.scss'
})
export class CreditCardImportDetailComponent implements OnInit {
  private readonly creditCardImportService = inject(CreditCardImportService);
  private readonly route = inject(ActivatedRoute);

  readonly detail = signal<CreditCardImportDetail | null>(null);
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    const id = Number(idParam);

    if (!idParam || Number.isNaN(id)) {
      this.errorMessage.set('Identificador de fatura inválido.');
      return;
    }

    this.loadDetail(id);
  }

  private loadDetail(id: number): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.creditCardImportService.findById(id).subscribe({
      next: (detail) => {
        this.detail.set(detail);
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage.set(resolveApiErrorMessage(error, 'Falha ao carregar detalhe da fatura.'));
        this.loading.set(false);
      }
    });
  }
}
