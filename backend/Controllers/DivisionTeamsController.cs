using Microsoft.AspNetCore.Mvc;
using NewRevolutionLeague.Features.DivisionTeams;
using NewRevolutionLeague.Features.DivisionTeams.Dtos;

namespace NewRevolutionLeague.Controllers;

[ApiController]
[Route("Divisions/{id_season}/{id_division}/teams")]
public class DivisionTeamsController : ControllerBase
{
  private readonly IDivisionTeamService _divisionTeamService;

  public DivisionTeamsController(IDivisionTeamService divisionTeamService)
  {
    _divisionTeamService = divisionTeamService;
  }

  [HttpGet]
  public async Task<ActionResult<List<DivisionTeamDto>>> GetTeams(Guid id_season, Guid id_division)
  {
    List<DivisionTeamDto>? teams = await _divisionTeamService.Get(id_season, id_division);
    if (teams is null) return NotFound();

    return teams;
  }
}
