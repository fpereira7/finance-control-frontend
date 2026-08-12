import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  MonthlyExpense,
  MonthlyExpenseFilters,
  MonthlyExpenseRequest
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

  update(id: number, request: MonthlyExpenseRequest): Observable<MonthlyExpense> {
    return this.http.put<MonthlyExpense>(`${this.baseUrl}/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
