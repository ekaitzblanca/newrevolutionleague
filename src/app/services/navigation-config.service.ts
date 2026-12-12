import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { NavigationConfig } from '../interfaces/navigation-config.interface';

@Injectable({ providedIn: 'root' })
export class NavigationConfigService {
  private readonly http = inject(HttpClient);

  getNavigationConfig(): Observable<NavigationConfig> {
    return this.http.get<unknown>('data/league-config.json').pipe(
      map((payload) => {
        if (!isNavigationConfig(payload)) {
          throw new Error('The league configuration has an invalid structure.');
        }

        return payload;
      }),
    );
  }
}

function isNavigationConfig(value: unknown): value is NavigationConfig {
  if (!isRecord(value) || !Array.isArray(value['seasons'])) {
    return false;
  }

  return value['seasons'].every((season) => {
    if (
      !isRecord(season) ||
      typeof season['number'] !== 'number' ||
      !Number.isInteger(season['number']) ||
      season['number'] < 1 ||
      !Array.isArray(season['divisions'])
    ) {
      return false;
    }

    return season['divisions'].every(
      (division) =>
        isRecord(division) &&
        typeof division['number'] === 'number' &&
        Number.isInteger(division['number']) &&
        division['number'] >= 1,
    );
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}