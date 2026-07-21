import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Transaction {
  idTransaction: number;
  amount: number;
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'FLAGGED';
  createAt: string;
}

@Injectable({ providedIn: 'root' })
export class TransactionService {

  private apiUrl = 'http://localhost:8082/banking/transaction';

  constructor(private http: HttpClient) {}

  getTransactionsByAccount(accountId: number): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(`${this.apiUrl}/account/${accountId}`);
  }
}