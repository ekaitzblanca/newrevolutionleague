using NewRevolutionLeague.Features.Seasons.Dtos;

namespace NewRevolutionLeague.Features.Divisions.Dtos;

public class DivisionDto
{
  public Guid id_division { get; set; }
  public int number { get; set; }
  public SeasonDto? season { get; set; }
}
