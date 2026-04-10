import { Component } from '@angular/core';
import { Products } from '../products/products';
import { RouterLink } from '@angular/router';
import { Brands } from '../brands/brands';

@Component({
  selector: 'app-main',
  imports: [Products, Brands, RouterLink],
  templateUrl: './main.html',
  styleUrl: './main.css',
})
export class Main {
  
}
