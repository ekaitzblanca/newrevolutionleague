import { Routes } from '@angular/router';
import { ADMIN_SECTIONS } from './interfaces/admin-section.interface';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'members' },
  ...ADMIN_SECTIONS.map(section => ({
    path: section.path,
    title: `${section.title} | NRL Admin`,
    data: { section },
    loadComponent: () => import('./pages/admin-list/admin-list.component').then(m => m.AdminListComponent),
  })),
  { path: '**', redirectTo: 'members' },
];
