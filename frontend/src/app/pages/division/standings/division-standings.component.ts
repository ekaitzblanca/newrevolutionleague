import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { DivisionStanding } from '../../../interfaces/division-standing.interface';
import { DivisionStandingsService } from '../../../services/division-standings.service';
import { SiteLanguageService } from '../../../services/site-language.service';

type StandingsState =
  | { status: 'loading' | 'not-found' | 'error' }
  | { status: 'loaded'; rows: DivisionStanding[] };

const loading = { status: 'loading' } as const;

@Component({
  selector: 'app-division-standings',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './division-standings.component.html',
  styleUrl: './division-standings.component.css',
})
export class DivisionStandingsComponent {
  readonly seasonNumber = input.required<string>();
  readonly divisionNumber = input.required<string>();

  private readonly service = inject(DivisionStandingsService);
  private readonly language = inject(SiteLanguageService).language;
  private readonly selection = computed(() => [this.seasonNumber(), this.divisionNumber()] as const);

  readonly state = toSignal(
    toObservable(this.selection).pipe(
      switchMap(([season, division]) => this.service.getStandings(season, division).pipe(
        map((rows): StandingsState => rows === null
          ? { status: 'not-found' } : { status: 'loaded', rows }),
        catchError(() => of<StandingsState>({ status: 'error' })),
        startWith(loading),
      )),
    ),
    { initialValue: loading },
  );

  readonly copy = computed(() => this.language() === 'es' ? {
    title: 'Clasificación',
    loading: 'Cargando clasificación…',
    notFound: 'No se encontró la división.',
    error: 'No se pudo cargar la clasificación.',
    empty: 'Todavía no hay equipos en la clasificación.',
    columns: ['Puesto', 'Equipo', 'Series ganadas', 'Series perdidas', 'Partidas ganadas', 'Partidas perdidas', 'Diferencia'],
  } : {
    title: 'Standings',
    loading: 'Loading standings…',
    notFound: 'The division was not found.',
    error: 'Could not load the standings.',
    empty: 'There are no teams in the standings yet.',
    columns: ['Position', 'Team', 'Series won', 'Series lost', 'Games won', 'Games lost', 'Difference'],
  });
}
