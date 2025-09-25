import { computed, Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class EmailVerificationService {
  // Signal privado para el email
  private readonly _email = signal<string>('');

  // Signal público de solo lectura
  public readonly email = this._email.asReadonly();

  // Computed para validar si hay email
  public readonly hasEmail = computed(() => this._email().length > 0);

  // Computed para mostrar email enmascarado (opcional)
  public readonly maskedEmail = computed(() => {
    const email = this._email();
    if (!email) return '';
    const [user, domain] = email.split('@');
    return `${user.slice(0, 2)}***@${domain}`;
  });

  public setEmail(email: string): void {
    this._email.set(email);
  }

  clearEmail(): void {
    this._email.set('');
  }
}
