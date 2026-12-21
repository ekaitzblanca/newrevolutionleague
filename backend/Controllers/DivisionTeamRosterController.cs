using Mapster;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NewRevolutionLeague.Features.DivisionTeams;
using NewRevolutionLeague.Features.DivisionTeams.Commands;
using NewRevolutionLeague.Features.DivisionTeams.Requests;
using Npgsql;

namespace NewRevolutionLeague.Controllers;

[ApiController]
[Route("[controller]")]
public class DivisionTeamRosterController : ControllerBase
{
  private readonly IDivisionTeamRosterService _divisionTeamRosterService;

  public DivisionTeamRosterController(IDivisionTeamRosterService divisionTeamRosterService)
  {
    _divisionTeamRosterService = divisionTeamRosterService;
  }

  [HttpPost("{id_division}/{id_team}/{id_member}")]
  public async Task<ActionResult<bool>> Create(Guid id_division, Guid id_team, Guid id_member, [FromBody] CreateDivisionTeamRosterRequest request)
  {
    CreateDivisionTeamRosterCommand command = request.Adapt<CreateDivisionTeamRosterCommand>();

    bool created = await _divisionTeamRosterService.Create(id_division, id_team, id_member, command);

    return created;
  }

  [HttpPut("{id_division}/{id_team}/{id_member}")]
  public async Task<ActionResult<bool>> Update(Guid id_division, Guid id_team, Guid id_member, [FromBody] UpdateDivisionTeamRosterRequest request)
  {
    UpdateDivisionTeamRosterCommand command = request.Adapt<UpdateDivisionTeamRosterCommand>();

    try
    {
      bool updated = await _divisionTeamRosterService.Update(id_division, id_team, id_member, command);

      return updated;
    }
    catch (KeyNotFoundException)
    {
      return NotFound();
    }
  }

  [HttpDelete("{id_division}/{id_team}/{id_member}")]
  public async Task<ActionResult<bool>> Delete(Guid id_division, Guid id_team, Guid id_member)
  {
    try
    {
      bool deleted = await _divisionTeamRosterService.Delete(id_division, id_team, id_member);

      return deleted;
    }
    catch (KeyNotFoundException)
    {
      return NotFound();
    }
  }
}
