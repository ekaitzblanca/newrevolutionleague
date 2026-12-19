using Microsoft.AspNetCore.Mvc;
using NewRevolutionLeague.Features.Standings;
using NewRevolutionLeague.Features.Standings.Dtos;

namespace NewRevolutionLeague.Controllers;

[ApiController]
[Route("Divisions/{id_season}/{id_division}/standings")]
public class StandingsController : ControllerBase
{
  private readonly IStandingsService _standingsService;

  public StandingsController(IStandingsService standingsService)
  {
    _standingsService = standingsService;
  }

  [HttpGet]
  public async Task<ActionResult<List<StandingDto>>> Get(Guid id_season, Guid id_division)
  {
    List<StandingDto>? standings = await _standingsService.Get(id_season, id_division);
    if (standings is null) return NotFound();

    return standings;
  }
}
