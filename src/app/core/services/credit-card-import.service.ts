import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  CreditCardImportDetail,
  CreditCardImportResponse,
  CreditCardImportSummary
} from '../models/credit-card-import.model';

@Injectable({ providedIn: 'root' })
export class CreditCardImportService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/credit-card-imports';

  importCsv(file: File): Observable<CreditCardImportResponse> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<CreditCardImportResponse>(this.baseUrl, formData);
  }

  findByMonth(year: number, month: number): Observable<CreditCardImportSummary[]> {
    const params = new HttpParams()
      .set('year', String(year))
      .set('month', String(month));
    return this.http.get<CreditCardImportSummary[]>(this.baseUrl, { params });
  }

  findById(id: number): Observable<CreditCardImportDetail> {
    return this.http.get<CreditCardImportDetail>(`${this.baseUrl}/${id}`);
  }
}
