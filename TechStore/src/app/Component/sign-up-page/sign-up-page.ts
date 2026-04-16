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
  emailHint = '';
  isLoading = false;
  readonly blockedPasswords = new Set([
    'password',
    'password123',
    '12345678',
    'qwerty123',
    'admin123',
    'letmein',
    'welcome123'
  ]);

  get trimmedName(): string {
    return this.name.trim();
  }

  get normalizedEmail(): string {
    return this.email.trim().toLowerCase();
  }

  get passwordChecks() {
    const value = this.password;
    const lowered = value.toLowerCase();
    const containsName = this.trimmedName.length > 2 && lowered.includes(this.trimmedName.toLowerCase());
    const emailPrefix = this.normalizedEmail.split('@')[0] || '';
    const containsEmailPart = emailPrefix.length > 2 && lowered.includes(emailPrefix);

    return {
      minLength: value.length >= 8,
      hasUpper: /[A-Z]/.test(value),
      hasLower: /[a-z]/.test(value),
      hasNumber: /\d/.test(value),
      hasSpecial: /[^A-Za-z0-9]/.test(value),
      noSpaces: !/\s/.test(value),
      notCommon: !this.blockedPasswords.has(lowered),
      notPersonal: !(containsName || containsEmailPart)
    };
  }

  get isPasswordStrong(): boolean {
    const checks = this.passwordChecks;
    return Object.values(checks).every(Boolean);
  }

  get canSubmit(): boolean {
    return !!this.trimmedName && !!this.normalizedEmail && this.isPasswordStrong && !this.isLoading;
  }

  onEmailInput(): void {
    this.email = this.normalizedEmail;
    this.error = '';
    this.emailHint = '';
  }

  onSignUp() {
    this.error = '';
    this.emailHint = '';

    if (!this.trimmedName || !this.normalizedEmail || !this.password) {
      this.error = 'All fields are required';
      return;
    }

    if (!this.isPasswordStrong) {
      this.error = 'Use a stronger password. Follow all password checks below.';
      return;
    }

    this.isLoading = true;

    const credentials = {
      username: this.trimmedName,
      email: this.normalizedEmail,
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
          this.error = 'This email is already used. Try signing in or use another email.';
          this.emailHint = `"${this.normalizedEmail}" is already registered.`;
        } else {
          this.error = 'Registration failed. Please try again.';
        }
      }
    });
  }
}