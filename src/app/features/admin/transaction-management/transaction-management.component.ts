import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

import {
  AdminService,
  Transaction
} from '../../../core/services/admin.service';

import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-transaction-management',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './transaction-management.component.html',
  styleUrl: './transaction-management.component.css'
})
export class TransactionManagementComponent implements OnInit {

  transactions: Transaction[] = [];

  loading = true;
  error = '';

  constructor(
    private adminService: AdminService,
    private authService: AuthService,
    public router: Router
  ) {}

  ngOnInit(): void {

    const user = this.authService.getUser();

    if (!user || user.role !== 'ADMIN') {
      this.router.navigate(['/dashboard']);
      return;
    }

    this.loadTransactions();
  }

  loadTransactions(): void {

    this.loading = true;
    this.error = '';

    this.adminService.getAllTransactions().subscribe({

      next: (transactions) => {

        this.transactions = [...transactions].sort(
          (a, b) =>
            new Date(b.createAt).getTime() -
            new Date(a.createAt).getTime()
        );

        this.loading = false;
      },

      error: (error) => {

        console.error(
          'Erreur lors du chargement des transactions :',
          error
        );

        this.error =
          'Impossible de charger les transactions.';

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
}