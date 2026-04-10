import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Header } from '../header/header';
import { Footer } from '../footer/footer';
import { Filter, ProductFilter } from '../filter/filter';
import { ProductList } from '../product-list/product-list';
import { Product, ProductService } from '../../Services/product';

@Component({
  selector: 'app-product-page',
  standalone: true,
  imports: [Header, Footer, Filter, ProductList],
  templateUrl: './product-page.html',
  styleUrls: ['./product-page.css'],
})
export class ProductPage implements OnInit {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  categories: string[] = [];

  constructor(
    private productService: ProductService,
    private cdr: ChangeDetectorRef // ✅ ADD THIS
  ) {}

  ngOnInit(): void {
    this.productService.getProducts().subscribe({
      next: (data) => {
        this.products = [...data];          // ✅ NEW ARRAY
        this.filteredProducts = [...data];  // ✅ SHOW ALL ON LOAD
        this.categories = Array.from(
          new Set(
            data
              .map(p => p.category?.categoryName)
              .filter((c): c is string => typeof c === 'string' && c.trim().length > 0)
          )
        ).sort((a, b) => a.localeCompare(b));

        this.cdr.detectChanges();            // ✅ FORCE UI UPDATE
      },
      error: (err) => console.error(err),
    });
  }

  onFilterChange(filter: ProductFilter) {
    this.filteredProducts = this.products.filter(p => {
      const categoryMatch =
        !filter.category || p.category?.categoryName === filter.category;

      const priceMatch =
        p.price >= filter.minPrice &&
        p.price <= filter.maxPrice;

      return categoryMatch && priceMatch;
    });

    this.filteredProducts = [...this.filteredProducts];
    this.cdr.detectChanges();                            
  }
}