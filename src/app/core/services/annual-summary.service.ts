import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AnnualSummary } from '../models/annual-summary.model';
import { ExpenseCategory } from '../models/monthly-expense.model';

@Injectable({ providedIn: 'root' })
export class AnnualSummaryService {
  private readonly http = inject(HttpClient);

  getSummary(year: number): Observable<AnnualSummary> {
    const params = new HttpParams().set('year', String(year));
    return this.http.get<AnnualSummary>('/api/annual-summary', { params });
  }

  /** Applies to every transaction of the merchant, past and future. */
  setMerchantCategory(merchantKey: string, category: ExpenseCategory): Observable<void> {
    return this.http.put<void>('/api/card-category-rules', { merchantKey, category });
  }
}
