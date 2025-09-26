import { Routes } from '@angular/router';
import { authGuard } from '../auth/guards/authentication.guard';
import { HomePage } from './pages/home.page';

export const HOME_ROUTES: Routes = [
  {
    path: 'home',
    component: HomePage,
    title: 'Home',
    // TEMPORAL: Usar authGuard en lugar de verifiedUserGuard para desarrollo
    canActivate: [authGuard],
  },
];
