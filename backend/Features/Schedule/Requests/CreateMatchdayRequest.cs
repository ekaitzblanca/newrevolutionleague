namespace NewRevolutionLeague.Features.Schedule.Requests;

public class CreateMatchdayRequest
{
  public int number { get; set; }
  public DateOnly start_date { get; set; }
  public DateOnly finish_date { get; set; }
}
