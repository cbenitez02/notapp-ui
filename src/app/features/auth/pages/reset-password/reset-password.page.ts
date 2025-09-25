import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { Routes } from '../../../../core/constants/routes.constant';
import { ResetPasswordBody } from '../../interfaces/auth.interface';
import { AuthenticationService } from '../../services/authentication.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './reset-password.page.html',
  styleUrls: ['./reset-password.page.css'],
})
export class ResetPasswordPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly authService = inject(AuthenticationService);

  resetPasswordForm!: FormGroup;

  // State signals
  isLoading = signal(false);
  showSuccessState = signal(false);
  serverError = signal<string | null>(null);
  showPassword = signal(false);
  showConfirmPassword = signal(false);
  token = signal<string | null>(null);
  tokenValid = signal(true);

  ngOnInit(): void {
    this.initializeForm();
    this.checkToken();
  }

  private initializeForm(): void {
    this.resetPasswordForm = this.fb.group(
      {
        password: ['', [Validators.required, Validators.minLength(8), this.passwordValidator]],
        confirmPassword: ['', [Validators.required]],
      },
      {
        validators: this.passwordMatchValidator,
      },
    );
  }

  private checkToken(): void {
    const tokenParam = this.route.snapshot.queryParams['token'];

    if (!tokenParam) {
      this.tokenValid.set(false);
      return;
    }

    this.token.set(tokenParam);
    // Here you could also validate the token with the backend if needed
    this.tokenValid.set(true);
  }

  private passwordValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (!value) return null;

    const hasUpperCase = /[A-Z]/.test(value);
    const hasLowerCase = /[a-z]/.test(value);
    const hasNumber = /\d/.test(value);
    const hasSpecialChar = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(value);

    if (!hasUpperCase || !hasLowerCase || !hasNumber || !hasSpecialChar) {
      return { passwordComplexity: true };
    }

    return null;
  }

  private passwordMatchValidator(group: FormGroup): ValidationErrors | null {
    const password = group.get('password')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;

    if (password !== confirmPassword) {
      group.get('confirmPassword')?.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    }

    return null;
  }

  togglePasswordVisibility(): void {
    this.showPassword.set(!this.showPassword());
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword.set(!this.showConfirmPassword());
  }

  onSubmit(): void {
    if (this.resetPasswordForm.invalid || !this.token()) {
      this.markFormGroupTouched();
      return;
    }

    this.isLoading.set(true);
    this.serverError.set(null);

    const resetData: ResetPasswordBody = {
      token: this.token() as string,
      newPassword: this.resetPasswordForm.get('password')?.value,
    };

    this.authService.resetPassword(resetData).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.showSuccessState.set(true);

        // Auto redirect after 3 seconds
        setTimeout(() => {
          this.navigateToLogin();
        }, 3000);
      },
      error: (error: any) => {
        this.isLoading.set(false);
        this.handleResetError(error);
      },
    });
  }

  private handleResetError(error: any): void {
    console.error('Reset password error:', error);

    if (error.status === 400) {
      this.serverError.set('El token ha expirado o no es válido. Solicita un nuevo enlace de recuperación.');
      this.tokenValid.set(false);
    } else if (error.status === 422) {
      this.serverError.set('La contraseña no cumple con los requisitos de seguridad.');
    } else if (error.status === 429) {
      this.serverError.set('Demasiados intentos. Intenta nuevamente en unos minutos.');
    } else {
      this.serverError.set('Ha ocurrido un error inesperado. Intenta nuevamente.');
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.resetPasswordForm.controls).forEach((key) => {
      const control = this.resetPasswordForm.get(key);
      control?.markAsTouched();
    });
  }

  navigateToLogin(): void {
    this.router.navigate([Routes.LOGIN]);
  }

  navigateToForgotPassword(): void {
    this.router.navigate([Routes.FORGOT_PASSWORD]);
  }

  // Form validation helpers
  get password(): AbstractControl | null {
    return this.resetPasswordForm.get('password');
  }

  get confirmPassword(): AbstractControl | null {
    return this.resetPasswordForm.get('confirmPassword');
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.resetPasswordForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  getFieldError(fieldName: string): string {
    const field = this.resetPasswordForm.get(fieldName);

    if (!field?.errors || !field.touched) {
      return '';
    }

    const errors = field.errors;

    if (fieldName === 'password') {
      if (errors['required']) return 'La contraseña es requerida';
      if (errors['minlength']) return 'La contraseña debe tener al menos 8 caracteres';
      if (errors['passwordComplexity']) {
        return 'La contraseña debe contener al menos: 1 mayúscula, 1 minúscula, 1 número y 1 carácter especial';
      }
    }

    if (fieldName === 'confirmPassword') {
      if (errors['required']) return 'Confirma tu contraseña';
      if (errors['passwordMismatch']) return 'Las contraseñas no coinciden';
    }

    return '';
  }

  // Password strength checker
  getPasswordStrength(): { level: number; text: string; color: string } {
    const password = this.password?.value || '';

    if (password.length === 0) {
      return { level: 0, text: '', color: '' };
    }

    let score = 0;

    // Length check
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;

    // Character type checks
    if (/[a-z]/.test(password)) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)) score++;

    if (score <= 2) {
      return { level: 1, text: 'Débil', color: 'var(--color-error)' };
    } else if (score <= 4) {
      return { level: 2, text: 'Media', color: 'var(--color-warning)' };
    } else {
      return { level: 3, text: 'Fuerte', color: 'var(--color-success)' };
    }
  }

  hasSpecialChar(): boolean {
    const password = this.password?.value || '';
    return /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password);
  }

  hasUpperCase(): boolean {
    const password = this.password?.value || '';
    return /[A-Z]/.test(password);
  }

  hasLowerCase(): boolean {
    const password = this.password?.value || '';
    return /[a-z]/.test(password);
  }

  hasNumber(): boolean {
    const password = this.password?.value || '';
    return /\d/.test(password);
  }

  hasMinLength(): boolean {
    const password = this.password?.value || '';
    return password.length >= 8;
  }

  passwordHasValue(): boolean {
    const password = this.password?.value;
    return password != null && password.length > 0;
  }
}
