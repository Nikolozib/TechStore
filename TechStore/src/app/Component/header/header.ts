import {
  Component,
  HostListener,
  ViewChild,
  ElementRef,
  Renderer2,
  OnInit,
  OnDestroy,
  inject,
  PLATFORM_ID,
} from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AuthService } from '../../Services/auth';
import { CartService } from '../../Services/cart';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './header.html',
  styleUrls: ['./header.css'],
})
export class Header implements OnInit, OnDestroy {
  authService = inject(AuthService);
  router = inject(Router);
  cartService = inject(CartService);
  private readonly platformId = inject(PLATFORM_ID);

  @ViewChild('navbar', { static: true }) nav!: ElementRef;
  private lastScrollY = 0;

  showAvatarMenu = false;
  cartCount = 0;
  private destroy$ = new Subject<void>();

  constructor(private renderer: Renderer2) {}

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    // Keep badge updated any time cart state changes
    this.cartService.cartItems$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => (this.cartCount = this.cartService.getCartCount()));

    // Load/clear cart when auth changes
    this.authService.currentUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        if (user) this.cartService.getCart().subscribe();
        else this.cartService.clearCartState();
      });

    // Initial load if already authenticated
    if (this.authService.isAuthenticated()) {
      this.cartService.getCart().subscribe();
    }
  }

  get isLoggedIn(): boolean {
    return this.authService.isAuthenticated();
  }

  get userInitial(): string {
    const user = this.authService.getCurrentUser();
    return user?.name ? user.name.trim().charAt(0).toUpperCase() : '?';
  }

  get fullName(): string {
    const user = this.authService.getCurrentUser();
    return user?.name?.trim() || 'User';
  }

  get firstName(): string {
    const name = this.fullName;
    const first = name.split(' ').filter(Boolean)[0];
    return first || name;
  }

  get email(): string {
    const user = this.authService.getCurrentUser();
    return user?.email?.trim() || '';
  }

  onAvatarClick(): void {
    if (!this.authService.isAuthenticated()) {
      // Redirect to login if not authenticated
      this.router.navigate(['/login']);
      return;
    }

    // Toggle profile card
    this.showAvatarMenu = !this.showAvatarMenu;
  }

  logout(): void {
    this.authService.logout();
    this.showAvatarMenu = false;
    // Router navigate is handled in authService.logout()
    this.cartService.clearCartState();
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    this.showAvatarMenu = false;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.showAvatarMenu = false;
  }

  @HostListener('window:scroll')
  onWindowScroll() {
    if (window.scrollY > this.lastScrollY && window.scrollY > 100) {
      this.renderer.addClass(this.nav.nativeElement, 'hide');
    } else {
      this.renderer.removeClass(this.nav.nativeElement, 'hide');
    }
    this.lastScrollY = window.scrollY;
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    this.renderer.removeClass(this.nav.nativeElement, 'hide');
  }
}