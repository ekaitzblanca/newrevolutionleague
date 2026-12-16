import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable, shareReplay } from 'rxjs';
import {
  NavigationConfig,
  NavigationDivision,
  NavigationSeason,
} from '../interfaces/navigation-config.interface';
import { environment } from '../environments/environment';

@Injectable({ providedIn: 'root' })
export class NavigationConfigService {
  private readonly http = inject(HttpClient);
  private readonly config = this.http.get<unknown>(environment.apiSeasons).pipe(
    map(parseNavigationConfig),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  getNavigationConfig(): Observable<NavigationConfig> {
    return this.config;
  }
}

function parseNavigationConfig(value: unknown): NavigationConfig {
  if (!Array.isArray(value)) {
    throw new Error('The seasons API response has an invalid structure.');
  }

  return { seasons: value.map(parseSeason) };
}

function parseSeason(value: unknown): NavigationSeason {
  if (!isRecord(value)) {
    throw new Error('The seasons API response has an invalid structure.');
  }

  const id = value['id_season'];
  const number = value['number'];
  const divisions = value['divisions'];

  if (
    typeof id !== 'string' ||
    id.length === 0 ||
    !isPositiveInteger(number) ||
    !Array.isArray(divisions)
  ) {
    throw new Error('The seasons API response has an invalid structure.');
  }

  return {
    id,
    number,
    divisions: divisions.map(parseDivision),
  };
}

function parseDivision(value: unknown): NavigationDivision {
  if (!isRecord(value)) {
    throw new Error('The seasons API response has an invalid structure.');
  }

  const id = value['id_division'];
  const number = value['number'];

  if (typeof id !== 'string' || id.length === 0 || !isPositiveInteger(number)) {
    throw new Error('The seasons API response has an invalid structure.');
  }

  return { id, number };
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}