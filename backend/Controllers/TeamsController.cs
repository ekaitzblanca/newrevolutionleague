using Mapster;
using Microsoft.AspNetCore.Mvc;
using NewRevolutionLeague.Features.Teams;
using NewRevolutionLeague.Features.Teams.Commands;
using NewRevolutionLeague.Features.Teams.Dtos;
using NewRevolutionLeague.Features.Teams.Requests;

namespace NewRevolutionLeague.Controllers;

[Route("[controller]")]
[ApiController]
public class TeamsController : ControllerBase
{
  private readonly ITeamService _teamService;

  public TeamsController(ITeamService teamService)
  {
    _teamService = teamService;
  }

  [HttpGet]
  public async Task<ActionResult<List<TeamDto>>> Get()
  {
    List<TeamDto> teams_dto = await _teamService.Get();

    return teams_dto;
  }

  [HttpGet("{id_team}")]
  public async Task<ActionResult<TeamDto>> Get(Guid id_team)
  {
    TeamDto? team_dto = await _teamService.Get(id_team);

    return team_dto;
  }

  [HttpPost]
  public async Task<ActionResult<Guid>> Create([FromBody] CreateTeamRequest request)
  {
    CreateTeamCommand command = request.Adapt<CreateTeamCommand>();

    Guid id_created = await _teamService.Create(command);

    return id_created;
  }

  [HttpPut("{id_team}")]
  public async Task<ActionResult<Guid>> Update(Guid id_team, [FromBody] UpdateTeamRequest request)
  {
    UpdateTeamCommand command = request.Adapt<UpdateTeamCommand>();

    Guid? id_updated = await _teamService.Update(id_team, command);

    return id_updated.Value;
  }

  [HttpDelete("{id_team}")]
  public async Task<ActionResult<bool>> Delete(Guid id_team)
  {
    bool is_deleted = await _teamService.Delete(id_team);

    return is_deleted;
  }
}
