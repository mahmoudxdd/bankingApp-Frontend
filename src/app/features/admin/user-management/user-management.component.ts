import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

import {
  AdminService,
  UserDto
} from '../../../core/services/admin.service';

import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './user-management.component.html',
  styleUrl: './user-management.component.css'
})
export class UserManagementComponent implements OnInit {

  users: UserDto[] = [];

  loading = true;
  error = '';

  togglingId: number | null = null;

  constructor(
    private adminService: AdminService,
    private authService: AuthService,
    public router: Router
  ) {}

  ngOnInit(): void {

    const user = this.authService.getUser();

    if (!user || user.role !== 'ADMIN') {
      this.router.navigate(['/dashboard']);
      return;
    }

    this.loadUsers();
  }

  loadUsers(): void {

    this.loading = true;
    this.error = '';

    this.adminService.getAllUsers().subscribe({

      next: (users) => {
        this.users = users;
        this.loading = false;
      },

      error: (error) => {

        console.error('Erreur utilisateurs :', error);

        this.error =
          'Erreur lors du chargement des utilisateurs.';

        this.loading = false;
      }

    });
  }

  toggleStatus(user: UserDto): void {

    this.togglingId = user.id;
    this.error = '';

    this.adminService.toggleUserStatus(user.id).subscribe({

      next: (updatedUser) => {

        const index = this.users.findIndex(
          u => u.id === updatedUser.id
        );

        if (index !== -1) {
          this.users[index] = updatedUser;
        }

        this.togglingId = null;
      },

      error: (error) => {

        console.error('Erreur changement statut :', error);

        this.error =
          'Erreur lors du changement de statut.';

        this.togglingId = null;
      }

    });
  }
}