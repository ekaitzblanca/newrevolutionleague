using Mapster;
using Microsoft.EntityFrameworkCore;
using NewRevolutionLeague.Features.Teams.Commands;
using NewRevolutionLeague.Features.Teams.Dtos;
using NewRevolutionLeague.Models;
using NewRevolutionLeague.Models.Entities;

namespace NewRevolutionLeague.Features.Teams;

public interface ITeamService
{
  Task<List<TeamDto>> Get();
  Task<TeamDto> Get(Guid id_team);
  Task<Guid> Create(CreateTeamCommand command);
  Task<Guid> Update(Guid id_team, UpdateTeamCommand command);
  Task<bool> Delete(Guid id_team);
}

public class TeamService : ITeamService
{
  private readonly ApplicationDbContext _appDbContext;

  public TeamService(ApplicationDbContext appDbContext)
  {
    _appDbContext = appDbContext;
  }

  public async Task<List<TeamDto>> Get()
  {
    List<Team> teams = await _appDbContext.teams.AsNoTracking().ToListAsync();

    List<TeamDto> team_dto = teams.Adapt<List<TeamDto>>();

    return team_dto;
  }

  public async Task<TeamDto> Get(Guid id_team)
  {
    Team? team = await _appDbContext.teams.AsNoTracking()
      .FirstOrDefaultAsync(team => team.id_team == id_team);

    if (team is null) throw new KeyNotFoundException($"Entity with ID {id_team} not found.");

    TeamDto team_dto = team.Adapt<TeamDto>();

    return team_dto;
  }

  public async Task<Guid> Create(CreateTeamCommand command)
  {
    Team team = command.Adapt<Team>();

    _appDbContext.teams.Add(team);
    await _appDbContext.SaveChangesAsync();

    return team.id_team;
  }

  public async Task<Guid> Update(Guid id_team, UpdateTeamCommand command)
  {
    Team? team = await _appDbContext.teams.FindAsync(id_team);

    if (team is null) throw new KeyNotFoundException($"Entity with ID {id_team} not found.");

    team.name = command.name ?? team.name;
    team.tag = command.tag ?? team.tag;
    team.logo = command.logo ?? team.logo;

    await _appDbContext.SaveChangesAsync();

    return team.id_team;
  }

  public async Task<bool> Delete(Guid id_team)
  {
    Team? team = await _appDbContext.teams.FindAsync(id_team);

    if (team is null) throw new KeyNotFoundException($"Entity with ID {id_team} not found.");

    _appDbContext.teams.Remove(team);
    await _appDbContext.SaveChangesAsync();

    return true;
  }
}
