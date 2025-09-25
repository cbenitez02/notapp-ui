import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Routes } from '../../../../core/constants/routes.constant';
import { UserService } from '../../../../core/services/user.service';
import { RegisterFormComponent } from '../../components/register-form/register-form.component';
import { RegisterBody } from '../../interfaces/auth.interface';
import { AuthenticationService } from '../../services/authentication.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.css'],
  imports: [RegisterFormComponent],
})
export class RegisterPage {
  private readonly authService = inject(AuthenticationService);
  private readonly userService = inject(UserService);
  private readonly router = inject(Router);
  public onRegisterSubmit(registerData: RegisterBody): void {
    this.userService.createUser(registerData).subscribe({
      next: (userResponse) => {
        console.log('User created successfully:', userResponse);
        this.router.navigate([Routes.EMAIL_VERIFICATION]);
      },
      error: (error) => {
        console.error('Error creating user:', error);
      },
    });
  }
}
