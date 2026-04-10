import { Component, EventEmitter, Output } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-login-required-modal',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './login-required-modal.html',
  styleUrl: './login-required-modal.css',
})
export class LoginRequiredModal {
  @Output() close = new EventEmitter<void>();

    closeModal() {
    this.close.emit();
  }
}