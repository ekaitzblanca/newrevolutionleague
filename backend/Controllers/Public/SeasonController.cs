using Mapster;
using Microsoft.AspNetCore.Mvc;
using NewRevolutionLeague.Features.Admin.Seasons.Commands;
using NewRevolutionLeague.Features.Admin.Seasons.Requests;
using NewRevolutionLeague.Features.Seasons;
using NewRevolutionLeague.Features.Seasons.Dtos;

namespace NewRevolutionLeague.Controllers.Public;

[Route("[controller]")]
[ApiController]
public class SeasonController : ControllerBase
{
  private readonly ISeasonService _seasonService;

  public SeasonController(ISeasonService seasonService)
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
