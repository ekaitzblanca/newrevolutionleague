using System.ComponentModel.DataAnnotations;
using Mapster;
using Microsoft.EntityFrameworkCore;
using NewRevolutionLeague.Features.Schedule.Commands;
using NewRevolutionLeague.Features.Schedule.Dtos;
using NewRevolutionLeague.Models;
using NewRevolutionLeague.Models.Entities;

namespace NewRevolutionLeague.Features.Schedule;

public interface IMatchdayService
{
  Task<List<MatchdayRecordDto>> Get(Guid id_division);
  Task<MatchdayRecordDto> Get(Guid id_division, Guid id_matchday);
  Task<Guid> Create(Guid id_division, CreateMatchdayCommand command);
  Task<Guid> Update(Guid id_division, Guid id_matchday, UpdateMatchdayCommand command);
  Task<bool> Delete(Guid id_division, Guid id_matchday);
}

public class MatchdayService : IMatchdayService
{
  private readonly ApplicationDbContext _appDbContext;

  public MatchdayService(ApplicationDbContext appDbContext)
  {
    _appDbContext = appDbContext;
  }

  public async Task<List<MatchdayRecordDto>> Get(Guid id_division)
  {
    List<Matchday> matchdays = await _appDbContext.matchdays.AsNoTracking()
      .Where(day => day.id_division == id_division)
      .OrderBy(day => day.number)
      .ThenBy(day => day.id_matchday)
      .ToListAsync();

    return matchdays.Adapt<List<MatchdayRecordDto>>();
  }

  public async Task<MatchdayRecordDto> Get(Guid id_division, Guid id_matchday)
  {
    Matchday? matchday = await _appDbContext.matchdays.AsNoTracking()
      .SingleOrDefaultAsync(day => day.id_division == id_division && day.id_matchday == id_matchday);

    if (matchday is null) throw new KeyNotFoundException($"Matchday with ID {id_matchday} not found in division {id_division}.");

    return matchday.Adapt<MatchdayRecordDto>();
  }

  public async Task<Guid> Create(Guid id_division, CreateMatchdayCommand command)
  {
    Matchday matchday = command.Adapt<Matchday>();
    matchday.id_division = id_division;

    _appDbContext.matchdays.Add(matchday);
    await _appDbContext.SaveChangesAsync();

    return matchday.id_matchday;
  }

  public async Task<Guid> Update(Guid id_division, Guid id_matchday, UpdateMatchdayCommand command)
  {
    Matchday? matchday = await _appDbContext.matchdays
      .SingleOrDefaultAsync(day => day.id_division == id_division && day.id_matchday == id_matchday);

    if (matchday is null) throw new KeyNotFoundException($"Matchday with ID {id_matchday} not found in division {id_division}.");

    matchday.number = command.number ?? matchday.number;
    matchday.start_date = command.start_date ?? matchday.start_date;
    matchday.finish_date = command.finish_date ?? matchday.finish_date;

    await _appDbContext.SaveChangesAsync();

    return matchday.id_matchday;
  }

  public async Task<bool> Delete(Guid id_division, Guid id_matchday)
  {
    Matchday? matchday = await _appDbContext.matchdays
      .SingleOrDefaultAsync(day => day.id_division == id_division && day.id_matchday == id_matchday);

    if (matchday is null) throw new KeyNotFoundException($"Matchday with ID {id_matchday} not found in division {id_division}.");

    _appDbContext.matchdays.Remove(matchday);
    await _appDbContext.SaveChangesAsync();

    return true;
  }
}
