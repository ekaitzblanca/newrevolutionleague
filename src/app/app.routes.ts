import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'home',
  },
  {
    path: 'home',
    pathMatch: 'full',
    loadComponent: () => import('./pages/home/home-page.component').then((page) => page.HomePageComponent),
  },
  { path: 'divisions', pathMatch: 'full', children: [] },
  {
    path: 'divisions/:divisionSlug',
    children: [
      { path: '', pathMatch: 'full', children: [] },
      { path: 'standings', pathMatch: 'full', children: [] },
      { path: 'statistics', pathMatch: 'full', children: [] },
      { path: 'teams', pathMatch: 'full', children: [] },
      { path: 'schedule', pathMatch: 'full', children: [] },
    ],
  },
  { path: 'registrations', pathMatch: 'full', children: [] },
  { path: 'about', pathMatch: 'full', children: [] },
  { path: '**', children: [] },
];
