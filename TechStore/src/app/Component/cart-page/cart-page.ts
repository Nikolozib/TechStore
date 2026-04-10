import { Component, OnInit, OnDestroy, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { CartService, CartItem } from '../../Services/cart';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { Header } from "../header/header";
import { Footer } from '../footer/footer';

@Component({
  selector: 'app-cart-page',
  standalone: true,
  imports: [CommonModule, Header, Footer],
  templateUrl: './cart-page.html',
  styleUrl: './cart-page.css'
})
export class CartPage implements OnInit, OnDestroy {
  cartItems: CartItem[] = [];
  isLoading = true;
  error = '';
  
  private destroy$ = new Subject<void>();
  private readonly platformId = inject(PLATFORM_ID);

  constructor(
    private cartService: CartService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Don't call protected endpoints during SSR render
    if (!isPlatformBrowser(this.platformId)) {
      this.isLoading = false;
      return;
    }

    this.loadCart();
    
    // Subscribe to cart changes (auto-updates when items are added/removed)
    this.cartService.cartItems$
      .pipe(takeUntil(this.destroy$))
      .subscribe(items => {
        this.cartItems = items;
        console.log('✅ Cart updated:', items.length, 'items');
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadCart(): void {
    this.isLoading = true;
    this.error = '';
    
    this.cartService.getCart()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          console.log('✅ Cart loaded:', data.length, 'items');
          this.cartItems = data;
          this.isLoading = false;
        },
        error: (err) => {
          console.error('❌ Failed to load cart:', err);
          this.isLoading = false;
          
          if (err?.name === 'TimeoutError') {
            this.error = 'Request timed out. Please try again.';
          } else if (err.message?.includes('Unauthorized')) {
            this.error = 'Please log in to view your cart';
            setTimeout(() => this.router.navigate(['/login']), 2000);
          } else {
            this.error = 'Failed to load cart. Please try again.';
          }
        }
      });
  }

  increase(item: CartItem): void {
    console.log(`➕ Increasing ${item.productName} to ${item.quantity + 1}`);
    
    this.cartService.updateQuantity(item.cartID, item.quantity + 1)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          console.log('✅ Quantity increased');
          // Cart will auto-refresh via cartItems$ subscription
        },
        error: (err) => {
          console.error('❌ Failed to increase quantity:', err);
          alert('Failed to update quantity. Please try again.');
        }
      });
  }

  decrease(item: CartItem): void {
    if (item.quantity <= 1) {
      console.log('⚠️ Cannot decrease below 1');
      return;
    }
    
    console.log(`➖ Decreasing ${item.productName} to ${item.quantity - 1}`);
    
    this.cartService.updateQuantity(item.cartID, item.quantity - 1)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          console.log('✅ Quantity decreased');
          // Cart will auto-refresh via cartItems$ subscription
        },
        error: (err) => {
          console.error('❌ Failed to decrease quantity:', err);
          alert('Failed to update quantity. Please try again.');
        }
      });
  }

  remove(item: CartItem): void {
    if (!confirm(`Remove "${item.productName}" from cart?`)) {
      return;
    }
    
    console.log(`🗑️ Removing ${item.productName} from cart`);
    
    this.cartService.removeFromCart(item.cartID)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          console.log('✅ Item removed');
          // Cart will auto-refresh via cartItems$ subscription
        },
        error: (err) => {
          console.error('❌ Failed to remove item:', err);
          alert('Failed to remove item. Please try again.');
        }
      });
  }

  getTotal(): number {
    return this.cartService.getCartTotal();
  }

  getTotalItems(): number {
    return this.cartService.getCartCount();
  }

  continueShopping(): void {
    this.router.navigate(['/products']);
  }

  checkout(): void {
    if (this.cartItems.length === 0) {
      alert('Your cart is empty');
      return;
    }
    
    // Navigate to checkout page
    this.router.navigate(['/checkout']);
  }
}