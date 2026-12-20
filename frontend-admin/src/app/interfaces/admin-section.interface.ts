export interface AdminField {
  key: string;
  label: string;
  required?: boolean;
}

export interface AdminSection {
  path: string;
  title: string;
  endpoint: '/api/Member' | '/api/Team';
  idKey: 'id_member' | 'id_team';
  fields: readonly AdminField[];
}

export type AdminValues = Record<string, string | null>;

export interface AdminRow {
  id: string;
  values: AdminValues;
}

export const ADMIN_SECTIONS: readonly AdminSection[] = [
  {
    path: 'members',
    title: 'Miembros',
    endpoint: '/api/Member',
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
    endpoint: '/api/Team',
    idKey: 'id_team',
    fields: [
      { key: 'name', label: 'Nombre', required: true },
      { key: 'tag', label: 'Etiqueta', required: true },
      { key: 'logo', label: 'URL del logo' },
    ],
  },
];
