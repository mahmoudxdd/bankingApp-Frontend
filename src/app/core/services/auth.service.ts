import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {

  private apiUrl = 'http://localhost:8082/banking/auth';

  constructor(private http: HttpClient) {}

  login(email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, { email, password });
  }

  verifyOtp(email: string, otp: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/verify-otp`, { email, otp });
  }

  register(firstname: string,lastname: string,email: string,password: string): Observable<any> 
  {
  return this.http.post(`${this.apiUrl}/register`, {
    email,
    firstname,
    lastname,
    password,
    role: 'CLIENT',
    active: true,
    createAt: new Date().toISOString(),
    passwordLastChanged: new Date().toISOString()
  });
}

  refresh(): Observable<any> {
    return this.http.post(`${this.apiUrl}/refresh`, {
      refreshToken: this.getRefreshToken()
    });
  }

  logout(): Observable<any> {
    return this.http.post(`${this.apiUrl}/logout`, {
      refreshToken: this.getRefreshToken()
    });
  }

  setTokens(accessToken: string, refreshToken: string): void {
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
  }

  getAccessToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  getRefreshToken(): string | null {
    return localStorage.getItem('refreshToken');
  }

  setEmail(email: string): void {
    localStorage.setItem('userEmail', email);
  }

  getEmail(): string | null {
    return localStorage.getItem('userEmail');
  }

  isLoggedIn(): boolean {
    return this.getAccessToken() !== null;
  }

  clearTokens(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('userEmail');
  }
}