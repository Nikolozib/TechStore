import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { RouterLink } from '@angular/router';

import { Product, ProductService } from '../../Services/product';
import { CartService } from '../../Services/cart';
import { AuthService } from '../../Services/auth';

import { Header } from '../header/header';
import { Footer } from '../footer/footer';
import { LoginRequiredModal } from '../login-required-modal/login-required-modal';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CommonModule, RouterLink, Header, Footer, LoginRequiredModal],
  templateUrl: './product-details.html',
  styleUrls: ['./product-details.css'],
})
export class ProductDetails implements OnInit, OnDestroy {
  // Component state
  product?: Product;
  isLoadingProduct = true;
  loadError = '';
  openFAQ: number | null = null;
  isAddingToCart = false;
  showAuthModal = false;  // Keep this if using modal
  
  // Services
  private authService = inject(AuthService);
  private cartService = inject(CartService);
  private productService = inject(ProductService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  // Subscription management
  private destroy$ = new Subject<void>();

  // ========== CONFIGURATION ==========
  // Set this to false if you want to redirect to login instead of showing modal
  private USE_MODAL = false;  // Change to true if you want the modal

  // ========== LIFECYCLE HOOKS ==========

  ngOnInit(): void {
    this.loadProduct();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ========== PRODUCT LOADING ==========

  private loadProduct(): void {
    this.route.paramMap
      .pipe(takeUntil(this.destroy$))
      .subscribe(params => {
        const id = Number(params.get('id'));
        if (!id || isNaN(id)) {
          console.error('Invalid product ID');
          this.isLoadingProduct = false;
          this.loadError = 'Invalid product ID.';
          return;
        }

        this.isLoadingProduct = true;
        this.loadError = '';
        this.product = undefined;

        this.productService.getProductById(id)
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            next: (product) => {
              this.product = product;
              this.isLoadingProduct = false;
              console.log('✅ Product loaded:', product.productName);
            },
            error: (error) => {
              console.error('❌ Failed to load product:', error);
              this.isLoadingProduct = false;
              const status = typeof error?.status === 'number' ? error.status : undefined;
              if (status === 404) this.loadError = 'Product not found.';
              else if (status === 0) this.loadError = 'Cannot reach the API. Make sure the backend is running.';
              else if (error?.name === 'TimeoutError') this.loadError = 'Request timed out. Please try again.';
              else this.loadError = 'Failed to load product. Please try again.';
            }
          });
      });
  }

  retryLoad(): void {
    this.loadProduct();
  }

  // ========== ADD TO CART ==========

  addToCart(): void {
    if (!this.product) {
      console.error('No product selected');
      return;
    }

    // Check authentication
    if (!this.authService.isAuthenticated()) {
      console.log('User not authenticated');
      
      if (this.USE_MODAL) {
        // Show modal
        this.showAuthModal = true;
      } else {
        // Redirect to login
        this.router.navigate(['/login'], {
          queryParams: { returnUrl: this.router.url }
        });
      }
      return;
    }

    // Prevent double-clicking
    if (this.isAddingToCart) {
      console.log('Already adding to cart, please wait...');
      return;
    }

    this.isAddingToCart = true;
    const productId = this.product.productID;
    const productName = this.product.productName;

    console.log(`🛒 Adding "${productName}" (ID: ${productId}) to cart...`);

    this.cartService.addToCart(productId, 1)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          console.log('✅ Success:', response.message);
          this.showSuccessMessage(productName);
          this.isAddingToCart = false;
        },
        error: (error) => {
          console.error('❌ Error adding to cart:', error);
          this.handleAddToCartError(error);
          this.isAddingToCart = false;
        }
      });
  }

  // ========== ERROR HANDLING ==========

  private handleAddToCartError(error: any): void {
    if (error.message?.includes('Unauthorized')) {
      // Don't forcibly log out here. Just ask user to sign in again.
      // (401 can happen for many reasons: missing header, API restarted, etc.)
      if (this.USE_MODAL) {
        this.showAuthModal = true;
      } else {
        alert('Please sign in to add items to your cart.');
        this.router.navigate(['/login'], {
          queryParams: { returnUrl: this.router.url }
        });
      }
    } else if (error.message?.includes('Cannot connect')) {
      alert('Cannot connect to server. Please make sure the API is running.');
    } else {
      alert(error.message || 'Failed to add item to cart. Please try again.');
    }
  }

  // ========== SUCCESS MESSAGE ==========

  private showSuccessMessage(productName: string): void {
    // You can replace this with a toast notification service
    alert(`✅ "${productName}" has been added to your cart!`);
    
    // Optional: Navigate to cart after adding
    // this.router.navigate(['/cart']);
  }

  // ========== FAQ TOGGLE ==========

  toggleFAQ(index: number): void {
    this.openFAQ = this.openFAQ === index ? null : index;
  }

  // ========== HELPER GETTERS ==========

  get isLoggedIn(): boolean {
    return this.authService.isAuthenticated();
  }

  get buttonText(): string {
    if (this.isAddingToCart) {
      return 'Adding...';
    }
    return this.isLoggedIn ? 'Add to Cart' : 'Login to Add to Cart';
  }

  get buttonDisabled(): boolean {
    return this.isAddingToCart || !this.product;
  }
}