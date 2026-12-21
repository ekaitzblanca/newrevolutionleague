export interface AdminOption {
  id: string;
  label: string;
}

export interface AdminField {
  key: string;
  label: string;
  required?: boolean;
  kind?: 'integer' | 'boolean' | 'date';
  options?: readonly AdminOption[];
  emptyOptionLabel?: string;
  createOnly?: boolean;
}

export interface AdminSection {
  path: string;
  title: string;
  endpoint: '/AdminMember' | '/AdminTeam' | '/AdminSeason' | `/AdminDivision/${string}`
    | `/AdminDivisionTeam/${string}` | `/AdminDivisionTeamRoster/${string}/${string}` | `/AdminMatchday/${string}`
    | `/AdminMatch/${string}` | `/AdminMatchGame/${string}` | `/AdminGamePlayer/${string}`;
  idKey: 'id_member' | 'id_team' | 'id_season' | 'id_division' | 'id_matchday' | 'id_match' | 'id_match_game';
  kind?: 'division-team' | 'division-roster' | 'match' | 'game-player';
  fields: readonly AdminField[];
  deleteWarning?: string;
}

export type AdminValues = Record<string, string | number | boolean | null>;

export interface AdminRow {
  id: string;
  values: AdminValues;
  labels?: Readonly<Record<string, string>>;
}

const numberFields: readonly AdminField[] = [{ key: 'number', label: 'Número', required: true, kind: 'integer' }];

export const SEASONS_SECTION = {
  path: 'seasons',
  title: 'Temporadas',
  endpoint: '/AdminSeason',
  idKey: 'id_season',
  fields: numberFields,
  deleteWarning: 'También se eliminarán sus divisiones y los datos que dependan de ellas en cascada.',
} satisfies AdminSection;

export function divisionSection(id: string, seasonNumber?: number): AdminSection {
  return {
    path: `seasons/${id}`,
    title: seasonNumber === undefined ? 'Divisiones' : `Divisiones de la temporada ${seasonNumber}`,
    endpoint: `/AdminDivision/${id}`,
    idKey: 'id_division',
    fields: numberFields,
    deleteWarning: 'También se pueden eliminar los datos asociados en cascada.',
  };
}

export function matchdaySection(seasonId: string, divisionId: string, divisionNumber?: number): AdminSection {
  return {
    path: `seasons/${seasonId}/divisions/${divisionId}/matchdays`,
    title: divisionNumber === undefined ? 'Jornadas' : `Jornadas de la división ${divisionNumber}`,
    endpoint: `/AdminMatchday/${divisionId}`,
    idKey: 'id_matchday',
    fields: [
      ...numberFields,
      { key: 'start_date', label: 'Fecha de inicio', required: true, kind: 'date' },
      { key: 'finish_date', label: 'Fecha de fin', required: true, kind: 'date' },
    ],
    deleteWarning: 'También se eliminarán los partidos de esta jornada y sus resultados.',
  };
}

export const MATCH_STATUSES = [
  { id: 'PENDING', label: 'Pendiente' },
  { id: 'SCHEDULED', label: 'Programado' },
  { id: 'PLAYED', label: 'Jugado' },
  { id: 'FORFEIT', label: 'Incomparecencia' },
] satisfies readonly AdminOption[];

export const MATCH_SIDES = [
  { id: 'HOME', label: 'Local' },
  { id: 'AWAY', label: 'Visitante' },
] satisfies readonly AdminOption[];

export function matchSection(
  matchdaysPath: string, matchdayId: string, number?: number, teams: readonly AdminOption[] = [],
): AdminSection {
  return {
    path: `${matchdaysPath}/${matchdayId}/matches`,
    title: number === undefined ? 'Partidos' : `Partidos de la jornada ${number}`,
    endpoint: `/AdminMatch/${matchdayId}`,
    idKey: 'id_match',
    kind: 'match',
    fields: [
      { key: 'id_team_home', label: 'Local', required: true, options: teams },
      { key: 'id_team_away', label: 'Visitante', required: true, options: teams },
      { key: 'scheduled_at', label: 'Fecha', kind: 'date' },
      { key: 'status', label: 'Estado', required: true, options: MATCH_STATUSES },
      { key: 'forfeit_winner', label: 'Ganador por incomparecencia', options: MATCH_SIDES, emptyOptionLabel: 'Sin ganador' },
    ],
    deleteWarning: 'También se pueden eliminar los juegos y resultados asociados.',
  };
}

