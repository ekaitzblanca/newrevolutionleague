using Microsoft.AspNetCore.Mvc;
using NewRevolutionLeague.Features.DivisionTeams;
using NewRevolutionLeague.Features.DivisionTeams.Dtos;

namespace NewRevolutionLeague.Controllers;

[ApiController]
[Route("[controller]")]
public class DivisionTeamController : ControllerBase
{
  private readonly IDivisionTeamService _divisionTeamService;

  public DivisionTeamController(IDivisionTeamService divisionTeamService)
  {
    _divisionTeamService = divisionTeamService;
  }

  [HttpGet("{id_division}")]
  public async Task<ActionResult<List<DivisionTeamDto>>> GetTeams(Guid id_division)
  {
    List<DivisionTeamDto> teams = await _divisionTeamService.Get(id_division);

    return teams;
  }
}
