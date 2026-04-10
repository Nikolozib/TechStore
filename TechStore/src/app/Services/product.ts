import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, throwError, timeout } from 'rxjs';

export interface Category {
  categoryID: number;
  categoryName: string;
}

export interface Product {
  productID: number;
  productName: string;
  price: number;
  description: string;
  imageURL: string;
  category?: Category;
}

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private apiUrl = '/api/Products';
  private readonly REQUEST_TIMEOUT_MS = 10000;

  constructor(private http: HttpClient) {}

  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(this.apiUrl).pipe(
      timeout(this.REQUEST_TIMEOUT_MS),
      catchError(err => throwError(() => err))
    );
  }

  getProductById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/${id}`).pipe(
      timeout(this.REQUEST_TIMEOUT_MS),
      catchError(err => throwError(() => err))
    );
  }
}
