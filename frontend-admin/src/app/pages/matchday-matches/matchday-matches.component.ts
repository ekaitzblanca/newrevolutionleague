import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of, startWith, switchMap } from 'rxjs';
import { AdminSection, matchdaySection, matchSection } from '../../interfaces/admin-section.interface';
import { AdminApiService, isAdminId } from '../../services/admin-api.service';
import { AdminListComponent } from '../admin-list/admin-list.component';

type MatchesState =
  | { status: 'loading' | 'invalid' | 'error' }
  | { status: 'loaded'; section: AdminSection };

const loading: MatchesState = { status: 'loading' };

@Component({
  selector: 'app-matchday-matches',
  imports: [RouterLink, AdminListComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './matchday-matches.component.html',
})
export class MatchdayMatchesComponent {
  readonly seasonId = input.required<string>();
  readonly divisionId = input.required<string>();
  readonly matchdayId = input.required<string>();
  private readonly api = inject(AdminApiService);
  private readonly ids = computed(() => [this.seasonId(), this.divisionId(), this.matchdayId()] as const);

  protected readonly state = toSignal(toObservable(this.ids).pipe(
    switchMap(([seasonId, divisionId, matchdayId]) => {
      if (![seasonId, divisionId, matchdayId].every(isAdminId)) return of<MatchesState>({ status: 'invalid' });

      const matchdays = matchdaySection(seasonId, divisionId);
      return forkJoin({
        matchday: this.api.get(matchdays, matchdayId),
        teams: this.api.divisionTeamOptions(divisionId),
      }).pipe(
        map(({ matchday, teams }): MatchesState => {
          const number = matchday.values['number'];
          if (typeof number !== 'number' || matchday.id.toLowerCase() !== matchdayId.toLowerCase()) {
            return { status: 'error' };
          }
          return { status: 'loaded', section: matchSection(matchdays.path, matchdayId, number, teams) };
        }),
        catchError(() => of<MatchesState>({ status: 'error' })),
        startWith(loading),
      );
    }),
  ), { initialValue: loading });
}
