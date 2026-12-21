using Mapster;
using Microsoft.AspNetCore.Mvc;
using NewRevolutionLeague.Features.Admin.Matches;
using NewRevolutionLeague.Features.Admin.Matches.Commands;
using NewRevolutionLeague.Features.Admin.Matches.Dtos;
using NewRevolutionLeague.Features.Admin.Matches.Requests;

namespace NewRevolutionLeague.Controllers.Admin;

[ApiController]
[Route("[controller]")]
public class AdminMatchController : ControllerBase
{
  private readonly IMatchService _matchService;

  public AdminMatchController(IMatchService matchService)
  {
    _matchService = matchService;
  }

  [HttpGet("{id_matchday}")]
  public async Task<ActionResult<List<MatchDto>>> Get(Guid id_matchday)
  {
    List<MatchDto> matches = await _matchService.Get(id_matchday);

    return matches;
  }

  [HttpGet("{id_matchday}/{id_match}")]
  public async Task<ActionResult<MatchDto>> Get(Guid id_matchday, Guid id_match)
  {
    try
    {
      MatchDto match = await _matchService.Get(id_matchday, id_match);

      return match;
    }
    catch (KeyNotFoundException)
    {
      return NotFound();
    }
  }

  [HttpPost("{id_matchday}")]
  public async Task<ActionResult<Guid>> Create(Guid id_matchday, [FromBody] CreateMatchRequest request)
  {
    try
    {
      CreateMatchCommand command = request.Adapt<CreateMatchCommand>();

      Guid id_created = await _matchService.Create(id_matchday, command);

      return id_created;
    }
    catch (KeyNotFoundException)
    {
      return NotFound();
    }
  }

  [HttpPut("{id_matchday}/{id_match}")]
  public async Task<ActionResult<Guid>> Update(Guid id_matchday, Guid id_match, [FromBody] UpdateMatchRequest request)
  {
    try
    {
      UpdateMatchCommand command = request.Adapt<UpdateMatchCommand>();

      Guid id_updated = await _matchService.Update(id_matchday, id_match, command);

      return id_updated;
    }
    catch (KeyNotFoundException)
    {
      return NotFound();
    }
  }

  [HttpDelete("{id_matchday}/{id_match}")]
  public async Task<ActionResult<bool>> Delete(Guid id_matchday, Guid id_match)
  {
    try
    {
      bool deleted = await _matchService.Delete(id_matchday, id_match);

      return deleted;
    }
    catch (KeyNotFoundException)
    {
      return NotFound();
    }
  }
}
