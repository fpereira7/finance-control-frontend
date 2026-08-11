import { Routes } from '@angular/router';
import { CreditCardImportComponent } from './features/credit-card-import/credit-card-import.component';
import { SalariesListComponent } from './features/salaries/salaries-list.component';
import { SalaryFormComponent } from './features/salaries/salary-form.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'credit-card-imports' },
  { path: 'credit-card-imports', component: CreditCardImportComponent },
  { path: 'salaries', component: SalariesListComponent },
  { path: 'salaries/new', component: SalaryFormComponent },
  { path: 'salaries/:id/edit', component: SalaryFormComponent },
  { path: '**', redirectTo: 'credit-card-imports' }
];
