using Mapster;
using Microsoft.AspNetCore.Mvc;
using NewRevolutionLeague.Features.Admin.MatchGames;
using NewRevolutionLeague.Features.Admin.MatchGames.Commands;
using NewRevolutionLeague.Features.Admin.MatchGames.Dtos;
using NewRevolutionLeague.Features.Admin.MatchGames.Requests;

namespace NewRevolutionLeague.Controllers.Admin;

[ApiController]
[Route("[controller]")]
public class AdminMatchGameController : ControllerBase
{
  private readonly IMatchGameService _matchGameService;

  public AdminMatchGameController(IMatchGameService matchGameService)
  {
    _matchGameService = matchGameService;
  }

  [HttpGet("{id_match}")]
  public async Task<ActionResult<List<MatchGameDto>>> Get(Guid id_match)
  {
    List<MatchGameDto> games = await _matchGameService.Get(id_match);

    return games;
  }

  [HttpGet("{id_match}/{id_match_game}")]
  public async Task<ActionResult<MatchGameDto>> Get(Guid id_match, Guid id_match_game)
  {
    try
    {
      MatchGameDto game = await _matchGameService.Get(id_match, id_match_game);

      return game;
    }
    catch (KeyNotFoundException)
    {
      return NotFound();
    }
  }

  [HttpPost("{id_match}")]
  public async Task<ActionResult<Guid>> Create(Guid id_match, [FromBody] CreateMatchGameRequest request)
  {
    try
    {
      CreateMatchGameCommand command = request.Adapt<CreateMatchGameCommand>();

      Guid id_created = await _matchGameService.Create(id_match, command);

      return id_created;
    }
    catch (KeyNotFoundException)
    {
      return NotFound();
    }
  }

  [HttpPut("{id_match}/{id_match_game}")]
  public async Task<ActionResult<Guid>> Update(Guid id_match, Guid id_match_game, [FromBody] UpdateMatchGameRequest request)
  {
    try
    {
      UpdateMatchGameCommand command = request.Adapt<UpdateMatchGameCommand>();

      Guid id_updated = await _matchGameService.Update(id_match, id_match_game, command);

      return id_updated;
    }
    catch (KeyNotFoundException)
    {
      return NotFound();
    }
  }

  [HttpDelete("{id_match}/{id_match_game}")]
  public async Task<ActionResult<bool>> Delete(Guid id_match, Guid id_match_game)
  {
    try
    {
      bool deleted = await _matchGameService.Delete(id_match, id_match_game);

      return deleted;
    }
    catch (KeyNotFoundException)
    {
      return NotFound();
    }
  }
}
