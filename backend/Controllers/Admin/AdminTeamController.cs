using Mapster;
using Microsoft.AspNetCore.Mvc;
using NewRevolutionLeague.Features.Admin.Teams;
using NewRevolutionLeague.Features.Admin.Teams.Commands;
using NewRevolutionLeague.Features.Admin.Teams.Dtos;
using NewRevolutionLeague.Features.Admin.Teams.Requests;

namespace NewRevolutionLeague.Controllers.Admin;

[Route("[controller]")]
[ApiController]
public class AdminTeamController : ControllerBase
{
  private readonly ITeamService _teamService;

  public AdminTeamController(ITeamService teamService)
  {
    _teamService = teamService;
  }

  [HttpGet]
  public async Task<ActionResult<List<TeamDto>>> Get()
  {
    List<TeamDto> teams = await _teamService.Get();

    return teams;
  }

  [HttpGet("{id_team}")]
  public async Task<ActionResult<TeamDto>> Get(Guid id_team)
  {
    try
    {
      TeamDto team = await _teamService.Get(id_team);

      return team;
    }
    catch (Exception ex)
    {
      return StatusCode(500, ex.InnerException?.ToString() ?? ex.ToString());
    }
  }

  [HttpPost]
  public async Task<ActionResult<Guid>> Create([FromBody] CreateTeamRequest request)
  {
    try
    {
      CreateTeamCommand command = request.Adapt<CreateTeamCommand>();

      Guid id_created = await _teamService.Create(command);

      return id_created;
    }
    catch (Exception ex)
    {
      return StatusCode(500, ex.InnerException?.ToString() ?? ex.ToString());
    }
  }

  [HttpPut("{id_team}")]
  public async Task<ActionResult<Guid>> Update(Guid id_team, [FromBody] UpdateTeamRequest request)
  {
    try
    {
      UpdateTeamCommand command = request.Adapt<UpdateTeamCommand>();

      Guid id_updated = await _teamService.Update(id_team, command);

      return id_updated;
    }
    catch (Exception ex)
    {
      return StatusCode(500, ex.InnerException?.ToString() ?? ex.ToString());
    }
  }

  [HttpDelete("{id_team}")]
  public async Task<ActionResult<bool>> Delete(Guid id_team)
  {
    try
    {
      bool is_deleted = await _teamService.Delete(id_team);

      return is_deleted;
    }
    catch (Exception ex)
    {
      return StatusCode(500, ex.InnerException?.ToString() ?? ex.ToString());
    }
  }
}
