import { Component, EventEmitter, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../Services/auth';

@Component({
  selector: 'app-auth-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './auth-modal.html',
  styleUrl: './auth-modal.css',
})
export class AuthModal {
  @Output() close = new EventEmitter<void>();

  private authService = inject(AuthService);
  private router = inject(Router);

  isLogin = true;
  isLoading = false;

  name = '';
  email = '';
  password = '';
  error = '';

  submit(): void {
    this.error = '';

    // Validation
    if (this.isLogin) {
      if (!this.email || !this.password) {
        this.error = 'Please fill in all fields';
        return;
      }
    } else {
      if (!this.name || !this.email || !this.password) {
        this.error = 'Please fill in all fields';
        return;
      }
    }

    this.isLoading = true;

    if (this.isLogin) {
      // Login
      const credentials = {
        email: this.email,
        password: this.password
      };

      this.authService.login(credentials).subscribe({
        next: (response) => {
          console.log('✅ Login successful:', response.username);
          this.isLoading = false;
          this.close.emit();
          this.router.navigate(['/home']);
        },
        error: (error) => {
          console.error('❌ Login failed:', error);
          this.isLoading = false;
          
          if (error.status === 401) {
            this.error = 'Email or password incorrect';
          } else {
            this.error = 'Login failed. Please try again.';
          }
        }
      });
    } else {
      // Sign Up
      const credentials = {
        username: this.name,
        email: this.email,
        password: this.password
      };

      this.authService.register(credentials).subscribe({
        next: (response) => {
          console.log('✅ Registration successful:', response.username);
          this.isLoading = false;
          this.close.emit();
          this.router.navigate(['/home']);
        },
        error: (error) => {
          console.error('❌ Registration failed:', error);
          this.isLoading = false;
          
          if (error.status === 409) {
            this.error = 'Email already exists';
          } else {
            this.error = 'Registration failed. Please try again.';
          }
        }
      });
    }
  }

  toggleMode(): void {
    this.isLogin = !this.isLogin;
    this.error = '';
    this.name = '';
    this.email = '';
    this.password = '';
  }

  closeModal(): void {
    this.close.emit();
  }
}