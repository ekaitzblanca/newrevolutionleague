import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SiteLanguageService } from '../../services/site-language.service';
import { divisionSections } from './division-sections';
import { DivisionScheduleComponent } from './schedule/division-schedule.component';
import { DivisionStandingsComponent } from './standings/division-standings.component';
import { DivisionTeamsComponent } from './teams/division-teams.component';

@Component({
  selector: 'app-division-page',
  imports: [RouterLink, DivisionTeamsComponent, DivisionScheduleComponent, DivisionStandingsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './division-page.component.html',
  styleUrl: './division-page.component.css',
})
export class DivisionPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly language = inject(SiteLanguageService).language;
  private readonly params = toSignal(this.route.paramMap, { requireSync: true });

  readonly seasonNumber = computed(() => this.params().get('seasonNumber'));
  readonly divisionNumber = computed(() => this.params().get('divisionNumber'));
  readonly sections = divisionSections;
  readonly activeSection =
    divisionSections.find((section) => section === this.route.snapshot.routeConfig?.path) ??
    divisionSections[0];

  readonly copy = computed(() =>
    this.language() === 'es'
      ? {
          season: 'Temporada',
          division: 'División',
          navigation: 'Apartados de la división',
          unavailable: 'El contenido de este apartado aún no está disponible.',
          sections: {
            teams: 'Equipos',
            standings: 'Clasificación',
            statistics: 'Estadísticas',
            schedule: 'Calendario',
          },
        }
      : {
          season: 'Season',
          division: 'Division',
          navigation: 'Division sections',
          unavailable: 'Content for this section is not available yet.',
          sections: {
            teams: 'Teams',
            standings: 'Standings',
            statistics: 'Statistics',
            schedule: 'Schedule',
          },
        },
  );
}
