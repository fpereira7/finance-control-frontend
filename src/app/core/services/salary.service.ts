import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Salary, SalaryFilters, SalaryRequest } from '../models/salary.model';

@Injectable({ providedIn: 'root' })
export class SalaryService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/salaries';

  findAll(filters: SalaryFilters = {}): Observable<Salary[]> {
    let params = new HttpParams();

    if (filters.type) {
      params = params.set('type', filters.type);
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

    return this.http.get<Salary[]>(this.baseUrl, { params });
  }

  findById(id: number): Observable<Salary> {
    return this.http.get<Salary>(`${this.baseUrl}/${id}`);
  }

  create(request: SalaryRequest): Observable<Salary> {
    return this.http.post<Salary>(this.baseUrl, request);
  }

  update(id: number, request: SalaryRequest): Observable<Salary> {
    return this.http.put<Salary>(`${this.baseUrl}/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
