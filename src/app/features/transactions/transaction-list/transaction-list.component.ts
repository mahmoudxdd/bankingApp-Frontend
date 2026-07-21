import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { TransactionService, Transaction } from '../../../core/services/transaction.service';

@Component({
  selector: 'app-transaction-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './transaction-list.component.html',
  styleUrl: './transaction-list.component.css'
})
export class TransactionListComponent implements OnInit {

  transactions: Transaction[] = [];
  accountId!: number;
  loading = true;
  error = '';

  constructor(
    private transactionService: TransactionService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.accountId = Number(this.route.snapshot.paramMap.get('accountId'));
    this.loadTransactions();
  }

  loadTransactions(): void {
    this.transactionService.getTransactionsByAccount(this.accountId).subscribe({
      next: (transactions) => {
        this.transactions = transactions;
        this.loading = false;
      },
      error: (err) => {
        if (err.status === 403) {
          this.error = 'Accès refusé à ce compte';
        } else {
          this.error = 'Erreur lors du chargement des transactions';
        }
        this.loading = false;
      }
    });
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'COMPLETED': return 'status-completed';
      case 'PENDING':   return 'status-pending';
      case 'FAILED':    return 'status-failed';
      case 'FLAGGED':   return 'status-flagged';
      default:          return '';
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'COMPLETED': return '✅ Complété';
      case 'PENDING':   return '⏳ En attente';
      case 'FAILED':    return '❌ Échoué';
      case 'FLAGGED':   return '🚩 Signalé';
      default:          return status;
    }
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }
}