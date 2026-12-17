using Mapster;
using Microsoft.AspNetCore.Mvc;
using NewRevolutionLeague.Features.Divisions;
using NewRevolutionLeague.Features.Divisions.Commands;
using NewRevolutionLeague.Features.Divisions.Dtos;
using NewRevolutionLeague.Features.Divisions.Requests;
using NewRevolutionLeague.Features.Schedule;
using NewRevolutionLeague.Features.Schedule.Dtos;

namespace NewRevolutionLeague.Controllers;

[Route("[controller]/{id_season}")]
[ApiController]
public class DivisionsController : ControllerBase
{
  private readonly IDivisionService _divisionService;
  private readonly IScheduleService _scheduleService;

  public DivisionsController(IDivisionService divisionService, IScheduleService scheduleService)
  {
    _divisionService = divisionService;
    _scheduleService = scheduleService;
  }

  [HttpGet("{id_division}/matchdays")]
  public async Task<ActionResult<List<MatchdayDto>>> GetMatchdays(Guid id_season, Guid id_division)
  {
    List<MatchdayDto>? matchdays = await _scheduleService.Get(id_season, id_division);
    if (matchdays is null) return NotFound();

    return matchdays;
  }

  [HttpGet]
  public async Task<ActionResult<List<DivisionDto>>> Get(Guid id_season)
  {
    List<DivisionDto> divisions_dto = await _divisionService.Get(id_season);

    return divisions_dto;
  }

  [HttpGet("{id_division}")]
  public async Task<ActionResult<DivisionDetailDto>> GetById(Guid id_season, Guid id_division)
  {
    DivisionDetailDto division_dto = await _divisionService.GetById(id_season, id_division);

    return division_dto;
  }

  [HttpPost]
  public async Task<ActionResult<Guid>> Create(Guid id_season, [FromBody] CreateDivisionRequest request)
  {
    CreateDivisionCommand command = request.Adapt<CreateDivisionCommand>();

    Guid id_created = await _divisionService.Create(id_season, command);

    return id_created;
  }

  [HttpPut("{id_division}")]
  public async Task<ActionResult<Guid>> Update(Guid id_season, Guid id_division, [FromBody] UpdateDivisionRequest request)
  {
    UpdateDivisionCommand command = request.Adapt<UpdateDivisionCommand>();

    Guid id_updated = await _divisionService.Update(id_season, id_division, command);

    return id_updated;
  }

  [HttpDelete("{id_division}")]
  public async Task<ActionResult<bool>> Delete(Guid id_season, Guid id_division)
  {
    bool is_deleted = await _divisionService.Delete(id_season, id_division);

    return is_deleted;
  }
}
