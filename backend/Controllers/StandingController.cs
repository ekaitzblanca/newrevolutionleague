using Microsoft.AspNetCore.Mvc;
using NewRevolutionLeague.Features.Standings;
using NewRevolutionLeague.Features.Standings.Dtos;

namespace NewRevolutionLeague.Controllers;

[ApiController]
[Route("[controller]")]
public class StandingController : ControllerBase
{
  private readonly IStandingsService _standingsService;

  public StandingController(IStandingsService standingsService)
  {
    _standingsService = standingsService;
  }

  [HttpGet("{id_season}/{id_division}")]
  public async Task<ActionResult<List<StandingDto>>> Get(Guid id_season, Guid id_division)
  {
    List<StandingDto>? standings = await _standingsService.Get(id_season, id_division);
    if (standings is null) return NotFound();

    return standings;
  }
}
