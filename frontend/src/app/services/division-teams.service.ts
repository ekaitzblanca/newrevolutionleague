import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable, of, switchMap } from 'rxjs';
import { environment } from '../environments/environment';
import { DivisionRosterMember, DivisionTeam } from '../interfaces/division-team.interface';
import { NavigationConfigService } from './navigation-config.service';

@Injectable({ providedIn: 'root' })
export class DivisionTeamsService {
  private readonly http = inject(HttpClient);
  private readonly navigation = inject(NavigationConfigService);

  getTeams(seasonNumber: string, divisionNumber: string): Observable<DivisionTeam[] | null> {
    return this.navigation.getNavigationConfig().pipe(
      switchMap(({ seasons }) => {
        const season = seasons.find(({ number }) => String(number) === seasonNumber);
        const division = season?.divisions.find(({ number }) => String(number) === divisionNumber);
        if (!season || !division) return of(null);

        const url = `${environment.apiDivisions}/${encodeURIComponent(season.id)}/${encodeURIComponent(division.id)}`;
        return this.http.get<unknown>(url).pipe(map(parseTeams));
      }),
    );
  }
}

function parseTeams(payload: unknown): DivisionTeam[] {
  const teams = record(payload)['division_teams'];
  if (!Array.isArray(teams)) throw invalidResponse();

  return teams.map((value: unknown) => {
    const entry = record(value);
    const team = record(entry['team']);
    const roster = entry['division_team_roster'];
    const logo = team['logo'];
    if (!Array.isArray(roster) || (logo !== null && typeof logo !== 'string')) {
      throw invalidResponse();
    }

    return {
      id: text(team['id_team']),
      name: text(team['name']),
      tag: text(team['tag']),
      logo,
      manager: text(record(entry['manager'])['nickname']),
      coach: entry['coach'] === null ? null : text(record(entry['coach'])['nickname']),
      roster: roster.map(parseRosterMember),
    };
  });
}

function parseRosterMember(value: unknown): DivisionRosterMember {
  const entry = record(value);
  const member = record(entry['member']);
  const isCaptain = entry['is_captain'];
  const isSubstitute = entry['is_substitute'];
  const leftOn = entry['left_on'];
  if (
    typeof isCaptain !== 'boolean' ||
    typeof isSubstitute !== 'boolean' ||
    (leftOn !== null && typeof leftOn !== 'string')
  ) {
    throw invalidResponse();
  }

  return {
    id: text(member['id_member']),
    nickname: text(member['nickname']),
    isCaptain,
    isSubstitute,
    hasLeft: leftOn !== null,
  };
}

function record(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw invalidResponse();
  }
  return value as Record<string, unknown>;
}

function text(value: unknown): string {
  if (typeof value !== 'string') throw invalidResponse();
  return value;
}

function invalidResponse(): Error {
  return new Error('The division teams API response has an invalid structure.');
}
