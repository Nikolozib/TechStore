import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError, timeout } from 'rxjs';
import { tap, catchError, finalize } from 'rxjs/operators';

// ========== INTERFACES ==========
export interface CartItem {
  cartID: number;
  productID: number;
  productName: string;
  price: number;
  quantity: number;
}

export interface AddToCartRequest {
  ProductID: number;
  Quantity: number;
}

export interface UpdateCartRequest {
  Quantity: number;
}

export interface CartResponse {
  message: string;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly API_URL = '/api/Cart';
  private readonly REQUEST_TIMEOUT_MS = 10000;

  // State management
  private cartItemsSubject = new BehaviorSubject<CartItem[]>([]);
  public cartItems$ = this.cartItemsSubject.asObservable();
  
  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable();

  constructor(private http: HttpClient) {}

  // ========== GET CART ==========
  
  getCart(): Observable<CartItem[]> {
    this.loadingSubject.next(true);
    
    return this.http.get<CartItem[]>(this.API_URL).pipe(
      timeout(this.REQUEST_TIMEOUT_MS),
      tap(items => {
        console.log('✅ Cart loaded:', items.length, 'items');
        this.cartItemsSubject.next(items);
      }),
      catchError(this.handleError),
      finalize(() => this.loadingSubject.next(false))
    );
  }

  // ========== ADD TO CART ==========
  
  addToCart(productId: number, quantity: number = 1): Observable<CartResponse> {
    const request: AddToCartRequest = {
      ProductID: productId,
      Quantity: quantity
    };

    console.log('🛒 Adding to cart:', request);
    this.loadingSubject.next(true);

    return this.http.post<CartResponse>(this.API_URL, request).pipe(
      timeout(this.REQUEST_TIMEOUT_MS),
      tap(response => {
        console.log('✅ Added to cart:', response.message);
        // Refresh cart after adding
        this.getCart().subscribe();
      }),
      catchError(this.handleError),
      finalize(() => this.loadingSubject.next(false))
    );
  }

  // ========== UPDATE CART ==========
  
  updateQuantity(cartId: number, quantity: number): Observable<void> {
    const request: UpdateCartRequest = {
      Quantity: quantity
    };

    console.log(`📝 Updating cart item ${cartId} to quantity ${quantity}`);
    this.loadingSubject.next(true);

    return this.http.put<void>(`${this.API_URL}/${cartId}`, request).pipe(
      timeout(this.REQUEST_TIMEOUT_MS),
      tap(() => {
        console.log('✅ Cart updated');
        // Refresh cart after updating
        this.getCart().subscribe();
      }),
      catchError(this.handleError),
      finalize(() => this.loadingSubject.next(false))
    );
  }

  // ========== REMOVE FROM CART ==========
  
  removeFromCart(cartId: number): Observable<void> {
    console.log(`🗑️ Removing cart item ${cartId}`);
    this.loadingSubject.next(true);

    return this.http.delete<void>(`${this.API_URL}/${cartId}`).pipe(
      timeout(this.REQUEST_TIMEOUT_MS),
      tap(() => {
        console.log('✅ Item removed from cart');
        // Refresh cart after removing
        this.getCart().subscribe();
      }),
      catchError(this.handleError),
      finalize(() => this.loadingSubject.next(false))
    );
  }

  // ========== CLEAR CART (LOCAL) ==========
  
  clearCartState(): void {
    this.cartItemsSubject.next([]);
  }

  // ========== GET CART COUNT ==========
  
  getCartCount(): number {
    return this.cartItemsSubject.value.reduce((total, item) => total + item.quantity, 0);
  }

  // ========== GET CART TOTAL ==========
  
  getCartTotal(): number {
    return this.cartItemsSubject.value.reduce(
      (total, item) => total + (item.price * item.quantity), 
      0
    );
  }

  // ========== ERROR HANDLER ==========
  
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An error occurred';

    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      switch (error.status) {
        case 0:
          errorMessage = 'Cannot connect to server. Please check if the API is running.';
          break;
        case 401:
          errorMessage = 'Unauthorized. Please sign in again.';
          break;
        case 400:
          errorMessage = error.error?.message || 'Invalid request';
          break;
        case 404:
          errorMessage = 'Resource not found';
          break;
        case 500:
          errorMessage = 'Server error. Please try again later.';
          break;
        default:
          errorMessage = `Error ${error.status}: ${error.message}`;
      }
    }

    console.error('❌ Cart service error:', errorMessage, error);
    return throwError(() => new Error(errorMessage));
  }
}