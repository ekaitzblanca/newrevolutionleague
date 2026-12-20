import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { AdminSection, divisionSection, SEASONS_SECTION } from '../../interfaces/admin-section.interface';
import { AdminApiService, isAdminId } from '../../services/admin-api.service';
import { AdminListComponent } from '../admin-list/admin-list.component';

type SeasonState =
  | { status: 'loading' | 'invalid' | 'error' }
  | { status: 'loaded'; section: AdminSection };

const loading: SeasonState = { status: 'loading' };

@Component({
  selector: 'app-season-divisions',
  imports: [RouterLink, AdminListComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './season-divisions.component.html',
})
export class SeasonDivisionsComponent {
  readonly seasonId = input.required<string>();
  private readonly api = inject(AdminApiService);

  protected readonly state = toSignal(toObservable(this.seasonId).pipe(
    switchMap(id => isAdminId(id)
      ? this.api.get(SEASONS_SECTION, id).pipe(
        map((season): SeasonState => {
          const number = season.values['number'];
          if (typeof number !== 'number' || season.id.toLowerCase() !== id.toLowerCase()) return { status: 'error' };
          return { status: 'loaded', section: divisionSection(id, number) };
        }),
        catchError(() => of<SeasonState>({ status: 'error' })),
        startWith(loading),
      )
      : of<SeasonState>({ status: 'invalid' })),
  ), { initialValue: loading });
}
