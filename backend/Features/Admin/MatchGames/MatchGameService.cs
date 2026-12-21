using Mapster;
using Microsoft.EntityFrameworkCore;
using NewRevolutionLeague.Features.Admin.MatchGames.Commands;
using NewRevolutionLeague.Features.Admin.MatchGames.Dtos;
using NewRevolutionLeague.Models;
using NewRevolutionLeague.Models.Entities;

namespace NewRevolutionLeague.Features.Admin.MatchGames;

public interface IMatchGameService
{
  Task<List<MatchGameDto>> Get(Guid id_match);
  Task<MatchGameDto> Get(Guid id_match, Guid id_match_game);
  Task<Guid> Create(Guid id_match, CreateMatchGameCommand command);
  Task<Guid> Update(Guid id_match, Guid id_match_game, UpdateMatchGameCommand command);
  Task<bool> Delete(Guid id_match, Guid id_match_game);
}

public class MatchGameService : IMatchGameService
{
  private readonly ApplicationDbContext _appDbContext;

  public MatchGameService(ApplicationDbContext appDbContext)
  {
    _appDbContext = appDbContext;
  }

  public async Task<List<MatchGameDto>> Get(Guid id_match)
  {
    List<MatchGame> games = await _appDbContext.match_games.AsNoTracking()
      .Where(game => game.id_match == id_match)
      .OrderBy(game => game.game_number)
      .ThenBy(game => game.id_match_game)
      .ToListAsync();

    return games.Adapt<List<MatchGameDto>>();
  }

  public async Task<MatchGameDto> Get(Guid id_match, Guid id_match_game)
  {
    MatchGame? game = await _appDbContext.match_games.AsNoTracking()
      .SingleOrDefaultAsync(game => game.id_match == id_match && game.id_match_game == id_match_game);

    if (game is null) throw new KeyNotFoundException($"Game {id_match_game} not found in match {id_match}.");

    return game.Adapt<MatchGameDto>();
  }

  public async Task<Guid> Create(Guid id_match, CreateMatchGameCommand command)
  {
    MatchGame game = command.Adapt<MatchGame>();
    game.id_match = id_match;

    _appDbContext.match_games.Add(game);
    await _appDbContext.SaveChangesAsync();

    return game.id_match_game;
  }

  public async Task<Guid> Update(Guid id_match, Guid id_match_game, UpdateMatchGameCommand command)
  {
    MatchGame? game = await _appDbContext.match_games
      .SingleOrDefaultAsync(game => game.id_match == id_match && game.id_match_game == id_match_game);

    if (game is null) throw new KeyNotFoundException($"Game {id_match_game} not found in match {id_match}.");

    game.game_number = command.game_number ?? game.game_number;
    await _appDbContext.SaveChangesAsync();

    return game.id_match_game;
  }

  public async Task<bool> Delete(Guid id_match, Guid id_match_game)
  {
    MatchGame? game = await _appDbContext.match_games
      .SingleOrDefaultAsync(game => game.id_match == id_match && game.id_match_game == id_match_game);

    if (game is null) throw new KeyNotFoundException($"Game {id_match_game} not found in match {id_match}.");

    _appDbContext.match_games.Remove(game);
    await _appDbContext.SaveChangesAsync();

    return true;
  }
}
