import { Routes } from '@angular/router';
import { ADMIN_SECTIONS } from './interfaces/admin-section.interface';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'members' },
  {
    path: 'seasons/:seasonId/divisions/:divisionId/matchdays/:matchdayId/matches/:matchId/games/:gameId/players',
    title: 'Jugadores del juego | NRL Admin',
    loadComponent: () => import('./pages/game-players/game-players.component').then(m => m.GamePlayersComponent),
  },
  {
    path: 'seasons/:seasonId/divisions/:divisionId/matchdays/:matchdayId/matches/:matchId/games',
    title: 'Juegos del partido | NRL Admin',
    loadComponent: () => import('./pages/match-games/match-games.component').then(m => m.MatchGamesComponent),
  },
  {
    path: 'seasons/:seasonId/divisions/:divisionId/matchdays/:matchdayId/matches',
    title: 'Partidos de la jornada | NRL Admin',
    loadComponent: () => import('./pages/matchday-matches/matchday-matches.component').then(m => m.MatchdayMatchesComponent),
  },
  {
    path: 'seasons/:seasonId/divisions/:divisionId/matchdays',
    title: 'Jornadas de la división | NRL Admin',
    loadComponent: () => import('./pages/division-matchdays/division-matchdays.component').then(m => m.DivisionMatchdaysComponent),
  },
  {
    path: 'seasons/:seasonId/divisions/:divisionId/teams/:teamId/roster',
    title: 'Plantilla del equipo | NRL Admin',
    loadComponent: () => import('./pages/division-roster/division-roster.component').then(m => m.DivisionRosterComponent),
  },
  {
    path: 'seasons/:seasonId/divisions/:divisionId/teams',
    title: 'Equipos de la división | NRL Admin',
    loadComponent: () => import('./pages/division-teams/division-teams.component').then(m => m.DivisionTeamsComponent),
  },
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
