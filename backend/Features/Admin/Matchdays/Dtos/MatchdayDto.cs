namespace NewRevolutionLeague.Features.Admin.Matchdays.Dtos;

public class MatchdayDto
{
  public Guid id_matchday { get; set; }
  public Guid id_division { get; set; }
  public int number { get; set; }
  public DateOnly start_date { get; set; }
  public DateOnly finish_date { get; set; }
}
