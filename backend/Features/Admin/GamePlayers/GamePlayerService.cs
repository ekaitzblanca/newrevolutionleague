using Mapster;
using Microsoft.EntityFrameworkCore;
using NewRevolutionLeague.Features.Admin.GamePlayers.Commands;
using NewRevolutionLeague.Features.Admin.GamePlayers.Dtos;
using NewRevolutionLeague.Models;
using NewRevolutionLeague.Models.Entities;

namespace NewRevolutionLeague.Features.Admin.GamePlayers;

public interface IGamePlayerService
{
  Task<List<GamePlayerDto>> Get(Guid id_match_game);
  Task<GamePlayerDto> Get(Guid id_match_game, Guid id_member);
  Task<bool> Create(Guid id_match_game, Guid id_member, CreateGamePlayerCommand command);
  Task<bool> Update(Guid id_match_game, Guid id_member, UpdateGamePlayerCommand command);
  Task<bool> Delete(Guid id_match_game, Guid id_member);
}

public class GamePlayerService : IGamePlayerService
{
  private readonly ApplicationDbContext _appDbContext;

  public GamePlayerService(ApplicationDbContext appDbContext)
  {
    _appDbContext = appDbContext;
  }

  public async Task<List<GamePlayerDto>> Get(Guid id_match_game)
  {
    List<GamePlayer> players = await _appDbContext.game_players.AsNoTracking()
      .Include(player => player.member)
      .Where(player => player.id_match_game == id_match_game)
      .ToListAsync();

    return players.Adapt<List<GamePlayerDto>>();
  }

  public async Task<GamePlayerDto> Get(Guid id_match_game, Guid id_member)
  {
    GamePlayer? player = await _appDbContext.game_players.AsNoTracking()
      .Include(player => player.member)
      .Where(player => player.id_match_game == id_match_game && player.id_member == id_member)
      .FirstOrDefaultAsync();

    if (player is null) throw new KeyNotFoundException($"Member {id_member} not found in game {id_match_game}.");

    return player.Adapt<GamePlayerDto>();
  }

  public async Task<bool> Create(Guid id_match_game, Guid id_member, CreateGamePlayerCommand command)
  {
    GamePlayer player = command.Adapt<GamePlayer>();
    player.id_match_game = id_match_game;
    player.id_member = id_member;

    _appDbContext.game_players.Add(player);
    await _appDbContext.SaveChangesAsync();

    return true;
  }

  public async Task<bool> Update(Guid id_match_game, Guid id_member, UpdateGamePlayerCommand command)
  {
    GamePlayer? player = await _appDbContext.game_players.Where(player => player.id_match_game == id_match_game && player.id_member == id_member).FirstOrDefaultAsync();

    if (player is null) throw new KeyNotFoundException($"Member {id_member} not found in game {id_match_game}.");

    player.side = command.side ?? player.side;
    player.score = command.score ?? player.score;
    player.goals = command.goals ?? player.goals;
    player.assists = command.assists ?? player.assists;
    player.saves = command.saves ?? player.saves;
    player.shots = command.shots ?? player.shots;
    player.demolitions = command.demolitions ?? player.demolitions;
    await _appDbContext.SaveChangesAsync();

    return true;
  }

  public async Task<bool> Delete(Guid id_match_game, Guid id_member)
  {
    GamePlayer? player = await _appDbContext.game_players.FindAsync(id_match_game, id_member);

    if (player is null) throw new KeyNotFoundException($"Member {id_member} not found in game {id_match_game}.");

    _appDbContext.game_players.Remove(player);
    await _appDbContext.SaveChangesAsync();

    return true;
  }
}
