using Mapster;
using Microsoft.EntityFrameworkCore;
using NewRevolutionLeague.Features.Admin.DivisionTeams.Commands;
using NewRevolutionLeague.Features.Admin.DivisionTeams.Dtos;
using NewRevolutionLeague.Models;
using NewRevolutionLeague.Models.Entities;

namespace NewRevolutionLeague.Features.Admin.DivisionTeams
{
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
      List<DivisionTeam> division_teams = await _appDbContext.division_teams.AsNoTracking()
        .Include(division_team => division_team.team)
        .Include(division_team => division_team.manager_member)
        .Include(division_team => division_team.coach_member)
        .Where(division_team => division_team.id_division == id_division)
        .ToListAsync();

      List<DivisionTeamDto> divisionTeamDtos = division_teams.Adapt<List<DivisionTeamDto>>();

      return divisionTeamDtos;
    }

    public async Task<DivisionTeamDto> Get(Guid id_division, Guid id_team)
    {
      DivisionTeam? divisionTeam = await _appDbContext.division_teams.AsNoTracking()
        .Where(entry => entry.id_division == id_division && entry.id_team == id_team)
        .Include(entry => entry.team)
        .Include(entry => entry.manager_member)
        .Include(entry => entry.coach_member)
        .FirstOrDefaultAsync();

      if (divisionTeam is null)
        throw new KeyNotFoundException($"Team with ID {id_team} not found in division {id_division}.");

      DivisionTeamDto divisionTeamDto = divisionTeam.Adapt<DivisionTeamDto>();

      return divisionTeamDto;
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
      DivisionTeam? divisionTeam = await _appDbContext.division_teams.Where(entry => entry.id_division == id_division && entry.id_team == id_team).FirstOrDefaultAsync();

      if (divisionTeam is null)
        throw new KeyNotFoundException($"Team with ID {id_team} not found in division {id_division}.");

      divisionTeam.manager = command.manager ?? divisionTeam.manager;
      divisionTeam.coach = command.coach ?? divisionTeam.coach;

      await _appDbContext.SaveChangesAsync();

      return true;
    }

    public async Task<bool> Delete(Guid id_division, Guid id_team)
    {
      DivisionTeam? divisionTeam = await _appDbContext.division_teams.Where(entry => entry.id_division == id_division && entry.id_team == id_team).FirstOrDefaultAsync();

      if (divisionTeam is null)
        throw new KeyNotFoundException($"Team with ID {id_team} not found in division {id_division}.");

      _appDbContext.division_teams.Remove(divisionTeam);

      await _appDbContext.SaveChangesAsync();

      return true;
    }
  }
}
