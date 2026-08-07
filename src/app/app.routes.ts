import { Routes } from '@angular/router';

import { LoginComponent } from './features/auth/login/login.component';
import { SignupComponent } from './features/auth/signup/signup.component';
import { VerifyOtpComponent } from './features/auth/verify-otp/verify-otp.component';
import { DashboardComponent } from './features/dashboard/dashboard/dashboard.component';
import { TransactionListComponent } from './features/transactions/transaction-list/transaction-list.component';
import { TransferFormComponent } from './features/transfer/transfer-form/transfer-form.component';
import { AdminDashboardComponent } from './features/admin/admin-dashboard/admin-dashboard.component';
import { UserManagementComponent } from './features/admin/user-management/user-management.component';
import { TransactionManagementComponent } from './features/admin/transaction-management/transaction-management.component';
export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    component: LoginComponent
  },
  {
    path: 'signup',
    component: SignupComponent
  },
  {
    path: 'verify-otp',
    component: VerifyOtpComponent
  },
  {
    path: 'dashboard',
    component: DashboardComponent
  },
  {
    path: 'transactions/:accountId',
    component: TransactionListComponent
  },
  {
    path: 'transfer',
    component: TransferFormComponent
  },
  { path: 'admin', component: AdminDashboardComponent },

  { path: 'admin/users', component: UserManagementComponent },

  {
  path: 'admin/transactions',
  component: TransactionManagementComponent
},
  {
    path: '**',
    redirectTo: 'login'
  }
];