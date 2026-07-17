import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Account {
  idAccount: number;
  accountNumber: string;
  balance: number;
  type: 'COURANT' | 'EPARGNE' | 'DEVISE';
  creationDate: string;
}

@Injectable({ providedIn: 'root' })
export class AccountService {

  private apiUrl = 'http://localhost:8082/banking/account';

  constructor(private http: HttpClient) {}

  getMyAccounts(): Observable<Account[]> {
    return this.http.get<Account[]>(`${this.apiUrl}/my-accounts`);
  }
}