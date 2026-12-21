using System.ComponentModel.DataAnnotations;
using Mapster;
using Microsoft.AspNetCore.Mvc;
using NewRevolutionLeague.Features.Schedule;
using NewRevolutionLeague.Features.Schedule.Commands;
using NewRevolutionLeague.Features.Schedule.Dtos;
using NewRevolutionLeague.Features.Schedule.Requests;

namespace NewRevolutionLeague.Controllers;

[ApiController]
[Route("[controller]")]
[Route("AdminMatchday")]
public class MatchdayController : ControllerBase
{
  private readonly IMatchdayService _matchdayService;

  public MatchdayController(IMatchdayService matchdayService)
  {
    _matchdayService = matchdayService;
  }

  [HttpGet("{id_division}")]
  public async Task<ActionResult<List<MatchdayRecordDto>>> Get(Guid id_division)
  {
    List<MatchdayRecordDto> matchdays = await _matchdayService.Get(id_division);

    return matchdays;
  }

  [HttpGet("{id_division}/{id_matchday}")]
  public async Task<ActionResult<MatchdayRecordDto>> Get(Guid id_division, Guid id_matchday)
  {
    try
    {
      MatchdayRecordDto matchday = await _matchdayService.Get(id_division, id_matchday);

      return matchday;
    }
    catch (KeyNotFoundException)
    {
      return NotFound();
    }
  }

  [HttpPost("{id_division}")]
  public async Task<ActionResult<Guid>> Create(Guid id_division, [FromBody] CreateMatchdayRequest request)
  {
    CreateMatchdayCommand command = request.Adapt<CreateMatchdayCommand>();

    try
    {
      Guid id_created = await _matchdayService.Create(id_division, command);

      return id_created;
    }
    catch (KeyNotFoundException)
    {
      return NotFound();
    }
    catch (ValidationException ex)
    {
      return Problem(statusCode: StatusCodes.Status400BadRequest, detail: ex.Message);
    }
  }

  [HttpPut("{id_division}/{id_matchday}")]
  public async Task<ActionResult<Guid>> Update(Guid id_division, Guid id_matchday, [FromBody] UpdateMatchdayRequest request)
  {
    UpdateMatchdayCommand command = request.Adapt<UpdateMatchdayCommand>();

    try
    {
      Guid id_updated = await _matchdayService.Update(id_division, id_matchday, command);

      return id_updated;
    }
    catch (KeyNotFoundException)
    {
      return NotFound();
    }
    catch (ValidationException ex)
    {
      return Problem(statusCode: StatusCodes.Status400BadRequest, detail: ex.Message);
    }
  }

  [HttpDelete("{id_division}/{id_matchday}")]
  public async Task<ActionResult<bool>> Delete(Guid id_division, Guid id_matchday)
  {
    try
    {
      bool deleted = await _matchdayService.Delete(id_division, id_matchday);

      return deleted;
    }
    catch (KeyNotFoundException)
    {
      return NotFound();
    }
  }
}
