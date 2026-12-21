using Mapster;
using Microsoft.EntityFrameworkCore;
using NewRevolutionLeague.Features.Admin.DivisionTeamRosters.Commands;
using NewRevolutionLeague.Features.Admin.DivisionTeamRosters.Dtos;
using NewRevolutionLeague.Models;
using NewRevolutionLeague.Models.Entities;

namespace NewRevolutionLeague.Features.Admin.DivisionTeamRosters
{
  public interface IDivisionTeamRosterService
  {
    Task<List<DivisionTeamRosterDto>> Get(Guid id_division, Guid id_team);
    Task<DivisionTeamRosterDto> Get(Guid id_division, Guid id_team, Guid id_member);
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

    public async Task<List<DivisionTeamRosterDto>> Get(Guid id_division, Guid id_team)
    {
      List<DivisionTeamRoster> divisionTeamRosters = await _appDbContext.division_team_roster.AsNoTracking()
        .Where(entry => entry.id_division == id_division && entry.id_team == id_team)
        .Include(entry => entry.member)
        .ToListAsync();

      List<DivisionTeamRosterDto> divisionTeamRosterDtos = divisionTeamRosters.Adapt<List<DivisionTeamRosterDto>>();

      return divisionTeamRosterDtos;
    }

    public async Task<DivisionTeamRosterDto> Get(Guid id_division, Guid id_team, Guid id_member)
    {
      DivisionTeamRoster? divisionTeamRoster = await _appDbContext.division_team_roster.AsNoTracking()
              .Where(entry => entry.id_division == id_division && entry.id_team == id_team && entry.id_member == id_member)
              .Include(entry => entry.member)
              .FirstOrDefaultAsync();

      if (divisionTeamRoster is null)
        throw new KeyNotFoundException($"Member with ID {id_member} not found in team {id_team} in division {id_division}.");

      DivisionTeamRosterDto divisionTeamRosterDto = divisionTeamRoster.Adapt<DivisionTeamRosterDto>();

      return divisionTeamRosterDto;
    }

    public async Task<bool> Create(Guid id_division, Guid id_team, Guid id_member, CreateDivisionTeamRosterCommand command)
    {
      DivisionTeamRoster division_team_roster = command.Adapt<DivisionTeamRoster>();
      division_team_roster.id_division = id_division;
      division_team_roster.id_team = id_team;
      division_team_roster.id_member = id_member;

      _appDbContext.division_team_roster.Add(division_team_roster);
      await _appDbContext.SaveChangesAsync();

      return true;
    }

    public async Task<bool> Update(Guid id_division, Guid id_team, Guid id_member, UpdateDivisionTeamRosterCommand command)
    {
      DivisionTeamRoster? division_team_rooster = await _appDbContext.division_team_roster.Where(e => e.id_division == id_division && e.id_team == id_team && e.id_member == id_member).FirstOrDefaultAsync();

      if (division_team_rooster is null)
        throw new KeyNotFoundException($"Member with ID {id_member} not found in team {id_team} in division {id_division}.");

      division_team_rooster.is_captain = command.is_captain ?? division_team_rooster.is_captain;
      division_team_rooster.is_substitute = command.is_substitute ?? division_team_rooster.is_substitute;

      await _appDbContext.SaveChangesAsync();

      return true;
    }

    public async Task<bool> Delete(Guid id_division, Guid id_team, Guid id_member)
    {
      DivisionTeamRoster? division_team_roster = await _appDbContext.division_team_roster.Where(e => e.id_division == id_division && e.id_team == id_team && e.id_member == id_member).FirstOrDefaultAsync();

      if (division_team_roster is null)
        throw new KeyNotFoundException($"Member with ID {id_member} not found in team {id_team} in division {id_division}.");

      _appDbContext.division_team_roster.Remove(division_team_roster);
      await _appDbContext.SaveChangesAsync();

      return true;
    }
  }
}
