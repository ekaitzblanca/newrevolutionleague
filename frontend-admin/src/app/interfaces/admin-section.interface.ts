export interface AdminField {
  key: string;
  label: string;
  required?: boolean;
  kind?: 'integer';
}

export interface AdminSection {
  path: string;
  title: string;
  endpoint: '/Member' | '/Team' | '/Season' | `/Division/${string}`;
  idKey: 'id_member' | 'id_team' | 'id_season' | 'id_division';
  fields: readonly AdminField[];
  deleteWarning?: string;
}

export type AdminValues = Record<string, string | number | null>;

export interface AdminRow {
  id: string;
  values: AdminValues;
}

const numberFields: readonly AdminField[] = [{ key: 'number', label: 'Número', required: true, kind: 'integer' }];

export const SEASONS_SECTION = {
  path: 'seasons',
  title: 'Temporadas',
  endpoint: '/Season',
  idKey: 'id_season',
  fields: numberFields,
  deleteWarning: 'También se eliminarán sus divisiones y los datos que dependan de ellas en cascada.',
} satisfies AdminSection;

export function divisionSection(id: string, seasonNumber: string | number): AdminSection {
  return {
    path: `seasons/${id}`,
    title: `Divisiones de la temporada ${seasonNumber}`,
    endpoint: `/Division/${id}`,
    idKey: 'id_division',
    fields: numberFields,
    deleteWarning: 'También se pueden eliminar los datos asociados en cascada.',
  };
}

export const ADMIN_SECTIONS: readonly AdminSection[] = [
  {
    path: 'members',
    title: 'Miembros',
    endpoint: '/Member',
    idKey: 'id_member',
    fields: [
      { key: 'nickname', label: 'Apodo', required: true },
      { key: 'discord', label: 'Discord', required: true },
      { key: 'platform', label: 'Plataforma' },
      { key: 'platform_id', label: 'ID de plataforma' },
    ],
  },
  {
    path: 'teams',
    title: 'Equipos',
    endpoint: '/Team',
    idKey: 'id_team',
    fields: [
      { key: 'name', label: 'Nombre', required: true },
      { key: 'tag', label: 'Etiqueta', required: true },
      { key: 'logo', label: 'URL del logo' },
    ],
  },
  SEASONS_SECTION,
];
