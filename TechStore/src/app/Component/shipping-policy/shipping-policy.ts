import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-shipping-policy',
  imports: [CommonModule,RouterLink],
  templateUrl: './shipping-policy.html',
  styleUrl: './shipping-policy.css',
})
export class ShippingPolicy {

}
