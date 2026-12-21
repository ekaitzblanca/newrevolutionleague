using Mapster;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using NewRevolutionLeague.Features.Admin.Seasons;
using NewRevolutionLeague.Features.Admin.Seasons.Commands;
using NewRevolutionLeague.Features.Admin.Seasons.Dtos;
using NewRevolutionLeague.Features.Admin.Seasons.Requests;

namespace NewRevolutionLeague.Controllers.Admin
{
  [Route("[controller]")]
  [ApiController]
  public class AdminSeasonController : ControllerBase
  {
    private readonly ISeasonService _seasonService;

    public AdminSeasonController(ISeasonService seasonService)
    {
      _seasonService = seasonService;
    }

    [HttpGet]
    public async Task<ActionResult<List<SeasonDto>>> Get()
    {
      List<SeasonDto> seasons_dto = await _seasonService.Get();

      return seasons_dto;
    }

    [HttpGet("{id_season}")]
    public async Task<ActionResult<SeasonDto>> Get(Guid id_season)
    {
      SeasonDto season = await _seasonService.Get(id_season);

      return season;
    }

    [HttpPost]
    public async Task<ActionResult<Guid>> Create([FromBody] CreateSeasonRequest request)
    {
      CreateSeasonCommand command = request.Adapt<CreateSeasonCommand>();

      Guid id_created = await _seasonService.Create(command);

      return id_created;
    }

    [HttpPut("{id_season}")]
    public async Task<ActionResult<Guid>> Update(Guid id_season, [FromBody] UpdateSeasonRequest request)
    {
      UpdateSeasonCommand command = request.Adapt<UpdateSeasonCommand>();

      Guid id_updated = await _seasonService.Update(id_season, command);

      return id_updated;
    }

    [HttpDelete("{id_season}")]
    public async Task<ActionResult<bool>> Delete(Guid id_season)
    {
      bool is_deleted = await _seasonService.Delete(id_season);

      return is_deleted;
    }
  }
}
