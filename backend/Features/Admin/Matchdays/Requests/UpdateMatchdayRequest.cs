namespace NewRevolutionLeague.Features.Admin.Matchdays.Requests;

public class UpdateMatchdayRequest
{
  public int? number { get; set; }
  public DateOnly? start_date { get; set; }
  public DateOnly? finish_date { get; set; }
}
