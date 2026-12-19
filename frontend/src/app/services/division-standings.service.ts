import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable, of, switchMap } from 'rxjs';
import { environment } from '../environments/environment';
import { DivisionStanding } from '../interfaces/division-standing.interface';
import { NavigationConfigService } from './navigation-config.service';

@Injectable({ providedIn: 'root' })
export class DivisionStandingsService {
  private readonly http = inject(HttpClient);
  private readonly navigation = inject(NavigationConfigService);

  getStandings(seasonNumber: string, divisionNumber: string): Observable<DivisionStanding[] | null> {
    return this.navigation.getNavigationConfig().pipe(
      switchMap(({ seasons }) => {
        const season = seasons.find(({ number }) => String(number) === seasonNumber);
        const division = season?.divisions.find(({ number }) => String(number) === divisionNumber);
        if (!season || !division) return of(null);

        const url = `${environment.apiDivisions}/${encodeURIComponent(season.id)}/${encodeURIComponent(division.id)}/standings`;
        return this.http.get<unknown>(url).pipe(map(parseStandings));
      }),
    );
  }
}

function parseStandings(payload: unknown): DivisionStanding[] {
  if (!Array.isArray(payload)) throw invalidResponse();
  return payload.map((value: unknown) => {
    const row = record(value);
    const team = record(row['team']);
    const teamId = team['id_team'];
    const teamName = team['name'];
    if (typeof teamId !== 'string' || typeof teamName !== 'string') throw invalidResponse();

    return {
      teamId,
      teamName,
      position: integer(row['position'], 1),
      seriesWon: integer(row['series_won'], 0),
      seriesLost: integer(row['series_lost'], 0),
      gamesWon: integer(row['games_won'], 0),
      gamesLost: integer(row['games_lost'], 0),
      gameDifference: integer(row['game_difference']),
    };
  });
}

function record(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw invalidResponse();
  return value as Record<string, unknown>;
}

function integer(value: unknown, minimum = Number.MIN_SAFE_INTEGER): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < minimum) {
    throw invalidResponse();
  }
  return value;
}

function invalidResponse(): Error {
  return new Error('The division standings API response has an invalid structure.');
}
