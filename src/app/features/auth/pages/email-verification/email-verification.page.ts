import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { EmailVerificationService } from '../../services/email-verification.service';

@Component({
  selector: 'app-email-verification',
  templateUrl: './email-verification.page.html',
  styleUrls: ['./email-verification.page.css'],
})
export class EmailVerificationPage {
  private readonly router = inject(Router);
  private readonly emailVerificationService = inject(EmailVerificationService);

  protected readonly email = this.emailVerificationService.email;
  protected hasEmail = this.emailVerificationService.hasEmail;
  protected maskedEmail = this.emailVerificationService.maskedEmail;

  constructor() {
    // effect(() => {
    //   if (!this.hasEmail()) {
    //     this.router.navigate(['/login']);
    //   }
    // });
  }

  resendVerificationEmail() {
    // Lógica para reenviar el correo de verificación
    console.log('Reenviando correo de verificación...');
  }

  goToLogin() {
    this.emailVerificationService.clearEmail();
    this.router.navigate(['/login']);
  }
}
