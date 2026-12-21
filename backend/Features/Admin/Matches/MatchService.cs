using Mapster;
using Microsoft.EntityFrameworkCore;
using NewRevolutionLeague.Features.Admin.Matches.Commands;
using NewRevolutionLeague.Features.Admin.Matches.Dtos;
using NewRevolutionLeague.Models;
using NewRevolutionLeague.Models.Entities;
using NewRevolutionLeague.Models.Enums;

namespace NewRevolutionLeague.Features.Admin.Matches;

public interface IMatchService
{
  Task<List<MatchDto>> Get(Guid id_matchday);
  Task<MatchDto> Get(Guid id_matchday, Guid id_match);
  Task<Guid> Create(Guid id_matchday, CreateMatchCommand command);
  Task<Guid> Update(Guid id_matchday, Guid id_match, UpdateMatchCommand command);
  Task<bool> Delete(Guid id_matchday, Guid id_match);
}

public class MatchService : IMatchService
{
  private readonly ApplicationDbContext _appDbContext;

  public MatchService(ApplicationDbContext appDbContext)
  {
    _appDbContext = appDbContext;
  }

  public async Task<List<MatchDto>> Get(Guid id_matchday)
  {
    List<Match> matches = await _appDbContext.matches.AsNoTracking()
      .Include(match => match.team_home)
      .Include(match => match.team_away)
      .Where(match => match.id_matchday == id_matchday)
      .OrderBy(match => match.scheduled_at)
      .ThenBy(match => match.id_match)
      .ToListAsync();

    return matches.Adapt<List<MatchDto>>();
  }

  public async Task<MatchDto> Get(Guid id_matchday, Guid id_match)
  {
    Match? match = await _appDbContext.matches.AsNoTracking()
      .Include(match => match.team_home)
      .Include(match => match.team_away)
      .Where(match => match.id_matchday == id_matchday && match.id_match == id_match)
      .FirstOrDefaultAsync();

    if (match is null) throw new KeyNotFoundException($"Match {id_match} not found in matchday {id_matchday}.");

    return match.Adapt<MatchDto>();
  }

  public async Task<Guid> Create(Guid id_matchday, CreateMatchCommand command)
  {
    Match match = command.Adapt<Match>();
    match.id_matchday = id_matchday;

    _appDbContext.matches.Add(match);
    await _appDbContext.SaveChangesAsync();

    return match.id_match;
  }

  public async Task<Guid> Update(Guid id_matchday, Guid id_match, UpdateMatchCommand command)
  {
    Match? match = await _appDbContext.matches
      .Where(match => match.id_matchday == id_matchday && match.id_match == id_match)
      .FirstOrDefaultAsync();

    if (match is null) throw new KeyNotFoundException($"Match {id_match} not found in matchday {id_matchday}.");

    match.id_team_home = command.id_team_home ?? match.id_team_home;
    match.id_team_away = command.id_team_away ?? match.id_team_away;
    match.status = command.status ?? match.status;
    match.forfeit_winner = command.forfeit_winner ?? match.forfeit_winner;
    match.scheduled_at = command.scheduled_at ?? match.scheduled_at;

    await _appDbContext.SaveChangesAsync();

    return match.id_match;
  }

  public async Task<bool> Delete(Guid id_matchday, Guid id_match)
  {
    Match? match = await _appDbContext.matches
      .SingleOrDefaultAsync(match => match.id_matchday == id_matchday && match.id_match == id_match);

    if (match is null) throw new KeyNotFoundException($"Match {id_match} not found in matchday {id_matchday}.");

    _appDbContext.matches.Remove(match);
    await _appDbContext.SaveChangesAsync();

    return true;
  }
}
