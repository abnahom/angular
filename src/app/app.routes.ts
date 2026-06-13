import { Routes } from '@angular/router';
import { AuthGuard } from './auth.guard';
import { PendingTransactionGuard } from './pending-transaction.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./login.component').then(m => m.LoginComponent) },
  { path: 'pay', loadComponent: () => import('./components/payment-form.component').then(m => m.PaymentFormComponent), canActivate: [AuthGuard] },
  { path: 'pay/processing', loadComponent: () => import('./components/processing.component').then(m => m.ProcessingComponent), canActivate: [AuthGuard], canDeactivate: [PendingTransactionGuard] },
  { path: 'pay/receipt', loadComponent: () => import('./components/receipt.component').then(m => m.ReceiptComponent), canActivate: [AuthGuard] },
  { path: '', redirectTo: '/pay', pathMatch: 'full' },
  { path: '**', loadComponent: () => import('./not-found.component').then(m => m.NotFoundComponent) }
];