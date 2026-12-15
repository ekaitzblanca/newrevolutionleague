import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteLanguageService } from '../../services/site-language.service';

type HomePillarIcon = 'competition' | 'community' | 'evolution';

interface HomePillar {
  icon: HomePillarIcon;
  title: string;
  description: string;
}

interface HomeCopy {
  eyebrow: string;
  headlineFirst: string;
  headlineSecond: string;
  introduction: string;
  register: string;
  pillarsLabel: string;
  pillars: readonly HomePillar[];
}

@Component({
  selector: 'app-home-page',
  imports: [NgOptimizedImage, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.css',
})
export class HomePageComponent {
  private readonly siteLanguage = inject(SiteLanguageService);

  readonly copy = computed<HomeCopy>(() =>
    this.siteLanguage.language() === 'es'
      ? {
          eyebrow: 'NEW REVOLUTION LEAGUE',
          headlineFirst: 'UNA NUEVA ERA',
          headlineSecond: 'PARA ROCKET LEAGUE',
          introduction: 'Una competición española, competitiva y orientada a la comunidad.',
          register: 'INSCRIBE A TU EQUIPO',
          pillarsLabel: 'Lo que define a New Revolution League',
          pillars: [
            {
              icon: 'competition',
              title: 'COMPETICIÓN',
              description: 'Ligas estructuradas y un entorno competitivo de calidad.',
            },
            {
              icon: 'community',
              title: 'COMUNIDAD',
              description: 'Un punto de encuentro para equipos, jugadores y aficionados.',
            },
            {
              icon: 'evolution',
              title: 'EVOLUCIÓN',
              description: 'Un proyecto a largo plazo, diseñado para crecer junto a la comunidad.',
            },
          ],
        }
      : {
          eyebrow: 'NEW REVOLUTION LEAGUE',
          headlineFirst: 'A NEW ERA',
          headlineSecond: 'FOR ROCKET LEAGUE',
          introduction: 'A Spanish competition built to be competitive and community-focused.',
          register: 'REGISTER YOUR TEAM',
          pillarsLabel: 'What defines New Revolution League',
          pillars: [
            {
              icon: 'competition',
              title: 'COMPETITION',
              description: 'Structured leagues and a high-quality competitive environment.',
            },
            {
              icon: 'community',
              title: 'COMMUNITY',
              description: 'A meeting point for teams, players, and fans.',
            },
            {
              icon: 'evolution',
              title: 'EVOLUTION',
              description: 'A long-term project, designed to grow with the community.',
            },
          ],
        },
  );
}