namespace NewRevolutionLeague.Features.Schedule.Commands;

public class CreateMatchdayCommand
{
  public int number { get; set; }
  public DateOnly start_date { get; set; }
  public DateOnly finish_date { get; set; }
}
