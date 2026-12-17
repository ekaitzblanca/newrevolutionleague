import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { ScheduleMatchday } from '../../../interfaces/division-schedule.interface';
import { DivisionScheduleService } from '../../../services/division-schedule.service';
import { SiteLanguageService } from '../../../services/site-language.service';

type ScheduleState =
  | { status: 'loading' | 'not-found' | 'error' }
  | { status: 'loaded'; matchdays: ScheduleMatchday[] };

const loading = { status: 'loading' } as const;

@Component({
  selector: 'app-division-schedule',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './division-schedule.component.html',
  styleUrl: './division-schedule.component.css',
})
export class DivisionScheduleComponent {
  readonly seasonNumber = input.required<string>();
  readonly divisionNumber = input.required<string>();

  private readonly service = inject(DivisionScheduleService);
  private readonly language = inject(SiteLanguageService).language;
  private readonly selection = computed(() => [this.seasonNumber(), this.divisionNumber()] as const);

  readonly state = toSignal(
    toObservable(this.selection).pipe(
      switchMap(([season, division]) => this.service.getMatchdays(season, division).pipe(
        map((matchdays): ScheduleState => matchdays === null
          ? { status: 'not-found' } : { status: 'loaded', matchdays }),
        catchError(() => of<ScheduleState>({ status: 'error' })),
        startWith(loading),
      )),
    ),
    { initialValue: loading },
  );

  readonly matchdays = computed(() => {
    const state = this.state();
    return state.status === 'loaded' ? state.matchdays : [];
  });
  readonly selectedIndex = linkedSignal({ source: this.matchdays, computation: () => 0 });
  readonly matchday = computed(() => this.matchdays()[this.selectedIndex()]);
  readonly dateFormat = computed(() => new Intl.DateTimeFormat(this.language(), {
    day: 'numeric', month: 'short', timeZone: 'UTC',
  }));
  readonly copy = computed(() => this.language() === 'es' ? {
    matchday: 'Jornada',
    loading: 'Cargando calendario…',
    notFound: 'No se encontró la división.',
    error: 'No se pudo cargar el calendario.',
    empty: 'Todavía no hay jornadas.',
    noMatches: 'Todavía no hay partidos para esta jornada.',
    previous: 'Jornada anterior',
    next: 'Jornada siguiente',
    winner: 'Ganador',
    status: { PENDING: 'Pendiente', SCHEDULED: 'Programado', PLAYED: 'Finalizado', FORFEIT: 'Incomparecencia' },
  } : {
    matchday: 'Matchday',
    loading: 'Loading schedule…',
    notFound: 'The division was not found.',
    error: 'Could not load the schedule.',
    empty: 'There are no matchdays yet.',
    noMatches: 'There are no matches for this matchday yet.',
    previous: 'Previous matchday',
    next: 'Next matchday',
    winner: 'Winner',
    status: { PENDING: 'Pending', SCHEDULED: 'Scheduled', PLAYED: 'Played', FORFEIT: 'Forfeit' },
  });

  changeMatchday(offset: number): void {
    const index = this.selectedIndex() + offset;
    if (index >= 0 && index < this.matchdays().length) this.selectedIndex.set(index);
  }
}
