import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Product, ProductService } from '../../Services/product';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './products.html',
  styleUrls: ['./products.css'],
})
export class Products implements OnInit {
  products: Product[] = [];
  activeIndex = 0;

  constructor(private productService: ProductService) {}

  ngOnInit(): void {
    this.productService.getProducts().subscribe({
      next: (data) => (this.products = data),
      error: (err) => console.error(err),
    });
  }

  prev() {
    this.activeIndex =
      (this.activeIndex - 1 + this.products.length) %
      this.products.length;
  }

  next() {
    this.activeIndex =
      (this.activeIndex + 1) % this.products.length;
  }

  getOffset(index: number): number {
    let diff = index - this.activeIndex;

    if (diff > this.products.length / 2) {
      diff -= this.products.length;
    }

    if (diff < -this.products.length / 2) {
      diff += this.products.length;
    }

    return diff;
  }
}