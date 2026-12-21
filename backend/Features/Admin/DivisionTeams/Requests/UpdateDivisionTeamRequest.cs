namespace NewRevolutionLeague.Features.Admin.DivisionTeams.Requests;

public class UpdateDivisionTeamRequest
{
  public Guid? manager { get; set; }
  public Guid? coach { get; set; }
}
