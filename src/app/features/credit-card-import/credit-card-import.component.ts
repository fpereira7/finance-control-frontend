import { Component, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { CreditCardImportService } from '../../core/services/credit-card-import.service';
import {
  ApiErrorResponse,
  CreditCardImportResponse
} from '../../core/models/credit-card-import.model';

@Component({
  selector: 'app-credit-card-import',
  standalone: true,
  imports: [DatePipe, DecimalPipe],
  templateUrl: './credit-card-import.component.html',
  styleUrl: './credit-card-import.component.scss'
})
export class CreditCardImportComponent {
  private readonly creditCardImportService = inject(CreditCardImportService);

  readonly selectedFile = signal<File | null>(null);
  readonly loading = signal(false);
  readonly result = signal<CreditCardImportResponse | null>(null);
  readonly errorMessage = signal<string | null>(null);

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.selectedFile.set(file);
    this.result.set(null);
    this.errorMessage.set(null);
  }

  clearSelection(input: HTMLInputElement): void {
    input.value = '';
    this.selectedFile.set(null);
    this.result.set(null);
    this.errorMessage.set(null);
  }

  importFile(): void {
    const file = this.selectedFile();
    if (!file || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);
    this.result.set(null);

    this.creditCardImportService.importCsv(file).subscribe({
      next: (response) => {
        this.result.set(response);
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.errorMessage.set(this.resolveErrorMessage(error));
        this.loading.set(false);
      }
    });
  }

  formatBytes(bytes: number): string {
    if (bytes < 1024) {
      return `${bytes} B`;
    }
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  private resolveErrorMessage(error: HttpErrorResponse): string {
    const apiError = error.error as ApiErrorResponse | string | null;
    if (apiError && typeof apiError === 'object' && apiError.message) {
      return apiError.message;
    }
    if (typeof apiError === 'string' && apiError.trim()) {
      return apiError;
    }
    if (error.status === 0) {
      return 'Não foi possível conectar à API. Verifique se o backend está em execução.';
    }
    return 'Falha ao importar o arquivo CSV.';
  }
}
