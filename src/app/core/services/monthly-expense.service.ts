import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  MonthlyExpense,
  MonthlyExpenseFilters,
  MonthlyExpenseRequest,
  RecurrenceScope,
  PaymentStatus
} from '../models/monthly-expense.model';

@Injectable({ providedIn: 'root' })
export class MonthlyExpenseService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/monthly-expenses';

  findAll(filters: MonthlyExpenseFilters = {}): Observable<MonthlyExpense[]> {
    let params = new HttpParams();

    if (filters.category) {
      params = params.set('category', filters.category);
    }
    if (filters.status) {
      params = params.set('status', filters.status);
    }
    if (filters.year != null) {
      params = params.set('year', String(filters.year));
    }
    if (filters.month != null) {
      params = params.set('month', String(filters.month));
    }

    return this.http.get<MonthlyExpense[]>(this.baseUrl, { params });
  }

  findById(id: number): Observable<MonthlyExpense> {
    return this.http.get<MonthlyExpense>(`${this.baseUrl}/${id}`);
  }

  create(request: MonthlyExpenseRequest): Observable<MonthlyExpense> {
    return this.http.post<MonthlyExpense>(this.baseUrl, request);
  }

  update(
    id: number,
    request: MonthlyExpenseRequest,
    scope: RecurrenceScope = 'THIS'
  ): Observable<MonthlyExpense> {
    return this.http.put<MonthlyExpense>(`${this.baseUrl}/${id}`, request, { params: { scope } });
  }

  updatePaymentStatus(id: number, paymentStatus: PaymentStatus): Observable<MonthlyExpense> {
    return this.http.patch<MonthlyExpense>(`${this.baseUrl}/${id}/payment-status`, { paymentStatus });
  }

  delete(id: number, scope: RecurrenceScope = 'THIS'): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`, { params: { scope } });
  }
}
