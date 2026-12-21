namespace NewRevolutionLeague.Features.Admin.Matchdays.Commands;

public class UpdateMatchdayCommand
{
  public int? number { get; set; }
  public DateOnly? start_date { get; set; }
  public DateOnly? finish_date { get; set; }
}
