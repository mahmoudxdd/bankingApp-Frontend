import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface UserDto {
  id: number;
  email: string;
  firstname: string;
  lastname: string;
  role: string;
  active: boolean;
  createAt: string;
}

export interface Transaction {
  idTransaction: number;
  amount: number;
  status: string;
  createAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {

  private apiUrl = 'http://localhost:8082/banking/admin';

  constructor(private http: HttpClient) {}

  getAllUsers(): Observable<UserDto[]> {
    return this.http.get<UserDto[]>(`${this.apiUrl}/users`);
  }

  toggleUserStatus(userId: number): Observable<UserDto> {
    return this.http.put<UserDto>(
      `${this.apiUrl}/users/${userId}/toggle`,
      {}
    );
  }

  getAllTransactions(): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(
      `${this.apiUrl}/transactions`
    );
  }
}