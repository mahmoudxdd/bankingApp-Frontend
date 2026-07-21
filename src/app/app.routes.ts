import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';
import { SignupComponent } from './features/auth/signup/signup.component';
import { VerifyOtpComponent } from './features/auth/verify-otp/verify-otp.component';
import { DashboardComponent } from './features/dashboard/dashboard/dashboard.component';
import { TransactionListComponent } from './features/transactions/transaction-list/transaction-list.component';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  { path: 'login', component: LoginComponent },
  { path: 'signup', component: SignupComponent },
  { path: 'verify-otp', component: VerifyOtpComponent },

  { path: 'dashboard', component: DashboardComponent },
  { path: 'transactions/:accountId', component: TransactionListComponent },
  { path: '**', redirectTo: 'login' }

  
];