using Mapster;
using Microsoft.AspNetCore.Mvc;
using NewRevolutionLeague.Features.Admin.DivisionTeamRosters;
using NewRevolutionLeague.Features.Admin.DivisionTeamRosters.Commands;
using NewRevolutionLeague.Features.Admin.DivisionTeamRosters.Dtos;
using NewRevolutionLeague.Features.Admin.DivisionTeamRosters.Requests;

namespace NewRevolutionLeague.Controllers.Admin
{
  [Route("[controller]")]
  [ApiController]
  public class AdminDivisionTeamRosterController : ControllerBase
  {
    private readonly IDivisionTeamRosterService _divisionTeamRosterService;

    public AdminDivisionTeamRosterController(IDivisionTeamRosterService divisionTeamRosterService)
    {
      _divisionTeamRosterService = divisionTeamRosterService;
    }

    [HttpGet("{id_division}/{id_team}")]
    public async Task<ActionResult<List<DivisionTeamRosterDto>>> Get(Guid id_division, Guid id_team)
    {
      List<DivisionTeamRosterDto> roster = await _divisionTeamRosterService.Get(id_division, id_team);

      return roster;
    }

    [HttpGet("{id_division}/{id_team}/{id_member}")]
    public async Task<ActionResult<DivisionTeamRosterDto>> Get(Guid id_division, Guid id_team, Guid id_member)
    {
      try
      {
        DivisionTeamRosterDto entry = await _divisionTeamRosterService.Get(id_division, id_team, id_member);

        return entry;
      }
      catch (KeyNotFoundException)
      {
        return NotFound();
      }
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
      try
      {
        UpdateDivisionTeamRosterCommand command = request.Adapt<UpdateDivisionTeamRosterCommand>();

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
}
