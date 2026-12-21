import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of, startWith, switchMap } from 'rxjs';
import { AdminSection, divisionSection, divisionTeamSection, MEMBERS_SECTION, TEAMS_SECTION } from '../../interfaces/admin-section.interface';
import { AdminApiService, isAdminId } from '../../services/admin-api.service';
import { AdminListComponent } from '../admin-list/admin-list.component';

type DivisionTeamsState =
  | { status: 'loading' | 'invalid' | 'error' }
  | { status: 'loaded'; section: AdminSection };

const loading: DivisionTeamsState = { status: 'loading' };

@Component({
  selector: 'app-division-teams',
  imports: [RouterLink, AdminListComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './division-teams.component.html',
})
export class DivisionTeamsComponent {
  readonly seasonId = input.required<string>();
  readonly divisionId = input.required<string>();
  private readonly api = inject(AdminApiService);
  private readonly ids = computed(() => ({ seasonId: this.seasonId(), divisionId: this.divisionId() }));

  protected readonly state = toSignal(toObservable(this.ids).pipe(
    switchMap(({ seasonId, divisionId }) => {
      if (!isAdminId(seasonId) || !isAdminId(divisionId)) return of<DivisionTeamsState>({ status: 'invalid' });

      return forkJoin({
        division: this.api.get(divisionSection(seasonId), divisionId),
        teams: this.api.list(TEAMS_SECTION),
        members: this.api.list(MEMBERS_SECTION),
      }).pipe(
        map(({ division, teams, members }): DivisionTeamsState => {
          const number = division.values['number'];
          if (typeof number !== 'number' || division.id.toLowerCase() !== divisionId.toLowerCase()) {
            return { status: 'error' };
          }
          return {
            status: 'loaded',
            section: divisionTeamSection(
              seasonId, divisionId, number,
              teams.map(team => ({ id: team.id, label: `${team.values['name']} (${team.values['tag']})` })),
              members.map(member => ({ id: member.id, label: `${member.values['nickname']} (${member.values['discord']})` })),
            ),
          };
        }),
        catchError(() => of<DivisionTeamsState>({ status: 'error' })),
        startWith(loading),
      );
    }),
  ), { initialValue: loading });
}
