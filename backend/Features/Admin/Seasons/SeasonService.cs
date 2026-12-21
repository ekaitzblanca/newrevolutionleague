using Mapster;
using Microsoft.EntityFrameworkCore;
using NewRevolutionLeague.Features.Admin.Seasons.Commands;
using NewRevolutionLeague.Features.Admin.Seasons.Dtos;
using NewRevolutionLeague.Models;
using NewRevolutionLeague.Models.Entities;

namespace NewRevolutionLeague.Features.Admin.Seasons
{
  public interface ISeasonService
  {
    Task<List<SeasonDto>> Get();
    Task<SeasonDto> Get(Guid id_season);
    Task<Guid> Create(CreateSeasonCommand command);
    Task<Guid> Update(Guid id_season, UpdateSeasonCommand command);
    Task<bool> Delete(Guid id_season);
  }

  public class SeasonService : ISeasonService
  {
    private readonly ApplicationDbContext _appDbContext;

    public SeasonService(ApplicationDbContext appDbContext)
    {
      _appDbContext = appDbContext;
    }

    public async Task<List<SeasonDto>> Get()
    {
      List<Season> seasons = await _appDbContext.seasons.AsNoTracking()
        .Include(season => season.divisions.OrderBy(division => division.number))
        .OrderBy(season => season.number)
        .ToListAsync();

      List<SeasonDto> seasons_dto = seasons.Adapt<List<SeasonDto>>();

      return seasons_dto;
    }

    public async Task<SeasonDto> Get(Guid id_season)
    {
      Season? season = await _appDbContext.seasons.AsNoTracking()
        .Include(season => season.divisions.OrderBy(division => division.number))
        .SingleOrDefaultAsync(season => season.id_season == id_season);

      if (season is null) throw new KeyNotFoundException($"Season with ID {id_season} not found.");

      SeasonDto season_dto = season.Adapt<SeasonDto>();

      return season_dto;
    }

    public async Task<Guid> Create(CreateSeasonCommand command)
    {
      Season season = command.Adapt<Season>();

      _appDbContext.seasons.Add(season);
      await _appDbContext.SaveChangesAsync();

      return season.id_season;
    }

    public async Task<Guid> Update(Guid id_season, UpdateSeasonCommand command)
    {
      Season? season = await _appDbContext.seasons.FindAsync(id_season);

      if (season is null) throw new KeyNotFoundException($"Season with ID {id_season} not found.");

      season.number = command.number ?? season.number;
      await _appDbContext.SaveChangesAsync();

      return season.id_season;
    }

    public async Task<bool> Delete(Guid id_season)
    {
      Season? season = await _appDbContext.seasons.AsNoTracking()
        .SingleOrDefaultAsync(season => season.id_season == id_season);

      if (season is null) throw new KeyNotFoundException($"Season with ID {id_season} not found.");

      _appDbContext.seasons.Remove(season);
      await _appDbContext.SaveChangesAsync();

      return true;
    }
  }
}
