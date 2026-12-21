using Mapster;
using NewRevolutionLeague.Features.DivisionTeams.Commands;
using NewRevolutionLeague.Models;
using NewRevolutionLeague.Models.Entities;

namespace NewRevolutionLeague.Features.DivisionTeams;

public interface IDivisionTeamRosterService
{
  Task<bool> Create(Guid id_division, Guid id_team, Guid id_member, CreateDivisionTeamRosterCommand command);
  Task<bool> Update(Guid id_division, Guid id_team, Guid id_member, UpdateDivisionTeamRosterCommand command);
  Task<bool> Delete(Guid id_division, Guid id_team, Guid id_member);
}

public class DivisionTeamRosterService : IDivisionTeamRosterService
{
  private readonly ApplicationDbContext _appDbContext;

  public DivisionTeamRosterService(ApplicationDbContext appDbContext)
  {
    _appDbContext = appDbContext;
  }

  public async Task<bool> Create(Guid id_division, Guid id_team, Guid id_member, CreateDivisionTeamRosterCommand command)
  {
    DivisionTeamRoster entry = command.Adapt<DivisionTeamRoster>();
    entry.id_division = id_division;
    entry.id_team = id_team;
    entry.id_member = id_member;

    _appDbContext.division_team_roster.Add(entry);
    await _appDbContext.SaveChangesAsync();

    return true;
  }

  public async Task<bool> Update(Guid id_division, Guid id_team, Guid id_member, UpdateDivisionTeamRosterCommand command)
  {
    DivisionTeamRoster? entry = await _appDbContext.division_team_roster.FindAsync(id_division, id_team, id_member);

    if (entry is null)
      throw new KeyNotFoundException($"Member with ID {id_member} not found in team {id_team} in division {id_division}.");

    entry.is_captain = command.is_captain ?? entry.is_captain;
    entry.is_substitute = command.is_substitute ?? entry.is_substitute;

    await _appDbContext.SaveChangesAsync();

    return true;
  }

  public async Task<bool> Delete(Guid id_division, Guid id_team, Guid id_member)
  {
    DivisionTeamRoster? entry = await _appDbContext.division_team_roster.FindAsync(id_division, id_team, id_member);

    if (entry is null)
      throw new KeyNotFoundException($"Member with ID {id_member} not found in team {id_team} in division {id_division}.");

    _appDbContext.division_team_roster.Remove(entry);
    await _appDbContext.SaveChangesAsync();

    return true;
  }
}
