import { Routes, UrlMatcher } from '@angular/router';
import { divisionSections } from './pages/division/division-sections';

const loadDivisionPage = () =>
  import('./pages/division/division-page.component').then((page) => page.DivisionPageComponent);

const matchDivision: UrlMatcher = (segments) => {
  const [seasonNumber, divisionNumber] = segments;
  const positiveInteger = /^[1-9]\d*$/;

  if (
    !seasonNumber ||
    !divisionNumber ||
    !positiveInteger.test(seasonNumber.path) ||
    !positiveInteger.test(divisionNumber.path)
  ) {
    return null;
  }

  return {
    consumed: [seasonNumber, divisionNumber],
    posParams: { seasonNumber, divisionNumber },
  };
};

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
  {
    matcher: matchDivision,
    children: [
      { path: '', pathMatch: 'full', loadComponent: loadDivisionPage },
      ...divisionSections.map((path) => ({ path, loadComponent: loadDivisionPage })),
    ],
  },
  {
    path: 'registrations',
    pathMatch: 'full',
    loadComponent: () =>
      import('./pages/registrations/registrations-page.component').then(
        (page) => page.RegistrationsPageComponent,
      ),
  },
  {
    path: 'about',
    pathMatch: 'full',
    loadComponent: () => import('./pages/about/about-page.component').then((page) => page.AboutPageComponent),
  },
  {
    path: 'donations',
    pathMatch: 'full',
    loadComponent: () =>
      import('./pages/donations/donations-page.component').then((page) => page.DonationsPageComponent),
  },
  { path: '**', children: [] },
];
