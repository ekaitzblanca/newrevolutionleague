using Mapster;
using Microsoft.EntityFrameworkCore;
using NewRevolutionLeague.Features.Divisions.Commands;
using NewRevolutionLeague.Features.Divisions.Dtos;
using NewRevolutionLeague.Models;
using NewRevolutionLeague.Models.Entities;

namespace NewRevolutionLeague.Features.Divisions;

public interface IDivisionService
{
  Task<List<DivisionDto>> Get(Guid id_season);
  Task<DivisionDetailDto> GetById(Guid id_season, Guid id_division);
  Task<Guid> Create(Guid id_season, CreateDivisionCommand command);
  Task<Guid> Update(Guid id_season, Guid id_division, UpdateDivisionCommand command);
  Task<bool> Delete(Guid id_season, Guid id_division);
}

public class DivisionService : IDivisionService
{
  private static readonly object DivisionMappingLock = new();
  private static bool _divisionMappingRegistered;

  private readonly ApplicationDbContext _appDbContext;

  public DivisionService(ApplicationDbContext appDbContext)
  {
    _appDbContext = appDbContext;
  }

  public async Task<List<DivisionDto>> Get(Guid id_season)
  {
    List<Division> divisions = await _appDbContext.divisions.AsNoTracking()
      .Where(division => division.id_season == id_season)
      .ToListAsync();

    List<DivisionDto> divisions_dto = divisions.Adapt<List<DivisionDto>>();

    return divisions_dto;
  }

  public async Task<DivisionDetailDto> GetById(Guid id_season, Guid id_division)
  {
    Division? division = await _appDbContext.divisions.AsNoTracking()
      .Include(division => division.season)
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

    if (division is null) throw new KeyNotFoundException($"Entity with ID {id_division} not found.");

    
    TypeAdapterConfig<DivisionTeam, DivisionTeamDto>.NewConfig()
      .Map(dest => dest.manager, src => src.manager_member)
      .Map(dest => dest.coach, src => src.coach_member);

    return division.Adapt<DivisionDetailDto>();
  }

  public async Task<Guid> Create(Guid id_season, CreateDivisionCommand command)
  {
    Division division = command.Adapt<Division>();
    division.id_season = id_season;

    _appDbContext.divisions.Add(division);
    await _appDbContext.SaveChangesAsync();

    return division.id_division;
  }

  public async Task<Guid> Update(Guid id_season, Guid id_division, UpdateDivisionCommand command)
  {
    Division? division = await _appDbContext.divisions
      .FirstOrDefaultAsync(division => division.id_season == id_season && division.id_division == id_division);

    if (division is null) throw new KeyNotFoundException($"Entity with ID {id_division} not found.");

    division.number = command.number ?? division.number;
    await _appDbContext.SaveChangesAsync();

    return division.id_division;
  }

  public async Task<bool> Delete(Guid id_season, Guid id_division)
  {
    Division? division = await _appDbContext.divisions
      .FirstOrDefaultAsync(division => division.id_season == id_season && division.id_division == id_division);

    if (division is null) throw new KeyNotFoundException($"Entity with ID {id_division} not found.");

    _appDbContext.divisions.Remove(division);
    await _appDbContext.SaveChangesAsync();

    return true;
  }
}
