import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { AdminSection, matchdaySection, matchGameSection, matchSection } from '../../interfaces/admin-section.interface';
import { AdminApiService, isAdminId } from '../../services/admin-api.service';
import { AdminListComponent } from '../admin-list/admin-list.component';

type GamesState =
  | { status: 'loading' | 'invalid' | 'error' }
  | { status: 'loaded'; section: AdminSection };

const loading: GamesState = { status: 'loading' };

@Component({
  selector: 'app-match-games',
  imports: [RouterLink, AdminListComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './match-games.component.html',
})
export class MatchGamesComponent {
  readonly seasonId = input.required<string>();
  readonly divisionId = input.required<string>();
  readonly matchdayId = input.required<string>();
  readonly matchId = input.required<string>();
  private readonly api = inject(AdminApiService);
  private readonly ids = computed(() => [this.seasonId(), this.divisionId(), this.matchdayId(), this.matchId()] as const);

  protected readonly state = toSignal(toObservable(this.ids).pipe(
    switchMap(([seasonId, divisionId, matchdayId, matchId]) => {
      if (![seasonId, divisionId, matchdayId, matchId].every(isAdminId)) return of<GamesState>({ status: 'invalid' });

      const matches = matchSection(matchdaySection(seasonId, divisionId).path, matchdayId);
      return this.api.get(matches, matchId).pipe(
        map((match): GamesState => {
          const home = match.labels?.['id_team_home'];
          const away = match.labels?.['id_team_away'];
          if (home === undefined || away === undefined || match.id.toLowerCase() !== matchId.toLowerCase()) {
            return { status: 'error' };
          }
          return { status: 'loaded', section: matchGameSection(matches.path, matchId, home, away) };
        }),
        catchError(() => of<GamesState>({ status: 'error' })),
        startWith(loading),
      );
    }),
  ), { initialValue: loading });
}
