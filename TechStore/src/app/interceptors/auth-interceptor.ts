import { HttpInterceptorFn } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AuthService } from '../Services/auth';

/**
 * HTTP Interceptor that adds JWT token to all API requests
 * This interceptor automatically attaches the Authorization header
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const platformId = inject(PLATFORM_ID);
  const authService = inject(AuthService);

  // During SSR there is no localStorage. Just pass the request through.
  if (!isPlatformBrowser(platformId)) {
    return next(req);
  }

  const token = authService.getToken();

  // Skip for auth endpoints (login/register)
  if (req.url.includes('/api/Auth/')) {
    return next(req);
  }

  // If no token, proceed without modification
  if (!token) {
    console.warn('⚠️ No auth token found for request:', req.url);
    return next(req);
  }

  // Clone request and add Authorization header
  const authReq = req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  });

  console.log('🔐 Auth header added to:', req.method, req.url);

  return next(authReq);
};