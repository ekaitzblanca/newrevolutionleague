namespace NewRevolutionLeague.Features.Schedule.Dtos;

public class MatchdayDto
{
  public Guid id_matchday { get; set; }
  public int number { get; set; }
  public List<ScheduleMatchDto> matches { get; set; } = [];
}
