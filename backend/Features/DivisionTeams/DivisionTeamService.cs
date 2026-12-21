using Mapster;
using Microsoft.EntityFrameworkCore;
using NewRevolutionLeague.Features.DivisionTeams.Commands;
using NewRevolutionLeague.Features.DivisionTeams.Dtos;
using NewRevolutionLeague.Models;
using NewRevolutionLeague.Models.Entities;

namespace NewRevolutionLeague.Features.DivisionTeams;

public interface IDivisionTeamService
{
  Task<List<DivisionTeamDto>> Get(Guid id_division);
  Task<DivisionTeamDto> Get(Guid id_division, Guid id_team);
  Task<bool> Create(Guid id_division, Guid id_team, CreateDivisionTeamCommand command);
  Task<bool> Update(Guid id_division, Guid id_team, UpdateDivisionTeamCommand command);
  Task<bool> Delete(Guid id_division, Guid id_team);
}

public class DivisionTeamService : IDivisionTeamService
{
  private readonly ApplicationDbContext _appDbContext;

  public DivisionTeamService(ApplicationDbContext appDbContext)
  {
    _appDbContext = appDbContext;
  }

  public async Task<List<DivisionTeamDto>> Get(Guid id_division)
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
      .FirstOrDefaultAsync(division => division.id_division == id_division);

    if (division is null) throw new KeyNotFoundException($"Entity with ID {id_division} not found.");

    List<DivisionTeamDto> divisionTeamDtos = division.division_teams.Adapt<List<DivisionTeamDto>>();

    return divisionTeamDtos;
  }

  public async Task<DivisionTeamDto> Get(Guid id_division, Guid id_team)
  {
    DivisionTeam? divisionTeam = await _appDbContext.division_teams.AsNoTracking()
      .Include(entry => entry.team)
      .Include(entry => entry.manager_member)
      .Include(entry => entry.coach_member)
      .Include(entry => entry.division_team_roster!.Where(rosterEntry => rosterEntry.left_on == null))
        .ThenInclude(rosterEntry => rosterEntry.member)
      .SingleOrDefaultAsync(entry => entry.id_division == id_division && entry.id_team == id_team);

    if (divisionTeam is null)
      throw new KeyNotFoundException($"Team with ID {id_team} not found in division {id_division}.");

    return divisionTeam.Adapt<DivisionTeamDto>();
  }

  public async Task<bool> Create(Guid id_division, Guid id_team, CreateDivisionTeamCommand command)
  {
    DivisionTeam divisionTeam = command.Adapt<DivisionTeam>();
    divisionTeam.id_division = id_division;
    divisionTeam.id_team = id_team;

    _appDbContext.division_teams.Add(divisionTeam);
    await _appDbContext.SaveChangesAsync();

    return true;
  }

  public async Task<bool> Update(Guid id_division, Guid id_team, UpdateDivisionTeamCommand command)
  {
    DivisionTeam? divisionTeam = await _appDbContext.division_teams.FindAsync(id_division, id_team);

    if (divisionTeam is null)
      throw new KeyNotFoundException($"Team with ID {id_team} not found in division {id_division}.");

    divisionTeam.manager = command.manager ?? divisionTeam.manager;
    divisionTeam.coach = command.coach ?? divisionTeam.coach;

    await _appDbContext.SaveChangesAsync();

    return true;
  }

  public async Task<bool> Delete(Guid id_division, Guid id_team)
  {
    DivisionTeam? divisionTeam = await _appDbContext.division_teams.FindAsync(id_division, id_team);

    if (divisionTeam is null)
      throw new KeyNotFoundException($"Team with ID {id_team} not found in division {id_division}.");

    _appDbContext.division_teams.Remove(divisionTeam);

    await _appDbContext.SaveChangesAsync();

    return true;
  }
}
