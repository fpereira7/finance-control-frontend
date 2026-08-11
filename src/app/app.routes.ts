import { Routes } from '@angular/router';
import { CreditCardImportComponent } from './features/credit-card-import/credit-card-import.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'credit-card-imports' },
  { path: 'credit-card-imports', component: CreditCardImportComponent },
  { path: '**', redirectTo: 'credit-card-imports' }
];
