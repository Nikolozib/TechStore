import { Routes } from '@angular/router';
import { SignInPage } from './Component/sign-in-page/sign-in-page';
import { SignUpPage } from './Component/sign-up-page/sign-up-page';
import { HomePage } from './Component/home-page/home-page';
import { ProductPage } from './Component/product-page/product-page';
import { PrivacyPolicy } from './Component/privacy-policy/privacy-policy';
import { ShippingPolicy } from './Component/shipping-policy/shipping-policy';
import { TermsAndConditions } from './Component/terms-and-conditions/terms-and-conditions';
import { RefundPolicy } from './Component/refund-policy/refund-policy';
import { ProductDetails } from './Component/product-details/product-details';
import { LoginRequiredModal } from './Component/login-required-modal/login-required-modal';

export const routes: Routes = [
  { path: 'login', redirectTo: 'sign-in', pathMatch: 'full' },

  { path: 'sign-in', component: SignInPage },
  { path: 'sign-up', component: SignUpPage },

  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', component: HomePage },

  { path: 'products', component: ProductPage },
  { path: 'products/:id', component: ProductDetails },

  {
    path: 'cart',
    loadComponent: () =>
      import('./Component/cart-page/cart-page').then(m => m.CartPage),
  },

  { path: 'privacy-policy', component: PrivacyPolicy },
  { path: 'shipping-policy', component: ShippingPolicy },
  { path: 'terms-and-conditions', component: TermsAndConditions },
  { path: 'refund-policy', component: RefundPolicy },

  { path: '**', redirectTo: 'home' },
];