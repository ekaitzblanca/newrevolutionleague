import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { environment } from './environments/environment';
import { SiteLanguageService } from './services/site-language.service';

function createAppFixture() {
  const fixture = TestBed.createComponent(App);
  fixture.detectChanges();
  TestBed.inject(HttpTestingController)
    .expectOne(`${environment.apiUrl}/Season`)
    .flush([
      {
        id_season: 'season-1',
        number: 1,
        divisions: [
          { id_division: 'division-1', number: 1 },
          { id_division: 'division-2', number: 2 },
        ],
      },
    ]);
  return fixture;
}

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('should create the app', () => {
    const fixture = createAppFixture();
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the global header and router outlet', async () => {
    const fixture = createAppFixture();
    await TestBed.inject(Router).navigateByUrl('/home');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-site-header')).not.toBeNull();
    expect(compiled.querySelector('router-outlet')).not.toBeNull();
    expect(compiled.querySelector('app-home-page')).not.toBeNull();

    await TestBed.inject(Router).navigateByUrl('/');
    expect(TestBed.inject(Router).url).toBe('/home');
  });

  it('keeps the home background when navigating to a division', async () => {
    const fixture = createAppFixture();
    const router = TestBed.inject(Router);
    const element = fixture.nativeElement as HTMLElement;

    await router.navigateByUrl('/home');
    fixture.detectChanges();
    const background = element.querySelector('.page-background');
    expect(background?.getAttribute('src')).toBe('images/branding/home-background.webp');

    await router.navigateByUrl('/1/2');
    fixture.detectChanges();
    TestBed.inject(HttpTestingController)
      .expectOne(`${environment.apiUrl}/DivisionTeam/division-2`)
      .flush([]);
    expect(element.querySelector('app-home-page')).toBeNull();
    expect(element.querySelector('.page-background')).toBe(background);
  });

  it('shows localized registration instructions and disables the form until its URL is available', async () => {
    const fixture = createAppFixture();
    await TestBed.inject(Router).navigateByUrl('/registrations');
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const page = element.querySelector('app-registrations-page');

    expect(page?.querySelector('h1')?.textContent?.trim()).toBe('Inscripciones');
    expect(page?.querySelector('h2')?.textContent?.trim()).toBe('¿Tienes alguna duda?');
    expect(page?.querySelector<HTMLButtonElement>('button')?.disabled).toBe(true);
    expect(page?.querySelector('#registrations-form-unavailable')?.textContent).toContain(
      'El formulario de inscripción todavía no está disponible.',
    );

    const contactLinks = Array.from(page?.querySelectorAll('.registrations__contacts a') ?? []);
    expect(contactLinks.map((link) => [link.getAttribute('aria-label'), link.getAttribute('href')]))
      .toEqual([
        ['Correo electrónico', 'mailto:newrevolutionleaguerl@gmail.com'],
        ['Discord', 'https://discord.gg/Zukwsdtbjk'],
        ['X (Twitter)', 'https://x.com/newrevolutionrl'],
      ]);
    expect(contactLinks.every((link) => !link.textContent?.trim())).toBe(true);

    TestBed.inject(SiteLanguageService).setLanguage('en');
    fixture.detectChanges();

    expect(page?.querySelector('h1')?.textContent?.trim()).toBe('Registration');
    expect(page?.querySelector('button')?.textContent?.trim()).toBe('Open registration form');
    expect(contactLinks[0]?.getAttribute('aria-label')).toBe('Email');
  });

  it('shows the About sections and keeps project support on the separate Donations page', async () => {
    const fixture = createAppFixture();
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/about');
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const about = element.querySelector('app-about-page');

    expect(about?.querySelector('h1')?.textContent?.trim()).toBe('Conócenos');
    expect(Array.from(about?.querySelectorAll('h2') ?? [], (heading) => heading.textContent?.trim()))
      .toEqual(['¿Quiénes somos?', 'Nuestro propósito']);
    expect(about?.textContent).not.toContain('Apoya nuestro proyecto');

    await router.navigateByUrl('/donations');
    fixture.detectChanges();
    const page = element.querySelector('app-donations-page');

    expect(page?.querySelector('h1')?.textContent?.trim()).toBe('Apoya nuestro proyecto');
    const qr = page?.querySelector('img[alt="Código QR para donar a New Revolution League"]');
    expect(qr?.getAttribute('src')).toBe('images/qrcode.webp');
    expect(page?.querySelector('a[download]')).toBeNull();
    expect(page?.textContent).toContain('Donar no es un requisito para participar en la competición.');

    TestBed.inject(SiteLanguageService).setLanguage('en');
    fixture.detectChanges();

    expect(qr?.getAttribute('alt')).toBe('QR code to donate to New Revolution League');
    expect(page?.textContent).toContain('You do not need to donate to take part in the competition.');
  });

  it('opens Teams by default and navigates to sections of the same division', async () => {
    const fixture = createAppFixture();
    const router = TestBed.inject(Router);
    const element = fixture.nativeElement as HTMLElement;

    await router.navigateByUrl('/2/1');
    fixture.detectChanges();

    expect(element.querySelector('app-division-page h1')?.textContent?.trim()).toMatch(
      /^Temporada 2\s*→\s*División 1$/,
    );
    expect(element.querySelector('.division-navigation [aria-current="page"]')?.textContent?.trim())
      .toBe('Equipos');
    expect(
      Array.from(element.querySelectorAll('.division-navigation a'), (link) =>
        link.getAttribute('href'),
      ),
    ).toEqual(['/2/1/teams', '/2/1/standings', '/2/1/statistics', '/2/1/schedule']);

    element.querySelector<HTMLAnchorElement>('a[href="/2/1/schedule"]')?.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(router.url).toBe('/2/1/schedule');
    expect(element.querySelector('app-division-schedule')?.textContent).toContain('No se encontró la división');
    expect(element.querySelector('.division-navigation [aria-current="page"]')?.getAttribute('href'))
      .toBe('/2/1/schedule');
  });

  it('loads standings from the division endpoint and displays the returned positions and results', async () => {
    const fixture = createAppFixture();
    await TestBed.inject(Router).navigateByUrl('/1/1/standings');
    fixture.detectChanges();
    const standings = (fixture.nativeElement as HTMLElement).querySelector('app-division-standings');
    expect(standings?.querySelector('[role="status"]')?.textContent).toContain('Cargando clasificación');

    TestBed.inject(HttpTestingController)
      .expectOne({ method: 'GET', url: `${environment.apiUrl}/Standing/season-1/division-1` })
      .flush([
        {
          team: { id_team: 'team-1', name: 'Home Team' },
          position: 1, series_won: 2, series_lost: 0, games_won: 4, games_lost: 1, game_difference: 3,
        },
        {
          team: { id_team: 'team-2', name: 'Away Team' },
          position: 2, series_won: 0, series_lost: 2, games_won: 1, games_lost: 4, game_difference: -3,
        },
      ]);
    fixture.detectChanges();

    const rows = Array.from(standings?.querySelectorAll('tbody tr') ?? [], row =>
      Array.from(row.children, cell => cell.textContent?.trim()),
    );
    expect(rows).toEqual([
      ['1', 'Home Team', '2', '0', '4', '1', '3'],
      ['2', 'Away Team', '0', '2', '1', '4', '-3'],
    ]);
  });

  it.each([
    [[], 'Todavía no hay equipos'],
    [{ standings: [] }, 'No se pudo cargar la clasificación'],
  ] as const)('distinguishes an empty standings array from an invalid payload', async (body, message) => {
    const fixture = createAppFixture();
    await TestBed.inject(Router).navigateByUrl('/1/1/standings');
    fixture.detectChanges();
    TestBed.inject(HttpTestingController)
      .expectOne(`${environment.apiUrl}/Standing/season-1/division-1`)
      .flush(body);
    fixture.detectChanges();

    const standings = (fixture.nativeElement as HTMLElement).querySelector('app-division-standings');
    expect(standings?.textContent).toContain(message);
    expect(standings?.querySelector('table')).toBeNull();
  });

  it('loads the real schedule contract and navigates between matchdays without inventing scores', async () => {
    const fixture = createAppFixture();
    await TestBed.inject(Router).navigateByUrl('/1/1/schedule');
    fixture.detectChanges();
    const schedule = (fixture.nativeElement as HTMLElement).querySelector('app-division-schedule')!;
    expect(schedule.querySelector('[role="status"]')?.textContent).toContain('Cargando');

    const teams = {
      team_home: { name: 'Local', tag: 'L', logo: null },
      team_away: { name: 'Visitante', tag: 'V', logo: null },
    };
    TestBed.inject(HttpTestingController)
      .expectOne(`${environment.apiUrl}/Schedule/division-1`)
      .flush([
        { id_matchday: 'day-1', number: 1, start_date: '2026-12-18', finish_date: '2026-12-20', matches: [{
          id_match: 'match-1',
          status: 'FORFEIT',
          scheduled_at: '2026-12-19',
          ...teams,
          forfeit_winner: 'AWAY',
          home_game_wins: null,
          away_game_wins: null,
        }, {
          id_match: 'match-2', status: 'PLAYED', scheduled_at: null, ...teams,
          home_game_wins: 3, away_game_wins: 0, forfeit_winner: null,
        }, {
          id_match: 'match-3', status: 'PLAYED', scheduled_at: null, ...teams,
          home_game_wins: null, away_game_wins: null, forfeit_winner: null,
        }, ...(['PENDING', 'SCHEDULED'] as const).map(status => ({
          id_match: status, status, scheduled_at: '2026-12-20', ...teams,
          home_game_wins: 0, away_game_wins: 3, forfeit_winner: 'AWAY',
        }))] },
        { id_matchday: 'day-2', number: 2, start_date: '2026-12-28', finish_date: '2027-01-03', matches: [] },
      ]);
    fixture.detectChanges();

    expect(schedule.querySelector('h2')?.textContent).toBe('Jornada 1');
    expect(schedule.querySelector('.matchday-dates')?.textContent).toMatch(/18.*20.*dic/);
    expect(schedule.querySelector('.match-info')?.textContent).toMatch(/Incomparecencia.*19 dic.*Ganador: Visitante/s);
    expect(Array.from(schedule.querySelectorAll('.match-info'), info => info.textContent?.trim()).slice(1))
      .toEqual([expect.stringMatching(/Finalizado.*3 - 0/s), 'Finalizado', 'Pendiente', 'Programado']);
    expect(schedule.textContent).not.toContain('0 - 0');
    schedule.querySelector<HTMLButtonElement>('[aria-label="Jornada siguiente"]')?.click();
    fixture.detectChanges();
    expect(schedule.querySelector('h2')?.textContent).toBe('Jornada 2');
    expect(schedule.querySelector('.matchday-dates')?.textContent).toMatch(/28.*dic.*3.*ene/);
    expect(schedule.textContent).toContain('no hay partidos');
  });

  it('rejects a forfeit winner that is not a team side', async () => {
    const fixture = createAppFixture();
    await TestBed.inject(Router).navigateByUrl('/1/1/schedule');
    fixture.detectChanges();
    TestBed.inject(HttpTestingController)
      .expectOne(`${environment.apiUrl}/Schedule/division-1`)
      .flush([{ id_matchday: 'day-1', number: 1, start_date: '2026-12-18', finish_date: '2026-12-20', matches: [{
        id_match: 'match-1', status: 'FORFEIT', scheduled_at: null,
        team_home: { name: 'Local', tag: 'L', logo: null },
        team_away: { name: 'Visitante', tag: 'V', logo: null },
        forfeit_winner: 'Visitante',
      }] }]);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('app-division-schedule [role="alert"]')
      ?.textContent).toContain('No se pudo cargar el calendario');
  });

  it('shows a schedule error instead of showing an empty calendar on API failure', async () => {
    const fixture = createAppFixture();
    await TestBed.inject(Router).navigateByUrl('/1/1/schedule');
    fixture.detectChanges();
    TestBed.inject(HttpTestingController)
      .expectOne(`${environment.apiUrl}/Schedule/division-1`)
      .flush(null, { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('app-division-schedule [role="alert"]')
      ?.textContent).toContain('No se pudo cargar el calendario');
  });

  it('resolves the division URL and shows its teams, staff, and player roles', async () => {
    const fixture = createAppFixture();
    await TestBed.inject(Router).navigateByUrl('/1/1');
    fixture.detectChanges();
    const teams = (fixture.nativeElement as HTMLElement).querySelector('app-division-teams');
    expect(teams?.querySelector('[role="status"]')?.textContent).toContain('Cargando equipos');

    TestBed.inject(HttpTestingController)
      .expectOne({ method: 'GET', url: `${environment.apiUrl}/DivisionTeam/division-1` })
      .flush([
        {
          team: { id_team: 'team-1', name: 'Test Team', tag: 'TT', logo: null },
          manager: { nickname: 'Manager', discord: 'not-for-display' },
          coach: null,
          division_team_roster: [{
            member: { id_member: 'player-1', nickname: 'Player' },
            left_on: null,
            is_captain: true,
            is_substitute: false,
           }, {
            member: { id_member: 'player-2', nickname: 'Reserve' },
            left_on: null,
            is_captain: false,
            is_substitute: true,
           }, {
            member: { id_member: 'player-3', nickname: 'Alumni' },
            left_on: '2026-12-15',
            is_captain: true,
            is_substitute: true,
          }],
        },
      ]);
    fixture.detectChanges();

    expect(teams?.closest('.division-panel')).toBeNull();
    expect(teams?.querySelector('.team-card h2')?.textContent).toBe('Test Team');
    expect(teams?.querySelector('dd')?.textContent).toBe('Manager');
    expect(teams?.querySelectorAll('dd')).toHaveLength(1);
    const groups = Array.from(teams?.querySelectorAll('.roster-group') ?? []);
    expect(groups.map(group => group.querySelector('h4 span:not([aria-hidden])')?.textContent)).toEqual([
      'Titulares', 'Suplentes', 'Exjugadores',
    ]);
    expect(groups.map(group => group.querySelector('.roster-name')?.textContent)).toEqual([
      'Player', 'Reserve', 'Alumni',
    ]);
    expect(Array.from(teams?.querySelectorAll('.roster-captain') ?? [], badge =>
      badge.textContent,
    )).toEqual(['Capitán']);
    expect(groups.map(group => group.querySelector('.roster-role')?.textContent)).toEqual([
      undefined, undefined, 'Exjugador',
    ]);
    expect(teams?.textContent).not.toContain('not-for-display');
  });

  it.each([
    [[], 'Todavía no hay equipos', '.teams-message'],
    [{ division_teams: [] }, 'No se pudieron cargar', '[role="alert"]'],
  ] as const)('handles an empty or invalid teams response', async (body, message, selector) => {
    const fixture = createAppFixture();
    await TestBed.inject(Router).navigateByUrl('/1/1/teams');
    fixture.detectChanges();
    TestBed.inject(HttpTestingController)
      .expectOne(`${environment.apiUrl}/DivisionTeam/division-1`)
      .flush(body);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector(`app-division-teams ${selector}`)?.textContent).toContain(message);
  });
});
