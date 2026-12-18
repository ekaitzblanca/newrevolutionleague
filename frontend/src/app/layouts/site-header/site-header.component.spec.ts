import { DOCUMENT } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { environment } from '../../environments/environment';
import { SiteHeaderComponent } from './site-header.component';
import { routes } from '../../app.routes';

const DEFAULT_SEASONS_RESPONSE = [
  {
    id_season: 'season-1',
    number: 1,
    divisions: [
      { id_division: 'division-1', number: 1 },
      { id_division: 'division-2', number: 2 },
    ],
  },
];

function createHeaderFixture(
  seasonsResponse: object = DEFAULT_SEASONS_RESPONSE,
): ComponentFixture<SiteHeaderComponent> {
  const fixture = TestBed.createComponent(SiteHeaderComponent);
  TestBed.inject(HttpTestingController)
    .expectOne(environment.apiSeasons)
    .flush(seasonsResponse);
  fixture.detectChanges();
  return fixture;
}

describe('SiteHeaderComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SiteHeaderComponent],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('shows the competition logo and marks Home active on the root route', async () => {
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/home');

    const fixture = createHeaderFixture();
    await fixture.whenStable();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const logo = element.querySelector<HTMLImageElement>('.brand-link img');
    const homeLink = element.querySelector<HTMLAnchorElement>('.navigation-link');
    const contactLink = element.querySelector<HTMLAnchorElement>('.utility-contact');
    const socialLinks = element.querySelectorAll<HTMLAnchorElement>('.social-link');
    const socialIcons = element.querySelectorAll('.social-link img');

    expect(logo?.getAttribute('src')).toBe('images/branding/logo_sin_fondo.webp');
    expect(logo?.alt).toBe('New Revolution League');
    expect(homeLink?.getAttribute('aria-current')).toBe('page');
    expect(contactLink?.getAttribute('href')).toBe('mailto:newrevolutionleaguerl@gmail.com');
    expect(contactLink?.textContent).toContain('newrevolutionleaguerl@gmail.com');
    expect(element.querySelector('.utility-socials__label')?.textContent).toBe('Síguenos en');
    expect(element.querySelector('.primary-navigation')?.textContent).toContain('Temporadas');
    expect(socialLinks).toHaveLength(4);
    expect(socialIcons).toHaveLength(4);
    expect(Array.from(socialLinks, (link) => link.getAttribute('href'))).toEqual([
      'https://discord.gg/Zukwsdtbjk',
      null,
      'https://x.com/newrevolutionrl',
      null,
    ]);

    await router.navigateByUrl('/registrations');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const navigationLinks = element.querySelectorAll<HTMLAnchorElement>('a.navigation-link');
    expect(navigationLinks[0].hasAttribute('aria-current')).toBe(false);
    expect(navigationLinks[1].getAttribute('aria-current')).toBe('page');
  });

  it('switches header labels when English is selected', () => {
    const fixture = createHeaderFixture();
    const element = fixture.nativeElement as HTMLElement;

    element.querySelector<HTMLButtonElement>('.language-picker__trigger')?.click();
    fixture.detectChanges();
    const englishOption = Array.from(
      element.querySelectorAll<HTMLButtonElement>('.language-option'),
    ).find((option) => option.textContent?.includes('EN'));

    englishOption?.click();
    fixture.detectChanges();

    expect(element.querySelector('.primary-navigation')?.textContent).toContain('About us');
    expect(element.querySelector('.primary-navigation')?.textContent).toContain('Seasons');
    expect(element.querySelector('.language-picker__trigger')?.textContent).toContain('EN');
    expect(TestBed.inject(DOCUMENT).documentElement.lang).toBe('en');

    element.querySelector<HTMLButtonElement>('.season-navigation__toggle')?.click();
    fixture.detectChanges();
    element.querySelector<HTMLButtonElement>('.season-option__toggle')?.click();
    fixture.detectChanges();
    expect(element.querySelector('.season-option__toggle')?.textContent).toContain('Season 1');
    expect(element.querySelector('.division-option__link')?.textContent).toContain('Division 1');
  });

  it('opens the About dropdown and navigates to the selected section', async () => {
    const fixture = createHeaderFixture();
    const element = fixture.nativeElement as HTMLElement;
    const router = TestBed.inject(Router);
    const toggle = element.querySelector<HTMLButtonElement>('.about-navigation__toggle')!;
    const options = element.querySelector<HTMLElement>('#about-options')!;
    const [overview, donations] = options.querySelectorAll<HTMLAnchorElement>('a');

    expect(options.hidden).toBe(true);
    toggle.click();
    fixture.detectChanges();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(overview.textContent?.trim()).toBe('Conócenos');
    expect(donations.textContent?.trim()).toBe('Donaciones');

    donations.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(options.hidden).toBe(true);

    toggle.click();
    fixture.detectChanges();
    donations.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(router.url).toBe('/donations');
    expect(options.hidden).toBe(true);
    expect(donations.getAttribute('aria-current')).toBe('page');
    expect(overview.hasAttribute('aria-current')).toBe(false);

    toggle.click();
    fixture.detectChanges();
    overview.click();
    await fixture.whenStable();
    expect(router.url).toBe('/about');
  });

  it('expands a season to show divisions and navigates to a selected division', async () => {
    const fixture = createHeaderFixture();
    const element = fixture.nativeElement as HTMLElement;
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/home');

    element.querySelector<HTMLButtonElement>('.season-navigation__toggle')?.click();
    fixture.detectChanges();
    const seasonsMenu = element.querySelector<HTMLElement>('.season-options');
    const seasonToggle = element.querySelector<HTMLButtonElement>('.season-option__toggle');

    expect(seasonsMenu?.hidden).toBe(false);
    expect(seasonToggle?.textContent).toContain('Temporada 1');

    seasonToggle?.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(router.url).toBe('/home');
    expect(seasonsMenu?.querySelector('a:not(.division-option__link)')).toBeNull();
    const seasonDivisions = element.querySelector<HTMLElement>('#season-divisions-1');
    const divisionLinks = seasonDivisions?.querySelectorAll<HTMLAnchorElement>(
      '.division-option__link',
    );

    expect(seasonDivisions?.hidden).toBe(false);
    expect(Array.from(divisionLinks ?? []).map((link) => link.textContent?.trim())).toEqual([
      'División 1',
      'División 2',
    ]);

    expect(seasonDivisions?.querySelector('.division-section-options')).toBeNull();

    divisionLinks?.[0].click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(router.url).toBe('/1/1');
    expect(router.routerState.snapshot.root.firstChild?.paramMap.get('seasonNumber')).toBe('1');
    expect(router.routerState.snapshot.root.firstChild?.paramMap.get('divisionNumber')).toBe('1');
    expect(seasonsMenu?.hidden).toBe(true);
  });

  it('opens the mobile navigation menu', () => {
    const fixture = createHeaderFixture();
    const element = fixture.nativeElement as HTMLElement;

    element.querySelector<HTMLButtonElement>('.mobile-menu-toggle')?.click();
    fixture.detectChanges();

    expect(element.querySelector('.mobile-menu-toggle')?.getAttribute('aria-expanded')).toBe(
      'true',
    );
    expect(element.querySelector('.primary-navigation')?.classList).toContain(
      'primary-navigation--open',
    );
  });

  it('opens the seasons menu on hover and closes it when the pointer leaves', () => {
    const fixture = createHeaderFixture();
    const element = fixture.nativeElement as HTMLElement;
    const seasonNavigation = element.querySelector<HTMLElement>('.season-navigation');
    const seasonsMenu = element.querySelector<HTMLElement>('.season-options');

    seasonNavigation?.dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();
    expect(seasonsMenu?.hidden).toBe(false);

    seasonNavigation?.dispatchEvent(new MouseEvent('mouseleave'));
    fixture.detectChanges();
    expect(seasonsMenu?.hidden).toBe(true);
  });

  it('opens season divisions on hover and closes them when the pointer leaves', () => {
    const fixture = createHeaderFixture();
    const element = fixture.nativeElement as HTMLElement;

    element.querySelector<HTMLButtonElement>('.season-navigation__toggle')?.click();
    fixture.detectChanges();
    const firstSeason = element.querySelector<HTMLElement>('.season-option');
    const seasonDivisionMenu = element.querySelector<HTMLElement>('#season-divisions-1');

    firstSeason?.dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();
    expect(seasonDivisionMenu?.hidden).toBe(false);

    firstSeason?.dispatchEvent(new MouseEvent('mouseleave'));
    fixture.detectChanges();
    expect(seasonDivisionMenu?.hidden).toBe(true);
  });

  it('renders every configured season and its divisions without a fixed menu limit', () => {
    const fixture = createHeaderFixture([
      { id_season: 'season-1', number: 1, divisions: [{ id_division: 'division-1', number: 1 }] },
      { id_season: 'season-2', number: 2, divisions: [{ id_division: 'division-2', number: 1 }] },
      { id_season: 'season-3', number: 3, divisions: [{ id_division: 'division-3', number: 3 }] },
    ]);
    const element = fixture.nativeElement as HTMLElement;

    element.querySelector<HTMLButtonElement>('.season-navigation__toggle')?.click();
    fixture.detectChanges();

    expect(element.querySelectorAll('.season-option__toggle')).toHaveLength(3);

    element.querySelectorAll<HTMLButtonElement>('.season-option__toggle')[1].click();
    fixture.detectChanges();
    expect(element.querySelectorAll('#season-divisions-2 .division-option__link')).toHaveLength(1);
    expect(element.querySelector('#season-divisions-2 .division-option__link')?.textContent).toContain(
      'División 1',
    );
    expect(element.querySelector('#season-divisions-1 a')?.getAttribute('href')).toBe('/1/1');
    expect(element.querySelector('#season-divisions-2 a')?.getAttribute('href')).toBe('/2/1');
  });

  it('shows loading and error states when the public configuration is invalid', () => {
    const fixture = TestBed.createComponent(SiteHeaderComponent);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const request = TestBed.inject(HttpTestingController).expectOne(environment.apiSeasons);

    element.querySelector<HTMLButtonElement>('.season-navigation__toggle')?.click();
    fixture.detectChanges();
    expect(element.querySelector('.season-options')?.textContent).toContain('Cargando temporadas...');

    request.flush({ seasons: 'invalid' });
    fixture.detectChanges();
    expect(element.querySelector('.season-options')?.textContent).toContain(
      'No se pudieron cargar las temporadas',
    );
  });
});
