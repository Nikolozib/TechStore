import { Component, EventEmitter, Output, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface ProductFilter {
  category: string;
  minPrice: number;
  maxPrice: number;
}

@Component({
  selector: 'app-filter',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './filter.html',
  styleUrls: ['./filter.css'],
})
export class Filter {
  @Input() categories: string[] = [];
  category = '';
  minPrice = 0;
  maxPrice = 3000;
  minGap = 200;

  @Output() apply = new EventEmitter<ProductFilter>();

  updateMinPrice(event: Event) {
    const input = event.target as HTMLInputElement;
    let value = Number(input.value);

    if (value >= this.maxPrice - this.minGap) {
      value = this.maxPrice - this.minGap;
      input.value = value.toString();
    }

    this.minPrice = value;
  }

  updateMaxPrice(event: Event) {
    const input = event.target as HTMLInputElement;
    let value = Number(input.value);

    if (value <= this.minPrice + this.minGap) {
      value = this.minPrice + this.minGap;
      input.value = value.toString();
    }

    this.maxPrice = value;
  }

  applyFilter() {
    this.apply.emit({
      category: this.category,
      minPrice: this.minPrice,
      maxPrice: this.maxPrice,
    });
  }
}