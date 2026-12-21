import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { AdminSection, divisionSection, matchdaySection } from '../../interfaces/admin-section.interface';
import { AdminApiService, isAdminId } from '../../services/admin-api.service';
import { AdminListComponent } from '../admin-list/admin-list.component';

type MatchdaysState =
  | { status: 'loading' | 'invalid' | 'error' }
  | { status: 'loaded'; section: AdminSection };

const loading: MatchdaysState = { status: 'loading' };

@Component({
  selector: 'app-division-matchdays',
  imports: [RouterLink, AdminListComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './division-matchdays.component.html',
})
export class DivisionMatchdaysComponent {
  readonly seasonId = input.required<string>();
  readonly divisionId = input.required<string>();
  private readonly api = inject(AdminApiService);
  private readonly ids = computed(() => [this.seasonId(), this.divisionId()] as const);

  protected readonly state = toSignal(toObservable(this.ids).pipe(
    switchMap(([seasonId, divisionId]) => {
      if (!isAdminId(seasonId) || !isAdminId(divisionId)) return of<MatchdaysState>({ status: 'invalid' });

      return this.api.get(divisionSection(seasonId), divisionId).pipe(
        map((division): MatchdaysState => {
          const number = division.values['number'];
          if (typeof number !== 'number' || division.id.toLowerCase() !== divisionId.toLowerCase()) {
            return { status: 'error' };
          }
          return { status: 'loaded', section: matchdaySection(seasonId, divisionId, number) };
        }),
        catchError(() => of<MatchdaysState>({ status: 'error' })),
        startWith(loading),
      );
    }),
  ), { initialValue: loading });
}
