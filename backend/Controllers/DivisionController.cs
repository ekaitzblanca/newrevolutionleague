using Mapster;
using Microsoft.AspNetCore.Mvc;
using NewRevolutionLeague.Features.Seasons;
using NewRevolutionLeague.Features.Seasons.Commands;
using NewRevolutionLeague.Features.Seasons.Dtos;
using NewRevolutionLeague.Features.Seasons.Requests;

namespace NewRevolutionLeague.Controllers;

[Route("[controller]")]
[ApiController]
public class DivisionController : ControllerBase
{
  private readonly IDivisionService _divisionService;

  public DivisionController(IDivisionService divisionService)
  {
    _divisionService = divisionService;
  }

  [HttpGet("{id_season}")]
  public async Task<ActionResult<List<DivisionDto>>> Get(Guid id_season)
  {
    List<DivisionDto> divisions = await _divisionService.Get(id_season);

    return divisions;
  }

  [HttpGet("{id_season}/{id_division}")]
  public async Task<ActionResult<DivisionDto>> Get(Guid id_season, Guid id_division)
  {
    DivisionDto division = await _divisionService.Get(id_season, id_division);

    return division;
  }

  [HttpPost("{id_season}")]
  public async Task<ActionResult<Guid>> Create(Guid id_season, [FromBody] CreateDivisionRequest request)
  {
    CreateDivisionCommand command = request.Adapt<CreateDivisionCommand>();
    
    Guid id_created = await _divisionService.Create(id_season, command);

    return id_created;
    
  }

  [HttpPut("{id_season}/{id_division}")]
  public async Task<ActionResult<Guid>> Update(Guid id_season, Guid id_division, [FromBody] UpdateDivisionRequest request)
  {
    UpdateDivisionCommand command = request.Adapt<UpdateDivisionCommand>();
   
    Guid id_updated = await _divisionService.Update(id_season, id_division, command);

    return id_updated;
  }

  [HttpDelete("{id_season}/{id_division}")]
  public async Task<ActionResult<bool>> Delete(Guid id_season, Guid id_division)
  {
    bool is_deleted = await _divisionService.Delete(id_season, id_division);

    return is_deleted;
  }
}
