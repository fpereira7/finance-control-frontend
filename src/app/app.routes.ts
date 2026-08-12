import { Routes } from '@angular/router';
import { CreditCardImportComponent } from './features/credit-card-import/credit-card-import.component';
import { CreditCardImportsListComponent } from './features/credit-card-import/credit-card-imports-list.component';
import { CreditCardImportDetailComponent } from './features/credit-card-import/credit-card-import-detail.component';
import { SalariesListComponent } from './features/salaries/salaries-list.component';
import { SalaryFormComponent } from './features/salaries/salary-form.component';
import { MonthlyExpensesListComponent } from './features/monthly-expenses/monthly-expenses-list.component';
import { MonthlyExpenseFormComponent } from './features/monthly-expenses/monthly-expense-form.component';
import { MonthlySummaryComponent } from './features/monthly-summary/monthly-summary.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'summary' },
  { path: 'summary', component: MonthlySummaryComponent },
  { path: 'credit-card-imports', component: CreditCardImportComponent },
  { path: 'credit-card-imports/month', component: CreditCardImportsListComponent },
  { path: 'credit-card-imports/:id/view', component: CreditCardImportDetailComponent },
  { path: 'salaries', component: SalariesListComponent },
  { path: 'salaries/new', component: SalaryFormComponent },
  { path: 'salaries/:id/edit', component: SalaryFormComponent },
  { path: 'monthly-expenses', component: MonthlyExpensesListComponent },
  { path: 'monthly-expenses/new', component: MonthlyExpenseFormComponent },
  { path: 'monthly-expenses/:id/edit', component: MonthlyExpenseFormComponent },
  { path: '**', redirectTo: 'summary' }
];
