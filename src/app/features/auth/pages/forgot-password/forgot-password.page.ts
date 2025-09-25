import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Routes } from '../../../../core/constants/routes.constant';
import { AuthenticationService } from '../../services/authentication.service';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.page.html',
  styleUrls: ['./forgot-password.page.css'],
  imports: [CommonModule, ReactiveFormsModule],
})
export class ForgotPasswordPage {
  private readonly authService = inject(AuthenticationService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  public forgotPasswordForm: FormGroup;
  public isLoading = false;
  public emailSent = false;
  public errorMessage = '';

  constructor() {
    this.forgotPasswordForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
    });
  }

  public onSubmit(): void {
    if (this.forgotPasswordForm.valid && !this.isLoading) {
      this.isLoading = true;
      this.errorMessage = '';

      const email = this.forgotPasswordForm.get('email')?.value;

      this.authService.forgotPassword({ email }).subscribe({
        next: (response) => {
          console.log('Forgot password request successful:', response);
          this.emailSent = true;
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error during forgot password request:', error);
          this.isLoading = false;

          if (error.status === 404) {
            this.errorMessage = 'No se encontró una cuenta con este email.';
          } else if (error.status === 429) {
            this.errorMessage = 'Demasiados intentos. Intenta nuevamente más tarde.';
          } else {
            this.errorMessage = 'Ocurrió un error. Por favor, intenta nuevamente.';
          }
        },
      });
    }
  }

  public goToLogin(): void {
    this.router.navigate([Routes.LOGIN]);
  }

  public resendEmail(): void {
    this.emailSent = false;
    this.onSubmit();
  }

  // Getter para facilitar el acceso al campo email en el template
  get email() {
    return this.forgotPasswordForm.get('email');
  }
}
