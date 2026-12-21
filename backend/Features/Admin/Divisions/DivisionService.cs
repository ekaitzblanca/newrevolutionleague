using Mapster;
using Microsoft.EntityFrameworkCore;
using NewRevolutionLeague.Features.Admin.Divisions.Commands;
using NewRevolutionLeague.Features.Admin.Divisions.Dtos;
using NewRevolutionLeague.Models;
using NewRevolutionLeague.Models.Entities;

namespace NewRevolutionLeague.Features.Admin.Divisions
{
  public interface IDivisionService
  {
    Task<List<DivisionDto>> Get(Guid id_season);
    Task<DivisionDto> Get(Guid id_season, Guid id_division);
    Task<Guid> Create(Guid id_season, CreateDivisionCommand command);
    Task<Guid> Update(Guid id_season, Guid id_division, UpdateDivisionCommand command);
    Task<bool> Delete(Guid id_season, Guid id_division);
  }

  public class DivisionService : IDivisionService
  {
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

      return divisions.Adapt<List<DivisionDto>>();
    }

    public async Task<DivisionDto> Get(Guid id_season, Guid id_division)
    {
      Division? division = await _appDbContext.divisions.AsNoTracking()
        .SingleOrDefaultAsync(division => division.id_season == id_season && division.id_division == id_division);

      if (division is null) throw new KeyNotFoundException($"Division with ID {id_division} not found in season {id_season}.");

      DivisionDto division_dto = division.Adapt<DivisionDto>();

      return division_dto;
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
        .SingleOrDefaultAsync(division => division.id_season == id_season && division.id_division == id_division);

      if (division is null) throw new KeyNotFoundException($"Division with ID {id_division} not found in season {id_season}.");

      division.number = command.number ?? division.number;
      await _appDbContext.SaveChangesAsync();

      return division.id_division;
    }

    public async Task<bool> Delete(Guid id_season, Guid id_division)
    {
      Division? division = await _appDbContext.divisions
        .SingleOrDefaultAsync(division => division.id_season == id_season && division.id_division == id_division);

      if (division is null) throw new KeyNotFoundException($"Division with ID {id_division} not found in season {id_season}.");

      _appDbContext.divisions.Remove(division);
      await _appDbContext.SaveChangesAsync();

      return true;
    }
  }
}
