import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { MonthlySummary } from '../models/monthly-summary.model';

@Injectable({ providedIn: 'root' })
export class MonthlySummaryService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/monthly-summary';

  getSummary(year: number, month: number): Observable<MonthlySummary> {
    const params = new HttpParams()
      .set('year', String(year))
      .set('month', String(month));

    return this.http.get<MonthlySummary>(this.baseUrl, { params });
  }
}
