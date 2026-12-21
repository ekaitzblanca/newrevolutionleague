using Mapster;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using NewRevolutionLeague.Features.Admin.DivisionTeams.Commands;
using NewRevolutionLeague.Features.Admin.DivisionTeams.Requests;
using NewRevolutionLeague.Features.Public.DivisionTeams;
using NewRevolutionLeague.Features.Public.DivisionTeams.Dtos;
using Npgsql;

namespace NewRevolutionLeague.Controllers.Public;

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
}
