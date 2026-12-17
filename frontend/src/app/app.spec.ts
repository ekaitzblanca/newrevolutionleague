import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { environment } from './environments/environment';

function createAppFixture() {
  const fixture = TestBed.createComponent(App);
  fixture.detectChanges();
  TestBed.inject(HttpTestingController)
    .expectOne(environment.apiSeasons)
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
      .expectOne(`${environment.apiDivisions}/season-1/division-2`)
      .flush({ division_teams: [] });
    expect(element.querySelector('app-home-page')).toBeNull();
    expect(element.querySelector('.page-background')).toBe(background);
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

  it('loads the real schedule contract and navigates between matchdays without inventing scores', async () => {
    const fixture = createAppFixture();
    await TestBed.inject(Router).navigateByUrl('/1/1/schedule');
    fixture.detectChanges();
    const schedule = (fixture.nativeElement as HTMLElement).querySelector('app-division-schedule')!;
    expect(schedule.querySelector('[role="status"]')?.textContent).toContain('Cargando');

    TestBed.inject(HttpTestingController)
      .expectOne(`${environment.apiDivisions}/season-1/division-1/matchdays`)
      .flush([
        { id_matchday: 'day-1', number: 1, matches: [{
          id_match: 'match-1',
          status: 'FORFEIT',
          scheduled_at: '2026-12-19',
          team_home: { name: 'Local', tag: 'L', logo: null },
          team_away: { name: 'Visitante', tag: 'V', logo: null },
          forfeit_winner: 'AWAY',
          home_game_wins: null,
          away_game_wins: null,
        }] },
        { id_matchday: 'day-2', number: 2, matches: [] },
      ]);
    fixture.detectChanges();

    expect(schedule.querySelector('h2')?.textContent).toBe('Jornada 1');
    expect(schedule.querySelector('.match-info')?.textContent).toMatch(/Incomparecencia.*19 dic.*Ganador: Visitante/s);
    expect(schedule.textContent).not.toContain('0 - 0');
    schedule.querySelector<HTMLButtonElement>('[aria-label="Jornada siguiente"]')?.click();
    fixture.detectChanges();
    expect(schedule.querySelector('h2')?.textContent).toBe('Jornada 2');
    expect(schedule.textContent).toContain('no hay partidos');
  });

  it('shows a schedule error instead of showing an empty calendar on API failure', async () => {
    const fixture = createAppFixture();
    await TestBed.inject(Router).navigateByUrl('/1/1/schedule');
    fixture.detectChanges();
    TestBed.inject(HttpTestingController)
      .expectOne(`${environment.apiDivisions}/season-1/division-1/matchdays`)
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
      .expectOne({ method: 'GET', url: `${environment.apiDivisions}/season-1/division-1` })
      .flush({
        division_teams: [{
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
        }],
      });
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
    [{ division_teams: [] }, 'Todavía no hay equipos', '.teams-message'],
    [{ division_teams: null }, 'No se pudieron cargar', '[role="alert"]'],
  ] as const)('handles an empty or invalid teams response', async (body, message, selector) => {
    const fixture = createAppFixture();
    await TestBed.inject(Router).navigateByUrl('/1/1/teams');
    fixture.detectChanges();
    TestBed.inject(HttpTestingController)
      .expectOne(`${environment.apiDivisions}/season-1/division-1`)
      .flush(body);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector(`app-division-teams ${selector}`)?.textContent).toContain(message);
  });
});
