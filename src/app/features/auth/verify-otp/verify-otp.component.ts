import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-verify-otp',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './verify-otp.component.html',
  styleUrls: ['./verify-otp.component.css']
})
export class VerifyOtpComponent {

  otp = '';
  errorMessage = '';
  loading = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    if (!this.authService.getEmail()) {
      this.router.navigate(['/login']);
    }
  }

  onVerify(): void {
    this.loading = true;
    this.errorMessage = '';

    const email = this.authService.getEmail();

    if (!email) {
      this.loading = false;
      this.router.navigate(['/login']);
      return;
    }

    this.authService.verifyOtp(email, this.otp).subscribe({
      next: (response) => {

        this.authService.setTokens(
          response.accessToken,
          response.refreshToken
        );

        this.authService.getCurrentUser().subscribe({
          next: (user) => {

            this.authService.setUser(user);

            this.loading = false;

            if (user.role === 'ADMIN') {
              this.router.navigate(['/admin']);
            } else {
              this.router.navigate(['/dashboard']);
            }
          },

          error: (error) => {
            console.error('User retrieval error:', error);

            this.loading = false;
            this.errorMessage =
              'Impossible de récupérer les informations utilisateur.';
          }
        });
      },

      error: (error) => {
        console.error('OTP verification error:', error);

        this.loading = false;
        this.errorMessage = 'Code OTP invalide ou expiré';
      }
    });
  }
}