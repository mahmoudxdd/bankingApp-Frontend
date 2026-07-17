import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface AuthenticatedUser {
  idUser: number;
  firstname: string;
  lastname: string;
  email: string;
  role: string;
}

export interface OtpResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = 'http://localhost:8082/banking/auth';

  constructor(private http: HttpClient) {}

  login(email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, {
      email,
      password
    });
  }

  verifyOtp(email: string, otp: string): Observable<OtpResponse> {
    return this.http.post<OtpResponse>(
      `${this.apiUrl}/verify-otp`,
      {
        email,
        otp
      }
    );
  }

  getCurrentUser(): Observable<AuthenticatedUser> {
    return this.http.get<AuthenticatedUser>(
      `${this.apiUrl}/me`
    );
  }

  register(
    firstname: string,
    lastname: string,
    email: string,
    password: string
  ): Observable<any> {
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

  setUser(user: AuthenticatedUser): void {
    localStorage.setItem('user', JSON.stringify(user));
  }

  getUser(): AuthenticatedUser | null {
    const user = localStorage.getItem('user');

    if (!user) {
      return null;
    }

    try {
      return JSON.parse(user) as AuthenticatedUser;
    } catch {
      localStorage.removeItem('user');
      return null;
    }
  }

  isLoggedIn(): boolean {
    return this.getAccessToken() !== null;
  }

  clearTokens(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('user');
  }
}