using Mapster;
using Microsoft.EntityFrameworkCore;
using NewRevolutionLeague.Common;
using NewRevolutionLeague.Features.Admin.Teams.Dtos;
using NewRevolutionLeague.Features.Schedule.Dtos;
using NewRevolutionLeague.Models;
using NewRevolutionLeague.Models.Enums;

namespace NewRevolutionLeague.Features.Schedule;

public interface IScheduleService
{
  Task<List<MatchdayDto>?> Get(Guid id_division);
}

public class ScheduleService : IScheduleService
{
  private readonly ApplicationDbContext _appDbContext;
  private readonly ILogger<ScheduleService> _logger;

  public ScheduleService(ApplicationDbContext appDbContext, ILogger<ScheduleService> logger)
  {
    _appDbContext = appDbContext;
    _logger = logger;
  }

  public async Task<List<MatchdayDto>?> Get(Guid id_division)
  {
    var schedule = await _appDbContext.divisions.AsNoTracking()
      .Where(division => division.id_division == id_division)
      .Select(division => new
      {
        Matchdays = division.matchdays!
          .OrderBy(day => day.number).ThenBy(day => day.id_matchday)
          .Select(day => new
          {
            day.id_matchday,
            day.number,
            day.start_date,
            day.finish_date,
            Matches = day.matches!
              .OrderBy(match => match.scheduled_at).ThenBy(match => match.id_match)
              .Select(match => new
              {
                match.id_match,
                match.scheduled_at,
                match.status,
                match.team_home,
                match.team_away,
                match.forfeit_winner,
                Games = match.match_games!
                  .Where(game => match.status == MatchStatus.PLAYED)
                  .Select(game => game.game_players!
                    .Select(player => new { player.side, player.goals }).ToList()).ToList()
              }).ToList()
          }).ToList()
      }).SingleOrDefaultAsync();

    return schedule?.Matchdays.Select(day => new MatchdayDto
    {
      id_matchday = day.id_matchday,
      number = day.number,
      start_date = day.start_date,
      finish_date = day.finish_date,
      matches = day.Matches.Select(match =>
      {
        (int HomeWins, int AwayWins)? score = null;
        if (match.status == MatchStatus.PLAYED)
        {
          score = SeriesScore.Calculate(match.Games.Select(game => game.Select(player => (player.side, player.goals))));
          if (score is null)
            _logger.LogWarning("Played match {MatchId} has no complete series result.", match.id_match);
        }

        if (match.status == MatchStatus.FORFEIT && match.forfeit_winner is null)
          _logger.LogWarning("Forfeit match {MatchId} has no valid winner.", match.id_match);

        return new MatchDto
        {
          id_match = match.id_match,
          scheduled_at = match.scheduled_at,
          status = match.status,
          team_home = (match.team_home ?? throw new InvalidOperationException("The match has no home team.")).Adapt<TeamDto>(),
          team_away = (match.team_away ?? throw new InvalidOperationException("The match has no away team.")).Adapt<TeamDto>(),
          home_game_wins = score?.HomeWins,
          away_game_wins = score?.AwayWins,
          forfeit_winner = match.status == MatchStatus.FORFEIT ? match.forfeit_winner : null
        };
      }).ToList()
    }).ToList();
  }
}
