using Mapster;
using Microsoft.AspNetCore.Mvc;
using NewRevolutionLeague.Features.Admin.GamePlayers;
using NewRevolutionLeague.Features.Admin.GamePlayers.Commands;
using NewRevolutionLeague.Features.Admin.GamePlayers.Dtos;
using NewRevolutionLeague.Features.Admin.GamePlayers.Requests;

namespace NewRevolutionLeague.Controllers.Admin;

[ApiController]
[Route("[controller]")]
public class AdminGamePlayerController : ControllerBase
{
  private readonly IGamePlayerService _gamePlayerService;

  public AdminGamePlayerController(IGamePlayerService gamePlayerService)
  {
    _gamePlayerService = gamePlayerService;
  }

  [HttpGet("{id_match_game}")]
  public async Task<ActionResult<List<GamePlayerDto>>> Get(Guid id_match_game)
  {
    List<GamePlayerDto> players = await _gamePlayerService.Get(id_match_game);

    return players;
  }

  [HttpGet("{id_match_game}/{id_member}")]
  public async Task<ActionResult<GamePlayerDto>> Get(Guid id_match_game, Guid id_member)
  {
    try
    {
      GamePlayerDto player = await _gamePlayerService.Get(id_match_game, id_member);

      return player;
    }
    catch (KeyNotFoundException)
    {
      return NotFound();
    }
  }

  [HttpPost("{id_match_game}/{id_member}")]
  public async Task<ActionResult<bool>> Create(Guid id_match_game, Guid id_member, [FromBody] CreateGamePlayerRequest request)
  {
    CreateGamePlayerCommand command = request.Adapt<CreateGamePlayerCommand>();

    bool created = await _gamePlayerService.Create(id_match_game, id_member, command);

    return created;
  }

  [HttpPut("{id_match_game}/{id_member}")]
  public async Task<ActionResult<bool>> Update(Guid id_match_game, Guid id_member, [FromBody] UpdateGamePlayerRequest request)
  {
    try
    {
      UpdateGamePlayerCommand command = request.Adapt<UpdateGamePlayerCommand>();

      bool updated = await _gamePlayerService.Update(id_match_game, id_member, command);

      return updated;
    }
    catch (KeyNotFoundException)
    {
      return NotFound();
    }
  }

  [HttpDelete("{id_match_game}/{id_member}")]
  public async Task<ActionResult<bool>> Delete(Guid id_match_game, Guid id_member)
  {
    try
    {
      bool deleted = await _gamePlayerService.Delete(id_match_game, id_member);

      return deleted;
    }
    catch (KeyNotFoundException)
    {
      return NotFound();
    }
  }
}
