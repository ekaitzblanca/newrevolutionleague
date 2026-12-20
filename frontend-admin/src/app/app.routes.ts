import { Routes } from '@angular/router';
import { ADMIN_SECTIONS } from './interfaces/admin-section.interface';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'members' },
  {
    path: 'seasons/:seasonId',
    title: 'Divisiones | NRL Admin',
    loadComponent: () => import('./pages/season-divisions/season-divisions.component').then(m => m.SeasonDivisionsComponent),
  },
  ...ADMIN_SECTIONS.map(section => ({
    path: section.path,
    title: `${section.title} | NRL Admin`,
    data: { section },
    loadComponent: () => import('./pages/admin-list/admin-list.component').then(m => m.AdminListComponent),
  })),
  { path: '**', redirectTo: 'members' },
];
