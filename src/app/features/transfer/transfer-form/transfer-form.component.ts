import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { TransactionService } from '../../../core/services/transaction.service';
import { AccountService, Account } from '../../../core/services/account.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-transfer-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './transfer-form.component.html',
  styleUrl: './transfer-form.component.css'
})
export class TransferFormComponent implements OnInit {

  // étapes du formulaire
  step: 'form' | 'otp' | 'success' = 'form';

  // données du formulaire
  sourceAccountNumber = '';
  destinationAccountNumber = '';
  amount: number = 0;
  otp = '';
  transferToken = '';

  // données
  myAccounts: Account[] = [];
  loading = false;
  error = '';
  successMessage = '';
  successStatus = '';

  constructor(
    private transactionService: TransactionService,
    private accountService: AccountService,
    private router: Router,
    private route: ActivatedRoute  
  ) {}

  ngOnInit(): void {
  this.loadMyAccounts();

  // pré-remplit le compte source si passé en queryParam
  this.route.queryParams.subscribe(params => {
    if (params['source']) {
      this.sourceAccountNumber = params['source'];
    }
  });
}

  loadMyAccounts(): void {
    this.accountService.getMyAccounts().subscribe({
      next: (accounts) => {
        this.myAccounts = accounts;
        if (accounts.length > 0) {
          this.sourceAccountNumber = accounts[0].accountNumber;
        }
      },
      error: () => {
        this.error = 'Erreur lors du chargement de vos comptes';
      }
    });
  }

  // étape 1 — initier le virement
  initiateTransfer(): void {
    this.error = '';

    if (!this.sourceAccountNumber || !this.destinationAccountNumber || this.amount <= 0) {
      this.error = 'Veuillez remplir tous les champs correctement';
      return;
    }

    if (this.sourceAccountNumber === this.destinationAccountNumber) {
      this.error = 'Le compte source et destination ne peuvent pas être identiques';
      return;
    }

    this.loading = true;

    this.transactionService.initiateTransfer({
      sourceAccountNumber: this.sourceAccountNumber,
      destinationAccountNumber: this.destinationAccountNumber,
      amount: this.amount
    }).subscribe({
      next: (response) => {
        this.loading = false;
        this.transferToken = response.transactionId;
        this.step = 'otp';
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.error || 'Erreur lors de l\'initiation du virement';
      }
    });
  }

 confirmTransfer(): void {
  this.error = '';

  const cleanOtp = String(this.otp)
    .trim()
    .replace(/\D/g, '');

  if (cleanOtp.length !== 6) {
    this.error = 'Veuillez entrer un code OTP valide de 6 chiffres';
    return;
  }

  if (!this.transferToken) {
    this.error =
      'Token de virement absent. Veuillez recommencer le virement.';
    return;
  }

  this.loading = true;

  console.log('OTP envoyé :', cleanOtp);
  console.log('Transfer token :', this.transferToken);

  this.transactionService
    .confirmTransfer(this.transferToken, cleanOtp)
    .subscribe({
      next: (response) => {
        this.loading = false;
        this.successMessage = response.message;
        this.successStatus = response.status;
        this.step = 'success';
      },

      error: (err) => {
  this.loading = false;

  console.error('Erreur complète :', err);
  console.error('Status :', err.status);
  console.error(
    'Body JSON :',
    JSON.stringify(err.error, null, 2)
  );

  this.error =
    err.error?.message ||
    err.error?.error ||
    err.error?.detail ||
    'Erreur lors de la confirmation du virement';
}
    });
}

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }

  newTransfer(): void {
    this.step = 'form';
    this.otp = '';
    this.transferToken = '';
    this.destinationAccountNumber = '';
    this.amount = 0;
    this.error = '';
    this.successMessage = '';
  }
}