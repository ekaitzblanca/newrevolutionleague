using Microsoft.AspNetCore.Mvc;
using NewRevolutionLeague.Features.Schedule;
using NewRevolutionLeague.Features.Schedule.Dtos;

namespace NewRevolutionLeague.Controllers;

[ApiController]
[Route("Divisions/{id_season}/{id_division}/matchdays")]
public class ScheduleController : ControllerBase
{
  private readonly IScheduleService _scheduleService;

  public ScheduleController(IScheduleService scheduleService)
  {
    _scheduleService = scheduleService;
  }

  [HttpGet]
  public async Task<ActionResult<List<MatchdayDto>>> GetMatchdays(Guid id_season, Guid id_division)
  {
    List<MatchdayDto>? matchdays = await _scheduleService.Get(id_season, id_division);
    if (matchdays is null) return NotFound();

    return matchdays;
  }
}
