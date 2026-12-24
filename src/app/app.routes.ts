import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';
import { LoginComponent } from './features/auth/login.component';
import { RegisterComponent } from './features/auth/register.component';
import { CreditCardImportComponent } from './features/credit-card-import/credit-card-import.component';
import { CreditCardImportsListComponent } from './features/credit-card-import/credit-card-imports-list.component';
import { CreditCardImportDetailComponent } from './features/credit-card-import/credit-card-import-detail.component';
import { SalariesListComponent } from './features/salaries/salaries-list.component';
import { SalaryFormComponent } from './features/salaries/salary-form.component';
import { MonthlyExpensesListComponent } from './features/monthly-expenses/monthly-expenses-list.component';
import { MonthlyExpenseFormComponent } from './features/monthly-expenses/monthly-expense-form.component';
import { RecurringExpensesListComponent } from './features/recurring-expenses/recurring-expenses-list.component';
import { MonthlySummaryComponent } from './features/monthly-summary/monthly-summary.component';
import { AnnualSummaryComponent } from './features/annual-summary/annual-summary.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent, canActivate: [guestGuard] },
  { path: 'register', component: RegisterComponent, canActivate: [guestGuard] },
  { path: '', pathMatch: 'full', redirectTo: 'summary' },
  { path: 'summary', component: MonthlySummaryComponent, canActivate: [authGuard] },
  { path: 'annual-summary', component: AnnualSummaryComponent, canActivate: [authGuard] },
  { path: 'credit-card-imports', component: CreditCardImportComponent, canActivate: [authGuard] },
  {
    path: 'credit-card-imports/month',
    component: CreditCardImportsListComponent,
    canActivate: [authGuard]
  },
  {
    path: 'credit-card-imports/:id/view',
    component: CreditCardImportDetailComponent,
    canActivate: [authGuard]
  },
  { path: 'salaries', component: SalariesListComponent, canActivate: [authGuard] },
  { path: 'salaries/new', component: SalaryFormComponent, canActivate: [authGuard] },
  { path: 'salaries/:id/edit', component: SalaryFormComponent, canActivate: [authGuard] },
  {
    path: 'monthly-expenses',
    component: MonthlyExpensesListComponent,
    canActivate: [authGuard]
  },
  {
    path: 'monthly-expenses/new',
    component: MonthlyExpenseFormComponent,
    canActivate: [authGuard]
  },
  {
    path: 'monthly-expenses/:id/edit',
    component: MonthlyExpenseFormComponent,
    canActivate: [authGuard]
  },
  {
    path: 'recurring-expenses',
    component: RecurringExpensesListComponent,
    canActivate: [authGuard]
  },
  { path: '**', redirectTo: 'summary' }
];
