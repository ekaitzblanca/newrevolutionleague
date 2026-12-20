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
    if (typeof fieldValue !== 'string' && (field.required || fieldValue !== null)) throw invalidResponse();
    values[field.key] = fieldValue;
  }
  return { id: parseId(row[section.idKey]), values };
}

function parseId(value: unknown): string {
  if (typeof value !== 'string' || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value)) {
    throw invalidResponse();
  }
  return value;
}

function invalidResponse(): Error {
  return new Error('Unexpected response from the admin API.');
}
