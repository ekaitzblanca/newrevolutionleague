using System.ComponentModel.DataAnnotations;
using Mapster;
using Microsoft.AspNetCore.Mvc;
using NewRevolutionLeague.Features.Admin.Matchdays;
using NewRevolutionLeague.Features.Admin.Matchdays.Commands;
using NewRevolutionLeague.Features.Admin.Matchdays.Dtos;
using NewRevolutionLeague.Features.Admin.Matchdays.Requests;

namespace NewRevolutionLeague.Controllers.Admin;

[ApiController]
[Route("[controller]")]
public class AdminMatchdayController : ControllerBase
{
  private readonly IMatchdayService _matchdayService;

  public AdminMatchdayController(IMatchdayService matchdayService)
  {
    _matchdayService = matchdayService;
  }

  [HttpGet("{id_division}")]
  public async Task<ActionResult<List<MatchdayDto>>> Get(Guid id_division)
  {
    List<MatchdayDto> matchdays = await _matchdayService.Get(id_division);

    return matchdays;
  }

  [HttpGet("{id_division}/{id_matchday}")]
  public async Task<ActionResult<MatchdayDto>> Get(Guid id_division, Guid id_matchday)
  {
    try
    {
      MatchdayDto matchday = await _matchdayService.Get(id_division, id_matchday);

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
    try
    {
      CreateMatchdayCommand command = request.Adapt<CreateMatchdayCommand>();

      Guid id_created = await _matchdayService.Create(id_division, command);

      return id_created;
    }
    catch (KeyNotFoundException)
    {
      return NotFound();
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
