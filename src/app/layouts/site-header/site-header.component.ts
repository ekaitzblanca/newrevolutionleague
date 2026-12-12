import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { NavigationConfig } from '../../interfaces/navigation-config.interface';
import { NavigationConfigService } from '../../services/navigation-config.service';
import { SiteLanguage, SiteLanguageService } from '../../services/site-language.service';

export type HeaderSocialPlatform = 'discord' | 'twitch' | 'x' | 'youtube';

export interface HeaderSocialLink {
  name: string;
  platform: HeaderSocialPlatform;
  url: string | null;
}

const DEFAULT_SOCIAL_LINKS: readonly HeaderSocialLink[] = [
  { name: 'Discord', platform: 'discord', url: null },
  { name: 'Twitch', platform: 'twitch', url: null },
  { name: 'X', platform: 'x', url: null },
  { name: 'YouTube', platform: 'youtube', url: null },
];

type NavigationConfigState =
  | { status: 'loading' }
  | { status: 'loaded'; config: NavigationConfig }
  | { status: 'error'; error: unknown };

@Component({
  selector: 'app-site-header',
  imports: [NgOptimizedImage, RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './site-header.component.html',
  styleUrl: './site-header.component.css',
})
export class SiteHeaderComponent {
  private readonly navigationConfigService = inject(NavigationConfigService);
  private readonly siteLanguage = inject(SiteLanguageService);

  readonly language = this.siteLanguage.language;

  readonly navigationConfigState = toSignal(
    this.navigationConfigService.getNavigationConfig().pipe(
      map((config): NavigationConfigState => ({ status: 'loaded', config })),
      catchError((error: unknown) => of<NavigationConfigState>({ status: 'error', error })),
    ),
    { initialValue: { status: 'loading' } as const },
  );

  readonly languageMenuOpen = signal(false);
  readonly mobileMenuOpen = signal(false);
  readonly divisionMenuOpen = signal(false);
  readonly expandedSeasonNumber = signal<number | null>(null);

  readonly copy = computed(() =>
    this.language() === 'es'
      ? {
          about: 'Conócenos',
          closeMenu: 'Cerrar menú',
          seasons: 'Temporadas',
          season: 'Temporada',
          division: 'División',
          seasonsPending: 'Próximamente',
          seasonsLoading: 'Cargando temporadas...',
          seasonsError: 'No se pudieron cargar las temporadas',
          seasonDivisions: 'Divisiones de {season}',
          followUs: 'Síguenos en',
          home: 'Inicio',
          language: 'Idioma',
          languageEnglish: 'Inglés',
          languageSpanish: 'Castellano',
          menu: 'Abrir menú',
          registrations: 'Inscripciones',
          socialNetworks: 'Redes sociales',
          socialPending: 'Enlace oficial pendiente:',
          toggleSeasons: 'Mostrar temporadas',
          toggleSeasonDivisions: 'Mostrar divisiones de {season}',
        }
      : {
          about: 'About us',
          closeMenu: 'Close menu',
          seasons: 'Seasons',
          season: 'Season',
          division: 'Division',
          seasonsPending: 'Coming soon',
          seasonsLoading: 'Loading seasons...',
          seasonsError: 'Could not load seasons',
          seasonDivisions: '{season} divisions',
          followUs: 'Follow us on',
          home: 'Home',
          language: 'Language',
          languageEnglish: 'English',
          languageSpanish: 'Spanish',
          menu: 'Open menu',
          registrations: 'Registration',
          socialNetworks: 'Social media',
          socialPending: 'Official link pending:',
          toggleSeasons: 'Show seasons',
          toggleSeasonDivisions: 'Show divisions in {season}',
        },
  );

  readonly contactEmail = input<string | null>('newrevolutionleaguerl@gmail.com');
  readonly socialLinks = input<readonly HeaderSocialLink[]>(DEFAULT_SOCIAL_LINKS);
  readonly socialIconPaths: Readonly<Record<HeaderSocialPlatform, string>> = {
    discord: 'images/social/discord.svg',
    twitch: 'images/social/twitch.svg',
    x: 'images/social/x.svg',
    youtube: 'images/social/youtube.svg',
  };

  setLanguage(language: SiteLanguage): void {
    this.siteLanguage.setLanguage(language);
    this.languageMenuOpen.set(false);
  }

  toggleLanguageMenu(): void {
    this.languageMenuOpen.update((open) => !open);
    this.divisionMenuOpen.set(false);
    this.expandedSeasonNumber.set(null);
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
    this.divisionMenuOpen.set(false);
    this.expandedSeasonNumber.set(null);
  }

  openDivisionMenu(): void {
    if (!this.divisionMenuOpen()) {
      this.expandedSeasonNumber.set(null);
    }

    this.divisionMenuOpen.set(true);
    this.languageMenuOpen.set(false);
  }

  closeDivisionMenu(event?: FocusEvent): void {
    if (
      event?.currentTarget instanceof HTMLElement &&
      event.relatedTarget instanceof Node &&
      event.currentTarget.contains(event.relatedTarget)
    ) {
      return;
    }

    this.divisionMenuOpen.set(false);
    this.expandedSeasonNumber.set(null);
  }

  openSeasonDivisions(seasonNumber: number): void {
    this.expandedSeasonNumber.set(seasonNumber);
  }

  closeSeasonDivisions(seasonNumber: number, event?: FocusEvent): void {
    if (
      event?.currentTarget instanceof HTMLElement &&
      event.relatedTarget instanceof Node &&
      event.currentTarget.contains(event.relatedTarget)
    ) {
      return;
    }

    if (this.expandedSeasonNumber() === seasonNumber) {
      this.expandedSeasonNumber.set(null);
    }
  }

  closeMenus(): void {
    this.mobileMenuOpen.set(false);
    this.divisionMenuOpen.set(false);
    this.expandedSeasonNumber.set(null);
    this.languageMenuOpen.set(false);
  }

  divisionSectionLabel(template: string, divisionName: string): string {
    return template.replace('{division}', divisionName);
  }

  seasonLabel(number: number): string {
    return `${this.copy().season} ${number}`;
  }

  divisionLabel(number: number): string {
    return `${this.copy().division} ${number}`;
  }

  divisionSlug(number: number): string {
    return `division-${number}`;
  }

  preventUnavailableSocialLink(event: MouseEvent, url: string | null): void {
    if (!url) {
      event.preventDefault();
    }
  }
}
