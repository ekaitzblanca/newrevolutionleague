using Mapster;
using Microsoft.EntityFrameworkCore;
using NewRevolutionLeague.Features.Schedule.Dtos;
using NewRevolutionLeague.Features.Teams.Dtos;
using NewRevolutionLeague.Models;

namespace NewRevolutionLeague.Features.Schedule;

public interface IScheduleService
{
  Task<List<MatchdayDto>?> Get(Guid id_season, Guid id_division);
}

public class ScheduleService : IScheduleService
{
  private readonly ApplicationDbContext _appDbContext;

  public ScheduleService(ApplicationDbContext appDbContext)
  {
    _appDbContext = appDbContext;
  }

  public async Task<List<MatchdayDto>?> Get(Guid id_season, Guid id_division)
  {
    var schedule = await _appDbContext.divisions.AsNoTracking()
      .Where(division => division.id_season == id_season && division.id_division == id_division)
      .Select(division => new
      {
        Matchdays = division.matchdays!
          .OrderBy(day => day.number).ThenBy(day => day.id_matchday)
          .Select(day => new
          {
            day.id_matchday,
            day.number,
            Matches = day.matches!
              .OrderBy(match => match.scheduled_at).ThenBy(match => match.id_match)
              .Select(match => new
              {
                match.id_match,
                match.scheduled_at,
                match.status,
                match.team_home,
                match.team_away,
                match.forfeit_winner
              }).ToList()
          }).ToList()
      }).SingleOrDefaultAsync();

    return schedule?.Matchdays.Select(day => new MatchdayDto
    {
      id_matchday = day.id_matchday,
      number = day.number,
      matches = day.Matches.Select(match => new ScheduleMatchDto
      {
        id_match = match.id_match,
        scheduled_at = match.scheduled_at,
        status = match.status,
        team_home = (match.team_home ?? throw new InvalidOperationException("The match has no home team.")).Adapt<TeamDto>(),
        team_away = (match.team_away ?? throw new InvalidOperationException("The match has no away team.")).Adapt<TeamDto>(),
        forfeit_winner = match.forfeit_winner
      }).ToList()
    }).ToList();
  }
}
