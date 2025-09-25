import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthenticationService } from '../../features/auth/services/authentication.service';
import { SIDEBAR_ITEMS, SIDEBAR_LOGOUT_ITEM, SidebarItem } from './interfaces/sidebar.interfces';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css'],
})
export class SidebarComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthenticationService);

  public readonly items: SidebarItem[] = SIDEBAR_ITEMS;
  public readonly logoutItem: SidebarItem = SIDEBAR_LOGOUT_ITEM;

  // Signal que mantiene el estado de los elementos con hover
  private readonly hoveredItemIds = signal(new Set<number>());

  // Signal para la ruta actual (solo la ruta base sin query parameters)
  public readonly currentRoute = signal(this.router.url.split('?')[0]);

  ngOnInit(): void {
    // Escucha los cambios de navegación para actualizar la ruta actual
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe((event: NavigationEnd) => {
      // Extraer solo la ruta base sin query parameters
      const routePath = event.url.split('?')[0];
      this.currentRoute.set(routePath);
    });
  }

  // Computed signal para obtener el ícono según el estado de hover y ruta activa
  getIcon = computed(() => {
    const hoveredIds = this.hoveredItemIds();
    const currentRoutePath = this.currentRoute();

    return (item: SidebarItem) => {
      const isActiveRoute = currentRoutePath === item.route;
      const isHovered = hoveredIds.has(item.id);

      return isActiveRoute || isHovered ? item.iconActive : item.icon;
    };
  });

  onMouseEnter(item: SidebarItem): void {
    this.hoveredItemIds.update((ids) => new Set(ids).add(item.id));
  }

  onMouseLeave(item: SidebarItem): void {
    this.hoveredItemIds.update((ids) => {
      const newIds = new Set(ids);
      newIds.delete(item.id);
      return newIds;
    });
  }

  onItemClick(item: SidebarItem): void {
    if (item.type === 'action' && item.id === 99) {
      // Es el botón de logout
      this.handleLogout();
    } else {
      // Es un item de navegación
      this.router.navigate([item.route]);
    }
  }

  private handleLogout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.authService.removeToken();
        this.authService.removeRefreshToken();
        this.router.navigate(['/login']);
      },
      error: (error) => {
        console.error('Logout failed', error);
        // En caso de error, limpiar tokens locales y redirigir de todas maneras
        this.authService.removeToken();
        this.authService.removeRefreshToken();
        this.router.navigate(['/login']);
      },
    });
  }
}
