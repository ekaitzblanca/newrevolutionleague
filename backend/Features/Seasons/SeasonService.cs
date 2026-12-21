using System.Data;
using Mapster;
using Microsoft.EntityFrameworkCore;
using NewRevolutionLeague.Features.Admin.Seasons.Commands;
using NewRevolutionLeague.Features.Seasons.Dtos;
using NewRevolutionLeague.Models;
using NewRevolutionLeague.Models.Entities;

namespace NewRevolutionLeague.Features.Seasons;

public interface ISeasonService
{
  Task<List<SeasonDto>> Get();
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
}
