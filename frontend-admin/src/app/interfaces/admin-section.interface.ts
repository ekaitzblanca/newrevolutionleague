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
  createOnly?: boolean;
}

export interface AdminSection {
  path: string;
  title: string;
  endpoint: '/AdminMember' | '/AdminTeam' | '/AdminSeason' | `/AdminDivision/${string}`
    | `/AdminDivisionTeam/${string}` | `/AdminDivisionTeamRoster/${string}/${string}` | `/AdminMatchday/${string}`;
  idKey: 'id_member' | 'id_team' | 'id_season' | 'id_division' | 'id_matchday';
  kind?: 'division-team' | 'division-roster';
  fields: readonly AdminField[];
  deleteWarning?: string;
}

export type AdminValues = Record<string, string | number | boolean | null>;

export interface AdminRow {
  id: string;
  values: AdminValues;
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

export function matchdaySection(seasonId: string, divisionId: string, divisionNumber: number): AdminSection {
  return {
    path: `seasons/${seasonId}/divisions/${divisionId}/matchdays`,
    title: `Jornadas de la división ${divisionNumber}`,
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
