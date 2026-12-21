import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of, startWith, switchMap } from 'rxjs';
import { AdminSection, divisionRosterSection, divisionSection, MEMBERS_SECTION, TEAMS_SECTION } from '../../interfaces/admin-section.interface';
import { AdminApiService, isAdminId } from '../../services/admin-api.service';
import { AdminListComponent } from '../admin-list/admin-list.component';

type RosterState =
  | { status: 'loading' | 'invalid' | 'error' }
  | { status: 'loaded'; section: AdminSection };

const loading: RosterState = { status: 'loading' };

@Component({
  selector: 'app-division-roster',
  imports: [RouterLink, AdminListComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './division-roster.component.html',
})
export class DivisionRosterComponent {
  readonly seasonId = input.required<string>();
  readonly divisionId = input.required<string>();
  readonly teamId = input.required<string>();
  private readonly api = inject(AdminApiService);
  private readonly ids = computed(() => [this.seasonId(), this.divisionId(), this.teamId()] as const);

  protected readonly state = toSignal(toObservable(this.ids).pipe(
    switchMap(([seasonId, divisionId, teamId]) => {
      if (!isAdminId(seasonId) || !isAdminId(divisionId) || !isAdminId(teamId)) {
        return of<RosterState>({ status: 'invalid' });
      }

      return forkJoin({
        division: this.api.get(divisionSection(seasonId), divisionId),
        team: this.api.get(TEAMS_SECTION, teamId),
        members: this.api.list(MEMBERS_SECTION),
      }).pipe(
        map(({ division, team, members }): RosterState => {
          const name = team.values['name'];
          if (typeof name !== 'string' || division.id.toLowerCase() !== divisionId.toLowerCase() ||
              team.id.toLowerCase() !== teamId.toLowerCase()) {
            return { status: 'error' };
          }
          return {
            status: 'loaded',
            section: divisionRosterSection(seasonId, divisionId, teamId, name,
              members.map(member => ({ id: member.id, label: `${member.values['nickname']} (${member.values['discord']})` }))),
          };
        }),
        catchError(() => of<RosterState>({ status: 'error' })),
        startWith(loading),
      );
    }),
  ), { initialValue: loading });
}
