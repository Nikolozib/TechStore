import { Injectable, signal, computed, inject, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap, catchError, of } from 'rxjs';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';

// ========== INTERFACES ==========
export interface User {
  id: number;
  name: string;
  email: string;
}

export interface AuthResponse {
  userID: number;
  username: string;
  token: string;
  email?: string;
  expiresAt?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  username: string;
  email: string;
  password: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly API_URL = '/api/Auth';
  private readonly TOKEN_KEY = 'auth_token';
  private readonly USER_KEY = 'auth_user';

  // State management
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  
  // Signals for reactive state
  public user = signal<User | null>(null);
  public isAuthenticated = computed(() => {
    // In SSR we should always behave as logged out.
    if (!isPlatformBrowser(this.platformId)) return false;
    // Token presence is the true source of auth for API requests.
    return !!this.getToken();
  });

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    // Sync signal with BehaviorSubject
    this.currentUser$.subscribe(user => this.user.set(user));

    // Only the browser has localStorage/JWT decode.
    if (isPlatformBrowser(this.platformId)) {
      const user = this.loadUserFromStorage();
      this.currentUserSubject.next(user);
    }
  }

  // ========== AUTHENTICATION METHODS ==========

  login(credentials: LoginCredentials): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_URL}/login`, credentials).pipe(
      tap(response => this.handleAuthSuccess(response)),
      catchError(error => {
        console.error('Login failed:', error);
        throw error;
      })
    );
  }

  register(credentials: RegisterCredentials): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_URL}/register`, credentials).pipe(
      tap(response => this.handleAuthSuccess(response)),
      catchError(error => {
        console.error('Registration failed:', error);
        throw error;
      })
    );
  }

  logout(): void {
    this.clearAuthData();
    this.router.navigate(['/login']);
  }

  // ========== TOKEN METHODS ==========

  getToken(): string | null {
    if (!isPlatformBrowser(this.platformId)) return null;
    return localStorage.getItem(this.TOKEN_KEY);
  }

  isTokenValid(): boolean {
    // Dev UX: don't auto-log-out based on local JWT parsing.
    // The API will ultimately decide if a token is accepted.
    // This prevents "forgotten login" after refresh/hydration changes.
    if (!isPlatformBrowser(this.platformId)) return false;

    const token = this.getToken();
    if (!token) return false;

    try {
      const payload = this.decodeToken(token);
      const expirationDate = new Date(payload.exp * 1000);
      return expirationDate > new Date();
    } catch {
      // If token can't be decoded (or exp missing), keep session rather than clearing it.
      return true;
    }
  }

  // ========== USER METHODS ==========

  getCurrentUser(): User | null {
    // Fallback: if user state is missing but token exists, try to reconstruct
    // basic user info from JWT claims.
    const current = this.user();
    if (current) return current;
    const token = this.getToken();
    if (!token) return null;
    return this.userFromToken(token);
  }

  getUserId(): number | null {
    const user = this.user();
    return user ? user.id : null;
  }

  // ========== PRIVATE HELPER METHODS ==========

  private handleAuthSuccess(response: AuthResponse): void {
    const user: User = {
      id: response.userID,
      name: response.username,
      email: response.email ?? ''
    };

    // Save to localStorage
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(this.TOKEN_KEY, response.token);
      localStorage.setItem(this.USER_KEY, JSON.stringify(user));
    }

    // Update state
    this.currentUserSubject.next(user);
    
    console.log('✅ Authentication successful:', user);
  }

  private clearAuthData(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(this.TOKEN_KEY);
      localStorage.removeItem(this.USER_KEY);
    }
    this.currentUserSubject.next(null);
    console.log('🔓 Logged out');
  }

  private loadUserFromStorage(): User | null {
    if (!isPlatformBrowser(this.platformId)) return null;

    try {
      const userJson = localStorage.getItem(this.USER_KEY);
      const token = localStorage.getItem(this.TOKEN_KEY);
      
      if (!token) return null;

      // If user json is missing/corrupted, rebuild from token so UI stays consistent.
      let user: User | null = null;
      if (userJson) {
        try {
          user = JSON.parse(userJson);
        } catch {
          user = null;
        }
      }
      user ??= this.userFromToken(token);
      if (!user) return null;
      
      // Validate token is still valid
      if (!this.isTokenValid()) {
        // Don't clear storage automatically; let the API enforce auth.
        return user;
      }
      
      return user;
    } catch (error) {
      console.error('Error loading user from storage:', error);
      return null;
    }
  }

  private userFromToken(token: string): User | null {
    try {
      const payload = this.decodeToken(token);

      // Support common .NET JWT claim keys
      const idRaw =
        payload['nameid'] ??
        payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] ??
        payload['sub'];
      const id = typeof idRaw === 'string' ? Number(idRaw) : typeof idRaw === 'number' ? idRaw : NaN;

      const name =
        payload['unique_name'] ??
        payload['name'] ??
        payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] ??
        '';

      const email =
        payload['email'] ??
        payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'] ??
        '';

      if (!Number.isFinite(id)) return null;

      return {
        id,
        name: typeof name === 'string' ? name : '',
        email: typeof email === 'string' ? email : '',
      };
    } catch {
      return null;
    }
  }

  private decodeToken(token: string): any {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (error) {
      console.error('Error decoding token:', error);
      throw error;
    }
  }
}