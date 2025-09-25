export interface SidebarItem {
  id: number;
  icon: string;
  iconActive: string;
  tooltipText: string;
  route: string;
  type?: 'navigation' | 'action';
}

export const SIDEBAR_ITEMS: SidebarItem[] = [
  {
    id: 1,
    icon: 'assets/icons/icon-home.svg',
    iconActive: 'assets/icons/icon-home-active.svg',
    tooltipText: 'Home',
    route: '/home',
    type: 'navigation',
  },
  {
    id: 2,
    icon: 'assets/icons/icon-calendar.svg',
    iconActive: 'assets/icons/icon-calendar-active.svg',
    tooltipText: 'Settings',
    route: '/routine-detail',
    type: 'navigation',
  },
];

export const SIDEBAR_LOGOUT_ITEM: SidebarItem = {
  id: 99,
  icon: 'assets/icons/icon-logout.svg',
  iconActive: 'assets/icons/icon-logout-active.svg',
  tooltipText: 'Cerrar sesión',
  route: '',
  type: 'action',
};
