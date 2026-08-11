import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CreditCardImportResponse } from '../models/credit-card-import.model';

@Injectable({ providedIn: 'root' })
export class CreditCardImportService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/credit-card-imports';

  importCsv(file: File): Observable<CreditCardImportResponse> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<CreditCardImportResponse>(this.baseUrl, formData);
  }
}