export function matchGameSection(matchesPath: string, matchId: string, home?: string, away?: string): AdminSection {
  return {
    path: `${matchesPath}/${matchId}/games`,
    title: home === undefined || away === undefined ? 'Juegos del partido' : `Juegos de ${home} contra ${away}`,
    endpoint: `/AdminMatchGame/${matchId}`,
    idKey: 'id_match_game',
    fields: [{ key: 'game_number', label: 'Número de juego', required: true, kind: 'integer' }],
    deleteWarning: 'También se pueden eliminar los resultados de jugadores asociados al juego.',
  };
}

export function gamePlayerSection(
  gamesPath: string, gameId: string, number: number, members: readonly AdminOption[],
): AdminSection {
  return {
    path: `${gamesPath}/${gameId}/players`,
    title: `Jugadores del juego ${number}`,
    endpoint: `/AdminGamePlayer/${gameId}`,
    idKey: 'id_member',
    kind: 'game-player',
    fields: [
      { key: 'id_member', label: 'Miembro', required: true, options: members, createOnly: true },
      { key: 'side', label: 'Lado', required: true, options: MATCH_SIDES },
      { key: 'score', label: 'Puntuación', kind: 'integer' },
      { key: 'goals', label: 'Goles', kind: 'integer' },
      { key: 'assists', label: 'Asistencias', kind: 'integer' },
      { key: 'saves', label: 'Paradas', kind: 'integer' },
      { key: 'shots', label: 'Tiros', kind: 'integer' },
      { key: 'demolitions', label: 'Demoliciones', kind: 'integer' },
    ],
    deleteWarning: 'Se eliminarán sus estadísticas de este juego, no la ficha del miembro.',
  };
}

export function divisionTeamSection(
  seasonId: string, divisionId: string, divisionNumber: number,
  teams: readonly AdminOption[], members: readonly AdminOption[],
): AdminSection {
  return {
    path: `seasons/${seasonId}/divisions/${divisionId}/teams`,
    title: `Equipos de la división ${divisionNumber}`,
    endpoint: `/AdminDivisionTeam/${divisionId}`,
    idKey: 'id_team',
    kind: 'division-team',
    fields: [
      { key: 'id_team', label: 'Equipo', required: true, options: teams, createOnly: true },
      { key: 'manager', label: 'Mánager', required: true, options: members },
      { key: 'coach', label: 'Entrenador', options: members },
    ],
    deleteWarning: 'Se quitará la inscripción de esta división, no el equipo. También se pueden eliminar datos asociados.',
  };
}

export function divisionRosterSection(
  seasonId: string, divisionId: string, teamId: string, teamName: string, members: readonly AdminOption[],
): AdminSection {
  const roles = [{ id: 'false', label: 'No' }, { id: 'true', label: 'Sí' }];
  return {
    path: `seasons/${seasonId}/divisions/${divisionId}/teams/${teamId}/roster`,
    title: `Plantilla de ${teamName}`,
    endpoint: `/AdminDivisionTeamRoster/${divisionId}/${teamId}`,
    kind: 'division-roster',
    idKey: 'id_member',
    fields: [
      { key: 'id_member', label: 'Miembro', required: true, options: members, createOnly: true },
      { key: 'is_captain', label: 'Capitán', kind: 'boolean', options: roles },
      { key: 'is_substitute', label: 'Suplente', kind: 'boolean', options: roles },
    ],
    deleteWarning: 'Se quitará al miembro de la plantilla, sin borrar su ficha ni sus resultados.',
  };
}

export const MEMBERS_SECTION: AdminSection = {
  path: 'members',
  title: 'Miembros',
  endpoint: '/AdminMember',
  idKey: 'id_member',
  fields: [
    { key: 'nickname', label: 'Apodo', required: true },
    { key: 'discord', label: 'Discord', required: true },
    { key: 'platform', label: 'Plataforma' },
    { key: 'platform_id', label: 'ID de plataforma' },
  ],
};

export const TEAMS_SECTION: AdminSection = {
  path: 'teams',
  title: 'Equipos',
  endpoint: '/AdminTeam',
  idKey: 'id_team',
  fields: [
    { key: 'name', label: 'Nombre', required: true },
    { key: 'tag', label: 'Etiqueta', required: true },
    { key: 'logo', label: 'URL del logo' },
  ],
};

export const ADMIN_SECTIONS: readonly AdminSection[] = [
  MEMBERS_SECTION,
  TEAMS_SECTION,
  SEASONS_SECTION,
];
