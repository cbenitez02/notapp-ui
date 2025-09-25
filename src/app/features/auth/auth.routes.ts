import { Routes } from '@angular/router';
import { emailVerificationGuard, guestGuard } from './guards/authentication.guard';
import { EmailVerificationPage } from './pages/email-verification/email-verification.page';
import { ForgotPasswordPage } from './pages/forgot-password/forgot-password.page';
import { LoginPage } from './pages/login/login.page';
import { RegisterPage } from './pages/register/register.page';
import { ResetPasswordPage } from './pages/reset-password/reset-password.page';

export const AUTH_ROUTES: Routes = [
  {
    path: 'login',
    component: LoginPage,
    title: 'Iniciar sesión',
    canActivate: [guestGuard],
  },
  {
    path: 'register',
    component: RegisterPage,
    title: 'Registrarse',
    canActivate: [guestGuard],
  },
  {
    path: 'email-verification',
    component: EmailVerificationPage,
    canActivate: [emailVerificationGuard],
    title: 'Verificación de email',
  },
  {
    path: 'forgot-password',
    component: ForgotPasswordPage,
    title: 'Recuperar contraseña',
    canActivate: [guestGuard],
  },
  {
    path: 'reset-password',
    component: ResetPasswordPage,
    title: 'Restablecer contraseña',
    canActivate: [guestGuard],
  },
];
