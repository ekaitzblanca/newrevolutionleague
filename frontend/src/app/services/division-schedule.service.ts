import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable, of, switchMap } from 'rxjs';
import { environment } from '../environments/environment';
import { GameSide, MatchStatus, ScheduleMatch, ScheduleMatchday, ScheduleTeam } from '../interfaces/division-schedule.interface';
import { NavigationConfigService } from './navigation-config.service';

@Injectable({ providedIn: 'root' })
export class DivisionScheduleService {
  private readonly http = inject(HttpClient);
  private readonly navigation = inject(NavigationConfigService);

  getMatchdays(seasonNumber: string, divisionNumber: string): Observable<ScheduleMatchday[] | null> {
    return this.navigation.getNavigationConfig().pipe(
      switchMap(({ seasons }) => {
        const season = seasons.find(({ number }) => String(number) === seasonNumber);
        const division = season?.divisions.find(({ number }) => String(number) === divisionNumber);
        if (!division) return of(null);

        const url = `${environment.apiSchedule}/${encodeURIComponent(division.id)}`;
        return this.http.get<unknown>(url).pipe(map(payload => list(payload).map(parseMatchday)));
      }),
    );
  }
}

function parseMatchday(value: unknown): ScheduleMatchday {
  const entry = record(value);
  const number = entry['number'];
  if (typeof number !== 'number' || !Number.isInteger(number)) throw invalidResponse();

  const startDate = parseDate(entry['start_date']);
  const finishDate = parseDate(entry['finish_date']);
  if (finishDate < startDate) throw invalidResponse();

  return { id: text(entry['id_matchday']), number, startDate, finishDate, matches: list(entry['matches']).map(parseMatch) };
}

function parseMatch(value: unknown): ScheduleMatch {
  const entry = record(value);
  const home = parseTeam(entry['team_home']);
  const away = parseTeam(entry['team_away']);
  const status = parseStatus(entry['status']);

  return {
    id: text(entry['id_match']),
    scheduledAt: entry['scheduled_at'] === null ? null : parseDate(entry['scheduled_at']),
    status,
    home,
    away,
    score: status === 'PLAYED' ? parseScore(entry['home_game_wins'], entry['away_game_wins']) : null,
    forfeitWinner: status === 'FORFEIT' ? parseForfeitWinner(entry['forfeit_winner']) : null,
  };
}

function parseForfeitWinner(value: unknown): GameSide | null {
  if (value === null || value === 'HOME' || value === 'AWAY') return value;
  throw invalidResponse();
}

function parseScore(homeWins: unknown, awayWins: unknown): ScheduleMatch['score'] {
  if (homeWins === null && awayWins === null) return null;
  if (typeof homeWins !== 'number' || !Number.isInteger(homeWins) || homeWins < 0
    || typeof awayWins !== 'number' || !Number.isInteger(awayWins) || awayWins < 0) {
    throw invalidResponse();
  }
  return { homeWins, awayWins };
}

function parseTeam(value: unknown): ScheduleTeam {
  const team = record(value);
  return { name: text(team['name']), tag: text(team['tag']), logo: nullableText(team['logo']) };
}

function parseDate(value: unknown): Date {
  const date = text(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw invalidResponse();
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    throw invalidResponse();
  }
  return parsed;
}

function parseStatus(value: unknown): MatchStatus {
  if (value === 'PENDING' || value === 'SCHEDULED' || value === 'PLAYED' || value === 'FORFEIT') {
    return value;
  }
  throw invalidResponse();
}

function record(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw invalidResponse();
  return value as Record<string, unknown>;
}

function list(value: unknown): unknown[] {
  if (!Array.isArray(value)) throw invalidResponse();
  return value;
}

function text(value: unknown): string {
  if (typeof value !== 'string') throw invalidResponse();
  return value;
}

function nullableText(value: unknown): string | null {
  return value === null ? null : text(value);
}

function invalidResponse(): Error {
  return new Error('The division schedule API response has an invalid structure.');
}
