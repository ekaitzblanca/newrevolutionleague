using Microsoft.AspNetCore.Mvc;
using NewRevolutionLeague.Features.Seasons;
using NewRevolutionLeague.Features.Seasons.Dtos;

namespace NewRevolutionLeague.Controllers;

[Route("[controller]")]
[ApiController]
public class SeasonsController : ControllerBase
{
  private readonly ISeasonService _seasonService;

  public SeasonsController(ISeasonService seasonService)
  {
    _seasonService = seasonService;
  }

  [HttpGet]
  public async Task<ActionResult<List<SeasonDto>>> Get()
  {
    List<SeasonDto> seasons_dto = await _seasonService.Get();

    return seasons_dto;
  }
}
