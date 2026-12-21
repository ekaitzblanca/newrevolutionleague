namespace NewRevolutionLeague.Features.Admin.DivisionTeams.Commands;

public class CreateDivisionTeamCommand
{
  public Guid manager { get; set; }
  public Guid? coach { get; set; }
}
