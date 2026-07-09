import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css']
})
export class SignupComponent {
  firstname = '';
  lastname = '';
  email = '';
  password = '';

  loading = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onSignup(): void {
  this.loading = true;
  this.errorMessage = '';
  this.successMessage = '';

  this.authService.register(
    this.firstname,
    this.lastname,
    this.email,
    this.password
  ).subscribe({
    next: () => {
      this.loading = false;
      this.successMessage = 'Compte créé avec succès';

      setTimeout(() => {
        this.router.navigate(['/login']);
      }, 1000);
    },
    error: (err) => {
      console.log('Signup error:', err.error);
      this.loading = false;
      this.errorMessage = 'Erreur lors de la création du compte';
    }
  });
}
}