using Mapster;
using Microsoft.EntityFrameworkCore;
using NewRevolutionLeague.Common;
using NewRevolutionLeague.Features.Admin.Teams.Dtos;
using NewRevolutionLeague.Features.Standings.Dtos;
using NewRevolutionLeague.Models;
using NewRevolutionLeague.Models.Enums;

namespace NewRevolutionLeague.Features.Standings;

public interface IStandingsService
{
  Task<List<StandingDto>?> Get(Guid id_season, Guid id_division);
}

public class StandingsService : IStandingsService
{
  private readonly ApplicationDbContext _appDbContext;
  private readonly ILogger<StandingsService> _logger;

  public StandingsService(ApplicationDbContext appDbContext, ILogger<StandingsService> logger)
  {
    _appDbContext = appDbContext;
    _logger = logger;
  }

  public async Task<List<StandingDto>?> Get(Guid id_season, Guid id_division)
  {
    var division = await _appDbContext.divisions
      .AsNoTracking()
      .Where(division => division.id_season == id_season && division.id_division == id_division)
      .Select(division => new { Teams = division.division_teams!.Select(entry => entry.team).ToList() })
      .SingleOrDefaultAsync();

    if (division is null) return null;

    var teams = division.Teams.Select(team => new StandingDto(
      (team ?? throw new InvalidOperationException("A division team has no team.")).Adapt<TeamDto>()))
      .ToDictionary(row => row.team.id_team);

    if (teams.Count == 0) return [];

    var matches = await _appDbContext.matches.AsNoTracking()
      .Where(match => match.matchday != null && match.matchday.id_division == id_division
        && (match.status == MatchStatus.PLAYED || match.status == MatchStatus.FORFEIT))
      .Select(match => new
      {
        match.id_match,
        match.id_team_home,
        match.id_team_away,
        match.status,
        match.forfeit_winner,
        Games = match.match_games!.Select(game => game.game_players!
          .Select(player => new { player.side, player.goals }).ToList()).ToList()
      }).ToListAsync();

    foreach (var match in matches)
    {
      if (match.id_team_home == match.id_team_away
        || !teams.TryGetValue(match.id_team_home, out var home)
        || !teams.TryGetValue(match.id_team_away, out var away))
      {
        _logger.LogWarning("Match {MatchId} has invalid teams for division {DivisionId}.", match.id_match, id_division);
        continue;
      }

      if (match.status == MatchStatus.FORFEIT)
      {
        switch (match.forfeit_winner)
        {
          case GameSide.HOME:
            home.series_won++;
            away.series_lost++;
            break;
          case GameSide.AWAY:
            away.series_won++;
            home.series_lost++;
            break;
          default:
            _logger.LogWarning("Forfeit match {MatchId} has no valid winner.", match.id_match);
            break;
        }

        continue;
      }

      if (SeriesScore.Calculate(match.Games.Select(game => game.Select(player => (player.side, player.goals))))
        is not { } score)
      {
        _logger.LogWarning("Played match {MatchId} has no complete series result.", match.id_match);
        continue;
      }

      var (homeWins, awayWins) = score;
      home.games_won += homeWins;
      home.games_lost += awayWins;
      away.games_won += awayWins;
      away.games_lost += homeWins;
      if (homeWins > awayWins)
      {
        home.series_won++;
        away.series_lost++;
      }
      else
      {
        away.series_won++;
        home.series_lost++;
      }
    }

    List<StandingDto> standings = teams.Values
      .OrderByDescending(row => row.series_won)
      .ThenByDescending(row => row.game_difference)
      .ThenBy(row => row.team.id_team)
      .ToList();

    for (int index = 0; index < standings.Count; index++)
    {
      StandingDto current = standings[index];
      StandingDto? previous = index == 0 ? null : standings[index - 1];
      current.position = previous is not null && current.series_won == previous.series_won
        && current.game_difference == previous.game_difference ? previous.position : index + 1;
    }

    return standings;
  }
}
