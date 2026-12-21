import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { AdminRow, AdminSection, AdminValues } from '../interfaces/admin-section.interface';

@Injectable({ providedIn: 'root' })
export class AdminApiService {
  private readonly http = inject(HttpClient);

  list(section: AdminSection) {
    if (section.rosterSource) return this.listRoster(section.rosterSource);
    return this.http.get<unknown>(endpointUrl(section)).pipe(map(value => {
      if (!Array.isArray(value)) throw invalidResponse();
      return value.map(row => parseRow(section, row));
    }));
  }

  get(section: AdminSection, id: string) {
    if (section.rosterSource) {
      return this.listRoster(section.rosterSource).pipe(map(rows => {
        const row = rows.find(entry => entry.id === id);
        if (!row) throw new Error('This member is no longer on the roster.');
        return row;
      }));
    }
    return this.http.get<unknown>(resourceUrl(section, id)).pipe(map(row => parseRow(section, row)));
  }

  save(section: AdminSection, id: string | null, values: AdminValues): Observable<void> {
    if (section.kind === 'division-team' || section.rosterSource) {
      const { [section.idKey]: key, ...body } = values;
      const response = id === null
        ? this.http.post<unknown>(resourceUrl(section, parseId(key)), body)
        : this.http.put<unknown>(resourceUrl(section, id), body);
      return response.pipe(map(confirmWrite));
    }
    const response = id === null
      ? this.http.post<unknown>(endpointUrl(section), values)
      : this.http.put<unknown>(resourceUrl(section, id), values);
    return response.pipe(map(value => { parseId(value); }));
  }

  delete(section: AdminSection, id: string) {
    return this.http.delete<unknown>(resourceUrl(section, id)).pipe(map(value => {
      if (value !== true) throw new Error('The API did not confirm deletion.');
    }));
  }

  private listRoster(source: NonNullable<AdminSection['rosterSource']>): Observable<AdminRow[]> {
    return this.http.get<unknown>(`${environment.apiUrl}${source}`).pipe(map(value => {
      const assignment = parseObject(value);
      const teamId = parseId(parseObject(assignment['team'])['id_team']);
      const roster = assignment['division_team_roster'];
      if (teamId.toLowerCase() !== source.split('/').at(-1)?.toLowerCase() || !Array.isArray(roster)) {
        throw invalidResponse();
      }
      return roster.map((entry: unknown) => {
        const row = parseObject(entry);
        const id = parseId(parseObject(row['member'])['id_member']);
        const captain = row['is_captain'];
        const substitute = row['is_substitute'];
        if (typeof captain !== 'boolean' || typeof substitute !== 'boolean') throw invalidResponse();
        return { id, values: { id_member: id, is_captain: captain, is_substitute: substitute } };
      });
    }));
  }
}

function resourceUrl(section: AdminSection, id: string): string {
  return `${endpointUrl(section)}/${parseId(id)}`;
}

function endpointUrl(section: AdminSection): string {
  return `${environment.apiUrl}${section.endpoint}`;
}

function parseRow(section: AdminSection, value: unknown): AdminRow {
  const row = parseObject(value);
  if (section.kind === 'division-team') {
    const id = parseId(parseObject(row['team'])['id_team']);
    return {
      id,
      values: {
        id_team: id,
        manager: parseId(parseObject(row['manager'])['id_member']),
        coach: row['coach'] === null ? null : parseId(parseObject(row['coach'])['id_member']),
      },
    };
  }
  const values: AdminValues = {};
  for (const field of section.fields) {
    const fieldValue = row[field.key];
    if (fieldValue === null && !field.required) values[field.key] = null;
    else if (field.kind === 'integer' && isAdminInteger(fieldValue)) values[field.key] = fieldValue;
    else if (field.kind === 'date' && isAdminDate(fieldValue)) values[field.key] = fieldValue;
    else if (!field.kind && typeof fieldValue === 'string') values[field.key] = fieldValue;
    else throw invalidResponse();
  }
  return { id: parseId(row[section.idKey]), values };
}

function parseObject(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw invalidResponse();
  return value as Record<string, unknown>;
}

function confirmWrite(value: unknown): void {
  if (value !== true) throw invalidResponse();
}

function parseId(value: unknown): string {
  if (!isAdminId(value)) throw invalidResponse();
  return value;
}

export function isAdminId(value: unknown): value is string {
  return typeof value === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
}

export function isAdminInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= -2147483648 && value <= 2147483647;
}

export function isAdminDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function invalidResponse(): Error {
  return new Error('Unexpected response from the admin API.');
}
