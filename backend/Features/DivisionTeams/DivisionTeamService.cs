using Mapster;
using Microsoft.EntityFrameworkCore;
using NewRevolutionLeague.Features.DivisionTeams.Dtos;
using NewRevolutionLeague.Models;
using NewRevolutionLeague.Models.Entities;

namespace NewRevolutionLeague.Features.DivisionTeams;

public interface IDivisionTeamService
{
  Task<List<DivisionTeamDto>?> Get(Guid id_season, Guid id_division);
}

public class DivisionTeamService : IDivisionTeamService
{
  private readonly ApplicationDbContext _appDbContext;

  public DivisionTeamService(ApplicationDbContext appDbContext)
  {
    _appDbContext = appDbContext;
  }

  public async Task<List<DivisionTeamDto>?> Get(Guid id_season, Guid id_division)
  {
    Division? division = await _appDbContext.divisions.AsNoTracking()
      .Include(division => division.division_teams)
        .ThenInclude(divisionTeam => divisionTeam.team)
      .Include(division => division.division_teams)
        .ThenInclude(divisionTeam => divisionTeam.manager_member)
      .Include(division => division.division_teams)
        .ThenInclude(divisionTeam => divisionTeam.coach_member)
      .Include(division => division.division_teams)
        .ThenInclude(divisionTeam => divisionTeam.division_team_roster!
          .Where(rosterEntry => rosterEntry.left_on == null))
          .ThenInclude(rosterEntry => rosterEntry.member)
      .FirstOrDefaultAsync(division => division.id_season == id_season && division.id_division == id_division);

    if (division is null) return null;

    return (division.division_teams ?? []).Adapt<List<DivisionTeamDto>>();
  }
}
