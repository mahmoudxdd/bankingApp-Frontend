import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Transaction {
  idTransaction: number;
  amount: number;
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'FLAGGED';
  createAt: string;
}
export interface TransferResponse {
  message: string;
  status: string;
  transactionId: string;
}
export interface TransferRequest {
  sourceAccountNumber: string;
  destinationAccountNumber: string;
  amount: number;
}


@Injectable({ providedIn: 'root' })
export class TransactionService {

  private apiUrl = 'http://localhost:8082/banking/transaction';

  constructor(private http: HttpClient) {}

  getTransactionsByAccount(accountId: number): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(`${this.apiUrl}/account/${accountId}`);
  }
  initiateTransfer(request: TransferRequest): Observable<TransferResponse> {
    return this.http.post<TransferResponse>(`${this.apiUrl}/transfer/initiate`, request);
  }

  confirmTransfer(transferToken: string, otp: string): Observable<TransferResponse> {
    return this.http.post<TransferResponse>(`${this.apiUrl}/transfer/confirm`, {
      transferToken,
      otp
    });
  }
}