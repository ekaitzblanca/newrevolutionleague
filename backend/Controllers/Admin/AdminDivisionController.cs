using Mapster;
using Microsoft.AspNetCore.Mvc;
using NewRevolutionLeague.Features.Admin.Divisions;
using NewRevolutionLeague.Features.Admin.Divisions.Commands;
using NewRevolutionLeague.Features.Admin.Divisions.Dtos;
using NewRevolutionLeague.Features.Admin.Divisions.Requests;

namespace NewRevolutionLeague.Controllers.Admin
{
  [Route("[controller]")]
  [ApiController]
  public class AdminDivisionController : ControllerBase
  {
    private readonly IDivisionService _divisionService;

    public AdminDivisionController(IDivisionService divisionService)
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
      try
      {
        DivisionDto division = await _divisionService.Get(id_season, id_division);

        return division;
      }
      catch (KeyNotFoundException)
      {
        return NotFound();
      }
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
      try
      {
        UpdateDivisionCommand command = request.Adapt<UpdateDivisionCommand>();

        Guid id_updated = await _divisionService.Update(id_season, id_division, command);

        return id_updated;
      }
      catch (KeyNotFoundException)
      {
        return NotFound();
      }
    }

    [HttpDelete("{id_season}/{id_division}")]
    public async Task<ActionResult<bool>> Delete(Guid id_season, Guid id_division)
    {
      try
      {
        bool is_deleted = await _divisionService.Delete(id_season, id_division);

        return is_deleted;
      }
      catch (KeyNotFoundException)
      {
        return NotFound();
      }
    }
  }
}
