import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { AccountService, Account } from '../../../core/services/account.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {

  user: any = null;

  accounts: Account[] = [];
  totalBalance: number = 0;
  loading = true;
  error = '';
  today = new Date();

  constructor(
    private accountService: AccountService,
    private authService: AuthService,
    private router: Router
    
  ) {}

  ngOnInit(): void {
    this.user = this.authService.getUser();

    if (!this.user) {
      this.router.navigate(['/login']);
      return;
    }

    this.loadAccounts();
  }

 loadAccounts(): void {
  this.loading = true;
  this.error = '';

  this.accountService.getMyAccounts().subscribe({
    next: (response) => {
      console.log('Accounts response:', response);
      console.log('Is array:', Array.isArray(response));

      if (!Array.isArray(response)) {
        this.accounts = [];
        this.totalBalance = 0;
        this.error = 'Format de réponse des comptes invalide';
        this.loading = false;
        return;
      }

      this.accounts = response;

      this.totalBalance = this.accounts.reduce(
        (sum, account) => {
          const balance = Number(account.balance);

          return sum + (Number.isNaN(balance) ? 0 : balance);
        },
        0
      );

      this.loading = false;
    },

    error: (err) => {
  console.error('Accounts loading error:', err);
  console.error('Status:', err.status);
  console.error('Message:', err.message);
  console.error('Error body:', err.error);
  console.error('Error text:', err.error?.text);

  this.accounts = [];
  this.totalBalance = 0;
  this.error = 'Erreur lors du chargement des comptes';
  this.loading = false;
}
  });
}

  getInitial(): string {
    return this.user?.firstname
      ? this.user.firstname.charAt(0).toUpperCase()
      : 'U';
  }

  getAccountIcon(type: string): string {
    switch (type) {
      case 'COURANT':
        return '🏦';
      case 'EPARGNE':
        return '💰';
      case 'DEVISE':
        return '💱';
      default:
        return '💳';
    }
  }

  logout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.authService.clearTokens();
        this.router.navigate(['/login']);
      },
      error: () => {
        this.authService.clearTokens();
        this.router.navigate(['/login']);
      }
    });
  }
  viewTransactions(accountId: number): void {
  this.router.navigate(['/transactions', accountId]);
}
goToTransfer(sourceAccountNumber?: string): void {
  if (sourceAccountNumber) {
    this.router.navigate(['/transfer'], {
      queryParams: {
        source: sourceAccountNumber
      }
    });
    return;
  }

  this.router.navigate(['/transfer']);
}

goToFirstAccountTransactions(): void {
  if (this.accounts.length === 0) {
    this.error = 'Aucun compte disponible';
    return;
  }

  this.viewTransactions(this.accounts[0].idAccount);
}
}