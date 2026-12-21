namespace NewRevolutionLeague.Features.DivisionTeams.Requests;

public class CreateDivisionTeamRequest
{
  public Guid manager { get; set; }
  public Guid? coach { get; set; }
}
