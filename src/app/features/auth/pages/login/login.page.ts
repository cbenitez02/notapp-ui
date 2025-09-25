import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ErrorCodes, ErrorResponse } from '../../../../core/constants/error-codes.constant';
import { Routes } from '../../../../core/constants/routes.constant';
import { LoginFormComponent } from '../../components/login-form/login-form.component';
import { LoginBody } from '../../interfaces/auth.interface';
import { AuthenticationService } from '../../services/authentication.service';
import { EmailVerificationService } from '../../services/email-verification.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.css'],
  imports: [CommonModule, LoginFormComponent],
})
export class LoginPage implements OnInit {
  private readonly authService = inject(AuthenticationService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly emailVerificationService = inject(EmailVerificationService);

  ngOnInit(): void {
    // Verificar si hay un token en los query parameters
    this.route.queryParams.subscribe((params) => {
      const token = params['token'];
      if (token) {
        this.verifyEmailWithToken(token);
      }
    });
  }

  private verifyEmailWithToken(token: string): void {
    this.authService.verifyEmail(token).subscribe({
      next: (response) => {
        console.log('Email verification successful:', response);
        if (response.success && response.data) {
          // Si la verificación incluye tokens de acceso, guardarlos
          this.authService.setToken(response.data.accessToken);
          if (response.data.refreshToken) {
            this.authService.setRefreshToken(response.data.refreshToken);
          }
        }
        // Limpiar el email del servicio de verificación
        this.emailVerificationService.clearEmail();
        // Redirigir al home
        this.router.navigate([Routes.HOME]);
      },
      error: (error) => {
        console.error('Error during email verification:', error);
        // En caso de error, mostrar algún mensaje al usuario
        // Por ahora solo logueamos el error
        alert('Error al verificar el email. Por favor, intenta nuevamente.');
      },
    });
  }

  public onLoginSubmit(loginData: LoginBody): void {
    this.authService.login(loginData).subscribe({
      next: (response) => {
        // Manejar la respuesta exitosa
        console.log('Login successful:', response);
        this.authService.setToken(response.data.accessToken);
        this.router.navigate([Routes.HOME]);
      },
      error: (error) => {
        // Manejar el error
        console.error('Error during login:', error);
        if (
          error.status === ErrorCodes.FORBIDDEN ||
          error.status === ErrorCodes.UNAUTHORIZED ||
          error.status === ErrorCodes.BAD_REQUEST
        ) {
          const errorData: ErrorResponse = error.error;
          console.log(errorData.errorCode);
          switch (errorData.errorCode) {
            case ErrorCodes.EMAIL_NOT_VERIFIED:
              this.emailVerificationService.setEmail(loginData.email);
              this.router.navigate([Routes.EMAIL_VERIFICATION]);
              break;
            case ErrorCodes.INVALID_CREDENTIALS:
              // Aquí podrías mostrar un mensaje de error al usuario
              break;
            case ErrorCodes.ACCOUNT_DESACTIVATED:
              // Aquí podrías mostrar un mensaje de error al usuario
              break;
            default:
              // Manejo de otros códigos de error si es necesario
              break;
          }
        } else if (error.status === ErrorCodes.NOT_FOUND) {
          const errorData: ErrorResponse = error.error;
          console.log('User not found:', errorData.message);
        } else if (error.status === ErrorCodes.SERVER_ERROR) {
          console.log('Server error');
        } else {
          // Error de red o conexión
          console.log('Network error:', error);
        }
      },
      complete: () => {
        // Acción al completar la solicitud
        console.log('Login request completed');
      },
    });
  }
}
