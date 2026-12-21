import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of, startWith, switchMap } from 'rxjs';
import { AdminSection, gamePlayerSection, matchdaySection, matchGameSection, matchSection, MEMBERS_SECTION } from '../../interfaces/admin-section.interface';
import { AdminApiService, isAdminId } from '../../services/admin-api.service';
import { AdminListComponent } from '../admin-list/admin-list.component';

type PlayersState =
  | { status: 'loading' | 'invalid' | 'error' }
  | { status: 'loaded'; section: AdminSection };

const loading: PlayersState = { status: 'loading' };

@Component({
  selector: 'app-game-players',
  imports: [RouterLink, AdminListComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './game-players.component.html',
})
export class GamePlayersComponent {
  readonly seasonId = input.required<string>();
  readonly divisionId = input.required<string>();
  readonly matchdayId = input.required<string>();
  readonly matchId = input.required<string>();
  readonly gameId = input.required<string>();
  private readonly api = inject(AdminApiService);
  private readonly ids = computed(() =>
    [this.seasonId(), this.divisionId(), this.matchdayId(), this.matchId(), this.gameId()] as const,
  );

  protected readonly state = toSignal(toObservable(this.ids).pipe(
    switchMap(([seasonId, divisionId, matchdayId, matchId, gameId]) => {
      if (![seasonId, divisionId, matchdayId, matchId, gameId].every(isAdminId)) return of<PlayersState>({ status: 'invalid' });

      const matches = matchSection(matchdaySection(seasonId, divisionId).path, matchdayId);
      const games = matchGameSection(matches.path, matchId);
      return forkJoin({
        game: this.api.get(games, gameId),
        members: this.api.list(MEMBERS_SECTION),
      }).pipe(
        map(({ game, members }): PlayersState => {
          const number = game.values['game_number'];
          if (typeof number !== 'number' || game.id.toLowerCase() !== gameId.toLowerCase()) {
            return { status: 'error' };
          }
          return {
            status: 'loaded',
            section: gamePlayerSection(games.path, gameId, number,
              members.map(member => ({ id: member.id, label: `${member.values['nickname']} (${member.values['discord']})` }))),
          };
        }),
        catchError(() => of<PlayersState>({ status: 'error' })),
        startWith(loading),
      );
    }),
  ), { initialValue: loading });
}
