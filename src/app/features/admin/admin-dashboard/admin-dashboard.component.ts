import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

import {
  AdminService,
  Transaction
} from '../../../core/services/admin.service';

import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent implements OnInit {

  transactions: Transaction[] = [];

  totalUsers = 0;
  totalTransactions = 0;
  completedTransactions = 0;
  flaggedTransactions = 0;

  loading = true;
  error = '';

  user: any = null;

  constructor(
    private adminService: AdminService,
    private authService: AuthService,
    public router: Router
  ) {}

  ngOnInit(): void {

    this.user = this.authService.getUser();

    if (!this.user || this.user.role !== 'ADMIN') {
      this.router.navigate(['/dashboard']);
      return;
    }

    this.loadData();
  }

  loadData(): void {

    this.error = '';

    this.adminService.getAllUsers().subscribe({
      next: (users) => {
        this.totalUsers = users.length;
      },

      error: (error) => {
        console.error('Erreur utilisateurs :', error);
        this.error = 'Impossible de charger les utilisateurs.';
      }
    });

    this.adminService.getAllTransactions().subscribe({

      next: (transactions) => {

        this.totalTransactions = transactions.length;

        this.completedTransactions = transactions.filter(
          transaction => transaction.status === 'COMPLETED'
        ).length;

        this.flaggedTransactions = transactions.filter(
          transaction => transaction.status === 'FLAGGED'
        ).length;

        this.transactions = [...transactions]
          .sort(
            (a, b) =>
              new Date(b.createAt).getTime() -
              new Date(a.createAt).getTime()
          )
          .slice(0, 5);

        this.loading = false;
      },

      error: (error) => {

        console.error('Erreur transactions :', error);

        this.error = 'Impossible de charger les transactions.';
        this.loading = false;
      }
    });
  }

  getStatusClass(status: string): string {

    switch (status) {

      case 'COMPLETED':
        return 'status-completed';

      case 'PENDING':
        return 'status-pending';

      case 'FAILED':
        return 'status-failed';

      case 'FLAGGED':
        return 'status-flagged';

      default:
        return '';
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