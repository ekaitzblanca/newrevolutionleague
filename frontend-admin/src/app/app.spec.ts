import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { environment } from './environments/environment';

describe('Admin sections', () => {
  const memberUrl = `${environment.apiUrl}/AdminMember`;
  const teamUrl = `${environment.apiUrl}/AdminTeam`;
  const id = '01d4bce8-d571-4ecc-b4cb-3a392a5b6363';
  const member = { id_member: id, nickname: 'Local player', discord: 'local', platform: null, platform_id: null };
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding()), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('updates a member using its detail and sends only changed fields', async () => {
    const harness = await RouterTestingHarness.create('/members');
    http.expectOne({ url: memberUrl, method: 'GET' }).flush([member]);
    harness.detectChanges();
    const page = harness.routeNativeElement!;
    const dialog = mockDialog(page);
    expect(button(page, 'Editar').disabled).toBe(true);
    expect(button(page, 'Eliminar').disabled).toBe(true);
    page.querySelector<HTMLTableRowElement>('tbody tr')!.click();
    harness.detectChanges();
    expect(page.querySelector<HTMLInputElement>('tbody input[type="radio"]')?.checked).toBe(true);
    expect(button(page, 'Eliminar').disabled).toBe(false);
    button(page, 'Editar').click();
    http.expectOne({ url: `${memberUrl}/${id}`, method: 'GET' }).flush(member);
    harness.detectChanges();
    expect(dialog.open).toBe(true);
    expect(dialog.querySelector('h2')?.textContent).toBe('Editar registro');

    const nickname = page.querySelector<HTMLInputElement>('#nickname')!;
    expect(nickname.value).toBe(member.nickname);
    nickname.value = 'Updated player';
    nickname.dispatchEvent(new Event('input'));
    button(page, 'Guardar').click();
    const update = http.expectOne({ url: `${memberUrl}/${id}`, method: 'PUT' });
    expect(update.request.body).toEqual({ nickname: 'Updated player' });
    update.flush(id);
    http.expectOne(memberUrl).flush([{ ...member, nickname: 'Updated player' }]);
    harness.detectChanges();
    expect(dialog.open).toBe(false);
    expect(button(page, 'Editar').disabled).toBe(false);
    expect(page.textContent).toContain('Updated player');
  });

  it('requires team fields before creation and explicit confirmation before deletion', async () => {
    const harness = await RouterTestingHarness.create('/teams');
    http.expectOne({ url: teamUrl, method: 'GET' }).flush([]);
    harness.detectChanges();
    const page = harness.routeNativeElement!;
    const dialog = mockDialog(page);
    button(page, 'Nuevo registro').click();
    harness.detectChanges();
    expect(dialog.open).toBe(true);
    dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
    harness.detectChanges();
    expect(dialog.open).toBe(false);
    button(page, 'Nuevo registro').click();
    harness.detectChanges();
    button(page, 'Guardar').click();
    http.expectNone(teamUrl);
    harness.detectChanges();
    expect(page.textContent).toContain('Introduce un valor');

    for (const [key, value] of [['name', 'Local team'], ['tag', 'LCL']]) {
      const input = page.querySelector<HTMLInputElement>(`#${key}`)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    }
    button(page, 'Guardar').click();
    const create = http.expectOne({ url: teamUrl, method: 'POST' });
    expect(create.request.body).toEqual({ name: 'Local team', tag: 'LCL', logo: null });
    create.flush(null, { status: 400, statusText: 'Bad Request' });
    harness.detectChanges();
    expect(dialog.open).toBe(true);
    expect(dialog.querySelector('[role="alert"]')?.textContent).toContain('HTTP 400');
    button(page, 'Guardar').click();
    http.expectOne({ url: teamUrl, method: 'POST' }).flush(id);
    http.expectOne(teamUrl).flush([{ id_team: id, name: 'Local team', tag: 'LCL', logo: null }]);
    harness.detectChanges();

    expect(button(page, 'Eliminar').disabled).toBe(true);
    page.querySelector<HTMLInputElement>('tbody input[type="radio"]')!.click();
    harness.detectChanges();
    button(page, 'Eliminar').click();
    http.expectNone({ url: `${teamUrl}/${id}`, method: 'DELETE' });
    harness.detectChanges();
    button(page, 'Confirmar eliminación').click();
    http.expectOne({ url: `${teamUrl}/${id}`, method: 'DELETE' }).flush(true);
    http.expectOne(teamUrl).flush([]);
    harness.detectChanges();
    expect(page.textContent).toContain('Registro eliminado');
    expect(button(page, 'Eliminar').disabled).toBe(true);
  });

  it('sorts team names in both directions without clearing filters or selection', async () => {
    const harness = await RouterTestingHarness.create('/teams');
    http.expectOne(teamUrl).flush([
      { id_team: id, name: 'zeta', tag: 'NRL', logo: null },
      { id_team: '11111111-1111-1111-1111-111111111111', name: 'Águila', tag: 'NRL', logo: null },
      { id_team: '22222222-2222-2222-2222-222222222222', name: 'Beta', tag: 'OTH', logo: null },
    ]);
    harness.detectChanges();
    const page = harness.routeNativeElement!;
    const filter = page.querySelector<HTMLInputElement>('[aria-label="Filtrar por Etiqueta"]')!;
    filter.value = 'NRL';
    filter.dispatchEvent(new Event('input'));
    harness.detectChanges();
    page.querySelector<HTMLTableRowElement>('tbody tr')!.click();
    harness.detectChanges();

    const names = () => Array.from(page.querySelectorAll('tbody td:first-child'), cell => cell.textContent.trim());
    button(page, 'Ordenar por Nombre en orden ascendente').click();
    harness.detectChanges();
    expect(names()).toEqual(['Águila', 'zeta']);
    expect(page.querySelector('th[aria-sort="ascending"]')?.getAttribute('aria-label')).toBe('Nombre');
    expect(page.querySelector('tbody .selected td')?.textContent.trim()).toBe('zeta');

    button(page, 'Ordenar por Nombre en orden descendente').click();
    harness.detectChanges();
    expect(names()).toEqual(['zeta', 'Águila']);
  });

  it('opens a season and creates a division there with an integer payload', async () => {
    const seasonUrl = `${environment.apiUrl}/AdminSeason`;
    const divisionUrl = `${environment.apiUrl}/AdminDivision/${id}`;
    const season = { id_season: id, number: 6, divisions: [] };
    const harness = await RouterTestingHarness.create('/seasons');
    http.expectOne(seasonUrl).flush([season]);
    harness.detectChanges();
    const link = harness.routeNativeElement!.querySelector<HTMLAnchorElement>('a')!;
    expect(link.getAttribute('href')).toBe(`/seasons/${id}`);

    await harness.navigateByUrl(link.getAttribute('href')!);
    harness.detectChanges();
    http.expectOne(`${seasonUrl}/${id}`).flush(season);
    harness.detectChanges();
    http.expectOne({ url: divisionUrl, method: 'GET' }).flush([]);
    harness.detectChanges();
    const page = harness.routeNativeElement!;
    expect(page.querySelector('h1')?.textContent).toContain('temporada 6');
    mockDialog(page);
    button(page, 'Nuevo registro').click();
    harness.detectChanges();
    const input = page.querySelector<HTMLInputElement>('#number')!;
    input.value = '2.5';
    input.dispatchEvent(new Event('input'));
    button(page, 'Guardar').click();
    http.expectNone(divisionUrl);
    harness.detectChanges();
    expect(page.textContent).toContain('Introduce un número entero válido');

    input.value = '2';
    input.dispatchEvent(new Event('input'));
    button(page, 'Guardar').click();
    const create = http.expectOne({ url: divisionUrl, method: 'POST' });
    expect(create.request.body).toEqual({ number: 2 });
    create.flush(id);
    http.expectOne({ url: divisionUrl, method: 'GET' }).flush([
      { id_division: '11111111-1111-1111-1111-111111111111', number: 10 },
      { id_division: id, number: 2 },
    ]);
    harness.detectChanges();
    button(page, 'Ordenar por Número en orden ascendente').click();
    harness.detectChanges();
    expect(Array.from(page.querySelectorAll('tbody td:first-child'), cell => cell.textContent.trim())).toEqual(['2', '10']);
  });

  it('manages matchdays from the division using ISO dates and warns before deletion', async () => {
    const divisionId = '11111111-1111-1111-1111-111111111111';
    const matchdayId = '22222222-2222-2222-2222-222222222222';
    const division = { id_division: divisionId, number: 2 };
    const divisionsUrl = `${environment.apiUrl}/AdminDivision/${id}`;
    const matchdaysUrl = `${environment.apiUrl}/AdminMatchday/${divisionId}`;
    const itemUrl = `${matchdaysUrl}/${matchdayId}`;
    const harness = await RouterTestingHarness.create(`/seasons/${id}`);
    http.expectOne(`${environment.apiUrl}/AdminSeason/${id}`).flush({ id_season: id, number: 6 });
    harness.detectChanges();
    http.expectOne(divisionsUrl).flush([division]);
    harness.detectChanges();
    const link = harness.routeNativeElement!.querySelector<HTMLAnchorElement>('a[aria-label^="Ver jornadas"]')!;
    const path = `/seasons/${id}/divisions/${divisionId}/matchdays`;
    expect(link.getAttribute('href')).toBe(path);

    await harness.navigateByUrl(path);
    harness.detectChanges();
    http.expectOne(`${divisionsUrl}/${divisionId}`).flush(division);
    harness.detectChanges();
    http.expectOne(matchdaysUrl).flush([]);
    harness.detectChanges();
    const page = harness.routeNativeElement!;
    expect(page.querySelector('h1')?.textContent).toContain('Jornadas de la división 2');
    const dialog = mockDialog(page);
    button(page, 'Nuevo registro').click();
    harness.detectChanges();
    const inputValue = (key: string, value: string) => {
      const input = dialog.querySelector<HTMLInputElement>(`#${key}`)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };
    inputValue('number', '3');
    inputValue('start_date', '2026-12-21');
    inputValue('finish_date', '2026-12-20');
    button(dialog, 'Guardar').click();
    http.expectNone({ url: matchdaysUrl, method: 'POST' });
    harness.detectChanges();
    expect(dialog.querySelector('[role="alert"]')?.textContent).toContain('no puede ser anterior');

    inputValue('finish_date', '2026-12-27');
    button(dialog, 'Guardar').click();
    const fields = { number: 3, start_date: '2026-12-21', finish_date: '2026-12-27' };
    const record = { id_matchday: matchdayId, id_division: divisionId, ...fields };
    const create = http.expectOne({ url: matchdaysUrl, method: 'POST' });
    expect(create.request.body).toEqual(fields);
    create.flush(matchdayId);
    http.expectOne(matchdaysUrl).flush([record]);
    harness.detectChanges();
    expect(page.querySelector('a[aria-label="Ver partidos de la jornada 3"]')?.getAttribute('href'))
      .toBe(`${path}/${matchdayId}/matches`);

    page.querySelector<HTMLTableRowElement>('tbody tr')!.click();
    harness.detectChanges();
    button(page, 'Editar').click();
    http.expectOne({ url: itemUrl, method: 'GET' }).flush(record);
    harness.detectChanges();
    expect(dialog.querySelector<HTMLInputElement>('#start_date')?.value).toBe('2026-12-21');
    inputValue('finish_date', '2026-12-28');
    button(dialog, 'Guardar').click();
    const update = http.expectOne({ url: itemUrl, method: 'PUT' });
    expect(update.request.body).toEqual({ finish_date: '2026-12-28' });
    update.flush(matchdayId);
    http.expectOne(matchdaysUrl).flush([{ ...record, finish_date: '2026-12-28' }]);
    harness.detectChanges();

    button(page, 'Eliminar').click();
    harness.detectChanges();
    expect(page.textContent).toContain('partidos de esta jornada y sus resultados');
    http.expectNone({ url: itemUrl, method: 'DELETE' });
    button(page, 'Confirmar eliminación').click();
    http.expectOne({ url: itemUrl, method: 'DELETE' }).flush(true);
    http.expectOne(matchdaysUrl).flush([]);
    harness.detectChanges();
    expect(page.textContent).toContain('No hay registros');
  });

  it('manages matches under a matchday using nested teams on reads and team IDs on writes', async () => {
    const divisionId = '11111111-1111-1111-1111-111111111111';
    const matchdayId = '22222222-2222-2222-2222-222222222222';
    const matchId = '33333333-3333-3333-3333-333333333333';
    const home = { id_team: '44444444-4444-4444-4444-444444444444', name: 'Local team', tag: 'LCL', logo: null };
    const away = { id_team: '55555555-5555-5555-5555-555555555555', name: 'Away team', tag: 'AWY', logo: null };
    const matchesUrl = `${environment.apiUrl}/AdminMatch/${matchdayId}`;
    const itemUrl = `${matchesUrl}/${matchId}`;
    const path = `/seasons/${id}/divisions/${divisionId}/matchdays`;
    const harness = await RouterTestingHarness.create(`${path}/${matchdayId}/matches`);
    http.expectOne(`${environment.apiUrl}/AdminMatchday/${divisionId}/${matchdayId}`).flush({
      id_matchday: matchdayId, id_division: divisionId, number: 3, start_date: '2026-12-21', finish_date: '2026-12-27',
    });
    http.expectOne(`${environment.apiUrl}/AdminDivisionTeam/${divisionId}`).flush([{ team: home }, { team: away }]);
    harness.detectChanges();
    http.expectOne({ url: matchesUrl, method: 'GET' }).flush([]);
    harness.detectChanges();
    const page = harness.routeNativeElement!;
    expect(page.querySelector('h1')?.textContent).toContain('Partidos de la jornada 3');
    expect(page.querySelector('a')?.getAttribute('href')).toBe(path);
    const dialog = mockDialog(page);
    button(page, 'Nuevo registro').click();
    harness.detectChanges();
    selectOption(dialog, 'id_team_home', home.id_team);
    selectOption(dialog, 'id_team_away', away.id_team);
    selectOption(dialog, 'status', 'PENDING');
    button(dialog, 'Guardar').click();
    const create = http.expectOne({ url: matchesUrl, method: 'POST' });
    expect(create.request.body).toEqual({
      id_team_home: home.id_team, id_team_away: away.id_team, scheduled_at: null, status: 'PENDING', forfeit_winner: null,
    });
    create.flush(matchId);
    const match = {
      id_match: matchId, id_matchday: matchdayId, team_home: home, team_away: away,
      scheduled_at: null, status: 'PENDING', forfeit_winner: null,
    };
    http.expectOne(matchesUrl).flush([match]);
    harness.detectChanges();
    expect(page.querySelector('tbody')?.textContent).toContain(home.name);
    expect(page.querySelector('tbody')?.textContent).toContain(away.name);
    expect(page.querySelector('a[aria-label="Ver juegos de Local team contra Away team"]')?.getAttribute('href'))
      .toBe(`${path}/${matchdayId}/matches/${matchId}/games`);

    page.querySelector<HTMLTableRowElement>('tbody tr')!.click();
    harness.detectChanges();
    button(page, 'Editar').click();
    http.expectOne({ url: itemUrl, method: 'GET' }).flush(match);
    harness.detectChanges();
    expect(dialog.querySelector<HTMLSelectElement>('#id_team_away')?.value).toBe(away.id_team);
    selectOption(dialog, 'status', 'FORFEIT');
    selectOption(dialog, 'forfeit_winner', 'AWAY');
    button(dialog, 'Guardar').click();
    const update = http.expectOne({ url: itemUrl, method: 'PUT' });
    expect(update.request.body).toEqual({ status: 'FORFEIT', forfeit_winner: 'AWAY' });
    update.flush(matchId);
    http.expectOne(matchesUrl).flush([{ ...match, status: 'FORFEIT', forfeit_winner: 'AWAY' }]);
    harness.detectChanges();
    expect(page.querySelector('tbody')?.textContent).toContain('Incomparecencia');

    button(page, 'Eliminar').click();
    harness.detectChanges();
    expect(page.textContent).toContain('juegos y resultados asociados');
    http.expectNone({ url: itemUrl, method: 'DELETE' });
    button(page, 'Confirmar eliminación').click();
    http.expectOne({ url: itemUrl, method: 'DELETE' }).flush(true);
    http.expectOne(matchesUrl).flush([]);
    harness.detectChanges();
    expect(page.textContent).toContain('No hay registros');
  });

  it('manages games under their match using only the game number in write requests', async () => {
    const divisionId = '11111111-1111-1111-1111-111111111111';
    const matchdayId = '22222222-2222-2222-2222-222222222222';
    const matchId = '33333333-3333-3333-3333-333333333333';
    const gameId = '44444444-4444-4444-4444-444444444444';
    const home = { id_team: '55555555-5555-5555-5555-555555555555', name: 'Local team', tag: 'LCL', logo: null };
    const away = { id_team: '66666666-6666-6666-6666-666666666666', name: 'Away team', tag: 'AWY', logo: null };
    const matchesPath = `/seasons/${id}/divisions/${divisionId}/matchdays/${matchdayId}/matches`;
    const gamesUrl = `${environment.apiUrl}/AdminMatchGame/${matchId}`;
    const gameUrl = `${gamesUrl}/${gameId}`;
    const harness = await RouterTestingHarness.create(`${matchesPath}/${matchId}/games`);
    http.expectOne(`${environment.apiUrl}/AdminMatch/${matchdayId}/${matchId}`).flush({
      id_match: matchId, id_matchday: matchdayId, team_home: home, team_away: away,
      scheduled_at: null, status: 'PENDING', forfeit_winner: null,
    });
    harness.detectChanges();
    http.expectOne({ url: gamesUrl, method: 'GET' }).flush([]);
    harness.detectChanges();

    const page = harness.routeNativeElement!;
    expect(page.querySelector('h1')?.textContent).toContain('Juegos de Local team contra Away team');
    expect(page.querySelector('a')?.getAttribute('href')).toBe(matchesPath);
    const dialog = mockDialog(page);
    const enterGameNumber = (value: string) => {
      const input = dialog.querySelector<HTMLInputElement>('#game_number')!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };
    button(page, 'Nuevo registro').click();
    harness.detectChanges();
    button(dialog, 'Guardar').click();
    http.expectNone({ url: gamesUrl, method: 'POST' });

    enterGameNumber('1');
    button(dialog, 'Guardar').click();
    const create = http.expectOne({ url: gamesUrl, method: 'POST' });
    expect(create.request.body).toEqual({ game_number: 1 });
    create.flush(gameId);
    const game = { id_match_game: gameId, id_match: matchId, game_number: 1 };
    http.expectOne({ url: gamesUrl, method: 'GET' }).flush([game]);
    harness.detectChanges();
    expect(page.querySelector('a[aria-label="Ver jugadores del juego 1"]')?.getAttribute('href'))
      .toBe(`${matchesPath}/${matchId}/games/${gameId}/players`);

    page.querySelector<HTMLTableRowElement>('tbody tr')!.click();
    harness.detectChanges();
    button(page, 'Editar').click();
    http.expectOne({ url: gameUrl, method: 'GET' }).flush(game);
    harness.detectChanges();
    expect(dialog.querySelector<HTMLInputElement>('#game_number')?.value).toBe('1');
    enterGameNumber('2');
    button(dialog, 'Guardar').click();
    const update = http.expectOne({ url: gameUrl, method: 'PUT' });
    expect(update.request.body).toEqual({ game_number: 2 });
    update.flush(gameId);
    http.expectOne({ url: gamesUrl, method: 'GET' }).flush([{ ...game, game_number: 2 }]);
    harness.detectChanges();

    button(page, 'Eliminar').click();
    harness.detectChanges();
    expect(page.textContent).toContain('resultados de jugadores asociados al juego');
    http.expectNone({ url: gameUrl, method: 'DELETE' });
    button(page, 'Confirmar eliminación').click();
    http.expectOne({ url: gameUrl, method: 'DELETE' }).flush(true);
    http.expectOne({ url: gamesUrl, method: 'GET' }).flush([]);
    harness.detectChanges();
    expect(page.textContent).toContain('No hay registros');
  });

  it('manages player results by game and member, distinguishing missing stats from zero', async () => {
    const gameId = '11111111-1111-1111-1111-111111111111';
    const gamesPath = `/seasons/${id}/divisions/${id}/matchdays/${id}/matches/${id}/games`;
    const playersUrl = `${environment.apiUrl}/AdminGamePlayer/${gameId}`;
    const playerUrl = `${playersUrl}/${id}`;
    const harness = await RouterTestingHarness.create(`${gamesPath}/${gameId}/players`);
    http.expectOne(`${environment.apiUrl}/AdminMatchGame/${id}/${gameId}`).flush({
      id_match_game: gameId, id_match: id, game_number: 2,
    });
    http.expectOne(memberUrl).flush([member]);
    harness.detectChanges();
    http.expectOne(playersUrl).flush([]);
    harness.detectChanges();
    const page = harness.routeNativeElement!;
    const dialog = mockDialog(page);
    expect(page.querySelector('h1')?.textContent).toContain('Jugadores del juego 2');
    expect(page.querySelector('a')?.getAttribute('href')).toBe(gamesPath);

    const enter = (key: string, value: string) => {
      const input = dialog.querySelector<HTMLInputElement>(`#${key}`)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };
    button(page, 'Nuevo registro').click();
    harness.detectChanges();
    selectOption(dialog, 'id_member', id);
    selectOption(dialog, 'side', 'HOME');
    enter('goals', '0');
    button(dialog, 'Guardar').click();
    const create = http.expectOne({ url: playerUrl, method: 'POST' });
    expect(create.request.body).toEqual({ side: 'HOME', goals: 0 });
    create.flush(true);
    const player = {
      id_match_game: gameId, member, side: 'HOME', score: null, goals: 0,
      assists: null, saves: null, shots: null, demolitions: null,
    };
    http.expectOne(playersUrl).flush([player]);
    harness.detectChanges();
    expect(page.querySelector('tbody')?.textContent).toContain(member.nickname);
    page.querySelector<HTMLTableRowElement>('tbody tr')!.click();
    harness.detectChanges();
    button(page, 'Editar').click();
    http.expectOne({ url: playerUrl, method: 'GET' }).flush(player);
    harness.detectChanges();
    expect(dialog.querySelector('#id_member')).toBeNull();
    expect(dialog.querySelector<HTMLInputElement>('#goals')?.value).toBe('0');
    enter('goals', '');
    button(dialog, 'Guardar').click();
    http.expectNone({ url: playerUrl, method: 'PUT' });
    harness.detectChanges();
    expect(dialog.textContent).toContain('pero no quitarlo');

    enter('goals', '0');
    enter('assists', '2');
    button(dialog, 'Guardar').click();
    const update = http.expectOne({ url: playerUrl, method: 'PUT' });
    expect(update.request.body).toEqual({ assists: 2 });
    update.flush(true);
    http.expectOne(playersUrl).flush([{ ...player, assists: 2 }]);
    harness.detectChanges();
    button(page, 'Eliminar').click();
    harness.detectChanges();
    http.expectNone({ url: playerUrl, method: 'DELETE' });
    button(page, 'Confirmar eliminación').click();
    http.expectOne({ url: playerUrl, method: 'DELETE' }).flush(true);
    http.expectOne(playersUrl).flush([]);
    harness.detectChanges();
    expect(page.textContent).toContain('No hay registros');
  });

  it('does not list games if the match is not found in the matchday', async () => {
    const harness = await RouterTestingHarness.create(`/seasons/${id}/divisions/${id}/matchdays/${id}/matches/${id}/games`);
    http.expectOne(`${environment.apiUrl}/AdminMatch/${id}/${id}`).flush(null, { status: 404, statusText: 'Not Found' });
    harness.detectChanges();
    http.expectNone(`${environment.apiUrl}/AdminMatchGame/${id}`);
    expect(harness.routeNativeElement?.querySelector('[role="alert"]')?.textContent).toContain('No se pudo cargar el partido');
  });

  it('does not load matches when the matchday ID is invalid', async () => {
    const harness = await RouterTestingHarness.create(`/seasons/${id}/divisions/${id}/matchdays/invalid/matches`);
    harness.detectChanges();
    expect(harness.routeNativeElement?.querySelector('[role="alert"]')?.textContent).toContain('no es válido');
    expect(harness.routeNativeElement?.querySelector('app-admin-list')).toBeNull();
  });

  it('does not load divisions when the season ID is invalid', async () => {
    const harness = await RouterTestingHarness.create('/seasons/not-a-uuid');
    harness.detectChanges();
    expect(harness.routeNativeElement?.querySelector('[role="alert"]')?.textContent).toContain('no es válido');
    expect(harness.routeNativeElement?.querySelector('app-admin-list')).toBeNull();
  });

  it('manages team assignments from a division using both route IDs', async () => {
    const divisionId = '11111111-1111-1111-1111-111111111111';
    const teamId = '22222222-2222-2222-2222-222222222222';
    const coachId = '33333333-3333-3333-3333-333333333333';
    const division = { id_division: divisionId, number: 2 };
    const team = { id_team: teamId, name: 'Local team', tag: 'LCL', logo: null };
    const coach = { ...member, id_member: coachId, nickname: 'Local coach' };
    const assignment = { team, manager: member, coach: null };
    const divisionsUrl = `${environment.apiUrl}/AdminDivision/${id}`;
    const assignmentsUrl = `${environment.apiUrl}/AdminDivisionTeam/${divisionId}`;
    const assignmentUrl = `${assignmentsUrl}/${teamId}`;
    const harness = await RouterTestingHarness.create(`/seasons/${id}`);
    http.expectOne(`${environment.apiUrl}/AdminSeason/${id}`).flush({ id_season: id, number: 6 });
    harness.detectChanges();
    http.expectOne(divisionsUrl).flush([division]);
    harness.detectChanges();
    const link = harness.routeNativeElement!.querySelector<HTMLAnchorElement>('tbody a')!;
    const path = `/seasons/${id}/divisions/${divisionId}/teams`;
    expect(link.getAttribute('href')).toBe(path);

    await harness.navigateByUrl(path);
    harness.detectChanges();
    http.expectOne(`${divisionsUrl}/${divisionId}`).flush(division);
    http.expectOne(teamUrl).flush([team]);
    http.expectOne(memberUrl).flush([member, coach]);
    harness.detectChanges();
    http.expectOne(assignmentsUrl).flush([]);
    harness.detectChanges();
    const page = harness.routeNativeElement!;
    expect(page.querySelector('h1')?.textContent).toContain('división 2');
    const dialog = mockDialog(page);
    button(page, 'Nuevo registro').click();
    harness.detectChanges();
    selectOption(dialog, 'id_team', teamId);
    button(page, 'Guardar').click();
    http.expectNone({ url: assignmentUrl, method: 'POST' });
    selectOption(dialog, 'manager', id);
    button(page, 'Guardar').click();
    const create = http.expectOne({ url: assignmentUrl, method: 'POST' });
    expect(create.request.body).toEqual({ manager: id, coach: null });
    create.flush(true);
    http.expectOne(assignmentsUrl).flush([assignment]);
    harness.detectChanges();
    expect(page.querySelector('tbody')?.textContent).toContain('Local team (LCL)');
    expect(page.querySelector('tbody')?.textContent).toContain(member.nickname);
    expect(page.querySelector('tbody a')?.getAttribute('href')).toBe(`${path}/${teamId}/roster`);

    button(page, 'Nuevo registro').click();
    harness.detectChanges();
    expect(dialog.querySelector(`#id_team option[value="${teamId}"]`)).toBeNull();
    button(dialog, 'Cancelar').click();
    harness.detectChanges();

    page.querySelector<HTMLTableRowElement>('tbody tr')!.click();
    harness.detectChanges();
    button(page, 'Editar').click();
    http.expectOne({ url: assignmentUrl, method: 'GET' }).flush(assignment);
    harness.detectChanges();
    expect(dialog.querySelector('#id_team')).toBeNull();
    selectOption(dialog, 'coach', coachId);
    button(dialog, 'Guardar').click();
    const update = http.expectOne({ url: assignmentUrl, method: 'PUT' });
    expect(update.request.body).toEqual({ coach: coachId });
    update.flush(false);
    harness.detectChanges();
    expect(dialog.open).toBe(true);
    expect(dialog.querySelector('[role="alert"]')?.textContent).toContain('No se pudo confirmar el guardado');
    button(dialog, 'Guardar').click();
    http.expectOne({ url: assignmentUrl, method: 'PUT' }).flush(true);
    http.expectOne(assignmentsUrl).flush([{ ...assignment, coach }]);
    harness.detectChanges();
    expect(page.querySelector('tbody')?.textContent).toContain(coach.nickname);

    button(page, 'Eliminar').click();
    harness.detectChanges();
    expect(page.textContent).toContain('no el equipo');
    http.expectNone({ url: assignmentUrl, method: 'DELETE' });
    button(page, 'Confirmar eliminación').click();
    http.expectOne({ url: assignmentUrl, method: 'DELETE' }).flush(true);
    http.expectOne(assignmentsUrl).flush([]);
    harness.detectChanges();
    expect(page.textContent).toContain('No hay registros');
  });

  it('manages the active roster with member IDs in the URL and boolean roles', async () => {
    const divisionId = '11111111-1111-1111-1111-111111111111';
    const teamId = '22222222-2222-2222-2222-222222222222';
    const team = { id_team: teamId, name: 'Local team', tag: 'LCL', logo: null };
    const rosterUrl = `${environment.apiUrl}/AdminDivisionTeamRoster/${divisionId}/${teamId}`;
    const entryUrl = `${rosterUrl}/${id}`;
    const entry = { member, is_captain: true, is_substitute: false };
    const harness = await RouterTestingHarness.create(`/seasons/${id}/divisions/${divisionId}/teams/${teamId}/roster`);
    http.expectOne(`${environment.apiUrl}/AdminDivision/${id}/${divisionId}`).flush({ id_division: divisionId, number: 2 });
    http.expectOne(`${teamUrl}/${teamId}`).flush(team);
    http.expectOne(memberUrl).flush([member]);
    harness.detectChanges();
    http.expectOne({ url: rosterUrl, method: 'GET' }).flush([]);
    harness.detectChanges();
    const page = harness.routeNativeElement!;
    expect(page.querySelector('h1')?.textContent).toContain('Plantilla de Local team');
    const dialog = mockDialog(page);
    button(page, 'Nuevo registro').click();
    harness.detectChanges();
    selectOption(dialog, 'id_member', id);
    selectOption(dialog, 'is_captain', 'true');
    button(dialog, 'Guardar').click();
    const create = http.expectOne({ url: entryUrl, method: 'POST' });
    expect(create.request.body).toEqual({ is_captain: true, is_substitute: false });
    create.flush(true);
    http.expectOne({ url: rosterUrl, method: 'GET' }).flush([entry]);
    harness.detectChanges();
    expect(page.querySelector('tbody')?.textContent).toContain(member.nickname);

    const memberFilter = page.querySelector<HTMLInputElement>('input[aria-label="Filtrar por Miembro"]')!;
    memberFilter.value = '  LÓCAL  ';
    memberFilter.dispatchEvent(new Event('input'));
    harness.detectChanges();
    expect(page.querySelector('tbody')?.textContent).toContain(member.nickname);
    page.querySelector<HTMLTableRowElement>('tbody tr')!.click();
    const captainFilter = page.querySelector<HTMLSelectElement>('select[aria-label="Filtrar por Capitán"]')!;
    captainFilter.value = 'false';
    captainFilter.dispatchEvent(new Event('change'));
    harness.detectChanges();
    expect(page.querySelector('tbody tr')).toBeNull();
    expect(page.textContent).toContain('No hay registros que coincidan con los filtros');
    expect(button(page, 'Eliminar').disabled).toBe(true);

    captainFilter.value = '';
    captainFilter.dispatchEvent(new Event('change'));
    harness.detectChanges();
    expect(button(page, 'Editar').disabled).toBe(true);
    page.querySelector<HTMLTableRowElement>('tbody tr')!.click();
    harness.detectChanges();
    button(page, 'Editar').click();
    http.expectOne({ url: entryUrl, method: 'GET' }).flush(entry);
    harness.detectChanges();
    expect(dialog.querySelector('#id_member')).toBeNull();
    selectOption(dialog, 'is_captain', 'false');
    button(dialog, 'Guardar').click();
    const update = http.expectOne({ url: entryUrl, method: 'PUT' });
    expect(update.request.body).toEqual({ is_captain: false });
    update.flush(true);
    http.expectOne({ url: rosterUrl, method: 'GET' }).flush([{ ...entry, is_captain: false }]);
    harness.detectChanges();

    button(page, 'Eliminar').click();
    harness.detectChanges();
    http.expectNone({ url: entryUrl, method: 'DELETE' });
    button(page, 'Confirmar eliminación').click();
    http.expectOne({ url: entryUrl, method: 'DELETE' }).flush(true);
    http.expectOne({ url: rosterUrl, method: 'GET' }).flush([]);
    harness.detectChanges();
    expect(page.textContent).toContain('No hay registros');
  });

  it('shows a clear error when Team is not on the deployed API', async () => {
    const harness = await RouterTestingHarness.create('/teams');
    http.expectOne(teamUrl).flush(null, { status: 404, statusText: 'Not Found' });
    harness.detectChanges();
    const page = harness.routeNativeElement!;
    expect(page.querySelector('[role="alert"]')?.textContent).toContain('backend desplegado');
    expect(button(page, 'Nuevo registro').disabled).toBe(true);
  });
});

function selectOption(container: HTMLElement, key: string, value: string): void {
  const select = container.querySelector<HTMLSelectElement>(`#${key}`)!;
  select.value = value;
  select.dispatchEvent(new Event('change'));
}

function button(page: HTMLElement, text: string): HTMLButtonElement {
  const match = Array.from(page.querySelectorAll('button'))
    .find(element => (element.getAttribute('aria-label') ?? element.textContent.trim()) === text);
  if (!match) throw new Error(`Missing button: ${text}`);
  return match;
}

function mockDialog(page: HTMLElement): HTMLDialogElement {
  const dialog = page.querySelector('dialog')!;
  // JSDOM does not implement the native dialog methods.
  dialog.showModal = () => { dialog.open = true; };
  dialog.close = () => { dialog.open = false; };
  return dialog;
}
