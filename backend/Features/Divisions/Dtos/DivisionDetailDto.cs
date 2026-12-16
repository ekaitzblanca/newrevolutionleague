using NewRevolutionLeague.Features.Seasons.Dtos;

namespace NewRevolutionLeague.Features.Divisions.Dtos;

public class DivisionDetailDto
{
  public Guid id_division { get; set; }
  public int number { get; set; }
  public SeasonDto? season { get; set; }
  public List<DivisionTeamDto>? division_teams { get; set; }
}
