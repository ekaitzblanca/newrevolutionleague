import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';
import { environment } from '../environments/environment';
import { AdminRow, AdminSection, AdminValues } from '../interfaces/admin-section.interface';

@Injectable({ providedIn: 'root' })
export class AdminApiService {
  private readonly http = inject(HttpClient);

  list(section: AdminSection) {
    return this.http.get<unknown>(endpointUrl(section)).pipe(map(value => {
      if (!Array.isArray(value)) throw invalidResponse();
      return value.map(row => parseRow(section, row));
    }));
  }

  get(section: AdminSection, id: string) {
    return this.http.get<unknown>(resourceUrl(section, id)).pipe(map(row => parseRow(section, row)));
  }

  save(section: AdminSection, id: string | null, values: AdminValues) {
    const response = id === null
      ? this.http.post<unknown>(endpointUrl(section), values)
      : this.http.put<unknown>(resourceUrl(section, id), values);
    return response.pipe(map(parseId));
  }

  delete(section: AdminSection, id: string) {
    return this.http.delete<unknown>(resourceUrl(section, id)).pipe(map(value => {
      if (value !== true) throw new Error('The API did not confirm deletion.');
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
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw invalidResponse();
  const row = value as Record<string, unknown>;
  const values: AdminValues = {};
  for (const field of section.fields) {
    const fieldValue = row[field.key];
    if (fieldValue === null && !field.required) values[field.key] = null;
    else if (field.kind === 'integer' && isAdminInteger(fieldValue)) values[field.key] = fieldValue;
    else if (!field.kind && typeof fieldValue === 'string') values[field.key] = fieldValue;
    else throw invalidResponse();
  }
  return { id: parseId(row[section.idKey]), values };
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

function invalidResponse(): Error {
  return new Error('Unexpected response from the admin API.');
}
