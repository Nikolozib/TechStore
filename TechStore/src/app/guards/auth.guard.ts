import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../Services/auth';

/**
 * Auth Guard - Protects routes that require authentication
 * Usage in routes: canActivate: [authGuard]
 */
export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  // Not authenticated, redirect to login with return URL
  console.log('🔒 Access denied. Redirecting to login...');
  router.navigate(['/login'], {
    queryParams: { returnUrl: state.url }
  });
  
  return false;
};