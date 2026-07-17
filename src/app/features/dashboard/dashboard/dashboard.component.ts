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
    this.accountService.getMyAccounts().subscribe({
      next: (accounts) => {
        this.accounts = accounts;
        this.totalBalance = accounts.reduce(
          (sum, acc) => sum + acc.balance,
          0
        );
        this.loading = false;
      },
      error: () => {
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
}