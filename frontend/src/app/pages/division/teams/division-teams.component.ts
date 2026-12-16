import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { DivisionTeam } from '../../../interfaces/division-team.interface';
import { DivisionTeamsService } from '../../../services/division-teams.service';
import { SiteLanguageService } from '../../../services/site-language.service';

type TeamsState =
  | { status: 'loading' | 'not-found' }
  | { status: 'error'; error: unknown }
  | { status: 'loaded'; teams: readonly DivisionTeam[] };

const loading = { status: 'loading' } as const;

@Component({
  selector: 'app-division-teams',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './division-teams.component.html',
  styleUrl: './division-teams.component.css',
})
export class DivisionTeamsComponent {
  readonly seasonNumber = input.required<string>();
  readonly divisionNumber = input.required<string>();

  private readonly teamsService = inject(DivisionTeamsService);
  private readonly language = inject(SiteLanguageService).language;
  private readonly selection = computed(() => [this.seasonNumber(), this.divisionNumber()] as const);

  readonly state = toSignal(
    toObservable(this.selection).pipe(
      switchMap(([season, division]) =>
        this.teamsService.getTeams(season, division).pipe(
          map((teams): TeamsState => teams === null ? { status: 'not-found' } : { status: 'loaded', teams }),
          catchError((error: unknown) => of<TeamsState>({ status: 'error', error })),
          startWith(loading),
        ),
      ),
    ),
    { initialValue: loading },
  );

  readonly teamCards = computed(() => {
    const state = this.state();
    if (state.status !== 'loaded') return [];

    return state.teams.map(team => ({
      ...team,
      rosterGroups: ([
        { key: 'starters', role: 'starter', members: team.roster.filter(member => !member.hasLeft && !member.isSubstitute) },
        { key: 'substitutes', role: 'substitute', members: team.roster.filter(member => !member.hasLeft && member.isSubstitute) },
        { key: 'formerPlayers', role: 'former', members: team.roster.filter(member => member.hasLeft) },
      ] as const).filter(group => group.members.length),
    }));
  });

  readonly copy = computed(() => this.language() === 'es' ? {
    loading: 'Cargando equipos...',
    notFound: 'No se encontró esta división en la temporada indicada.',
    error: 'No se pudieron cargar los equipos.',
    empty: 'Todavía no hay equipos en esta división.',
    manager: 'Responsable',
    coach: 'Entrenador',
    staff: 'Cuerpo técnico',
    roster: 'Plantilla',
    starters: 'Titulares',
    substitutes: 'Suplentes',
    formerPlayers: 'Exjugadores',
    emptyRoster: 'Todavía no hay jugadores en la plantilla.',
    captain: 'Capitán',
    starter: 'Titular',
    substitute: 'Suplente',
    former: 'Exjugador',
  } : {
    loading: 'Loading teams...',
    notFound: 'This division was not found in the selected season.',
    error: 'Could not load the teams.',
    empty: 'There are no teams in this division yet.',
    manager: 'Manager',
    coach: 'Coach',
    staff: 'Coaching staff',
    roster: 'Roster',
    starters: 'Starters',
    substitutes: 'Substitutes',
    formerPlayers: 'Former players',
    emptyRoster: 'There are no players on this roster yet.',
    captain: 'Captain',
    starter: 'Starter',
    substitute: 'Substitute',
    former: 'Former player',
  });
}
