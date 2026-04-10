import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../Services/auth';

@Component({
  selector: 'app-sign-up-page',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './sign-up-page.html',
  styleUrl: './sign-up-page.css',
})
export class SignUpPage {
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  name = '';
  email = '';
  password = '';
  error = '';
  isLoading = false;

  onSignUp() {
    this.error = '';

    if (!this.name || !this.email || !this.password) {
      this.error = 'All fields are required';
      return;
    }

    this.isLoading = true;

    const credentials = {
      username: this.name,
      email: this.email,
      password: this.password
    };

    this.authService.register(credentials).subscribe({
      next: (response) => {
        console.log('✅ Registration successful:', response.username);
        this.isLoading = false;
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        this.router.navigateByUrl(returnUrl || '/home');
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