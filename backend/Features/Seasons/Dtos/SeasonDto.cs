using NewRevolutionLeague.Features.Divisions.Dtos;

namespace NewRevolutionLeague.Features.Seasons.Dtos;

public class SeasonDto
{
  public Guid id_season { get; set; }
  public int number { get; set; }
  public List<DivisionDto> divisions { get; set; }
}
