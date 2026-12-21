using Mapster;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using NewRevolutionLeague.Features.Admin.DivisionTeams.Commands;
using NewRevolutionLeague.Features.Admin.DivisionTeams.Requests;
using NewRevolutionLeague.Features.Admin.DivisionTeams;
using NewRevolutionLeague.Features.Admin.DivisionTeams.Dtos;

namespace NewRevolutionLeague.Controllers.Admin
{
  [Route("[controller]")]
  [ApiController]
  public class AdminDivisionTeamController : ControllerBase
  {
    private readonly IDivisionTeamService _divisionTeamService;

    public AdminDivisionTeamController(IDivisionTeamService divisionTeamService)
    {
      _divisionTeamService = divisionTeamService;
    }

    [HttpGet("{id_division}")]
    public async Task<ActionResult<List<DivisionTeamDto>>> Get(Guid id_division)
    {
      try
      {
        List<DivisionTeamDto> teams = await _divisionTeamService.Get(id_division);

        return teams;
      }
      catch (KeyNotFoundException)
      {
        return NotFound();
      }
    }

    [HttpGet("{id_division}/{id_team}")]
    public async Task<ActionResult<DivisionTeamDto>> Get(Guid id_division, Guid id_team)
    {
      try
      {
        DivisionTeamDto team = await _divisionTeamService.Get(id_division, id_team);

        return team;
      }
      catch (KeyNotFoundException)
      {
        return NotFound();
      }
    }

    [HttpPost("{id_division}/{id_team}")]
    public async Task<ActionResult<bool>> Create(Guid id_division, Guid id_team, [FromBody] CreateDivisionTeamRequest request)
    {
      CreateDivisionTeamCommand command = request.Adapt<CreateDivisionTeamCommand>();

      bool created = await _divisionTeamService.Create(id_division, id_team, command);

      return created;
    }

    [HttpPut("{id_division}/{id_team}")]
    public async Task<ActionResult<bool>> Update(Guid id_division, Guid id_team, [FromBody] UpdateDivisionTeamRequest request)
    {
      UpdateDivisionTeamCommand command = request.Adapt<UpdateDivisionTeamCommand>();

      bool updated = await _divisionTeamService.Update(id_division, id_team, command);

      return updated;
    }

    [HttpDelete("{id_division}/{id_team}")]
    public async Task<ActionResult<bool>> Delete(Guid id_division, Guid id_team)
    {
      bool deleted = await _divisionTeamService.Delete(id_division, id_team);

      return deleted;
    }
  }
}
