import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { RecurringExpense, RecurringExpenseRequest } from '../models/recurring-expense.model';

@Injectable({ providedIn: 'root' })
export class RecurringExpenseService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/recurring-expenses';

  findAll(): Observable<RecurringExpense[]> {
    return this.http.get<RecurringExpense[]>(this.baseUrl);
  }

  create(request: RecurringExpenseRequest): Observable<RecurringExpense> {
    return this.http.post<RecurringExpense>(this.baseUrl, request);
  }

  changeEnd(id: number, endMonth: string | null): Observable<RecurringExpense> {
    return this.http.patch<RecurringExpense>(`${this.baseUrl}/${id}/end`, { endMonth });
  }
}
