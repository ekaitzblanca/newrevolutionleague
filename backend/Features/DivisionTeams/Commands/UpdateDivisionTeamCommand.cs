namespace NewRevolutionLeague.Features.DivisionTeams.Commands;

public class UpdateDivisionTeamCommand
{
  public Guid? manager { get; set; }
  public Guid? coach { get; set; }
}
