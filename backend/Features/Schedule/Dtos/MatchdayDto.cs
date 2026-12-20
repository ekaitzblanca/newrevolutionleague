namespace NewRevolutionLeague.Features.Schedule.Dtos;

public class MatchdayDto
{
  public Guid id_matchday { get; set; }
  public int number { get; set; }
  public DateOnly start_date { get; set; }
  public DateOnly finish_date { get; set; }
  public List<MatchDto> matches { get; set; } = [];
}
