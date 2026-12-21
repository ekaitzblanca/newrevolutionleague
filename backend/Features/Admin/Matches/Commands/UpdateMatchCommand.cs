using NewRevolutionLeague.Models.Enums;

namespace NewRevolutionLeague.Features.Admin.Matches.Commands;

public class UpdateMatchCommand
{
  public Guid? id_team_home { get; set; }
  public Guid? id_team_away { get; set; }
  public DateOnly? scheduled_at { get; set; }
  public MatchStatus? status { get; set; }
  public GameSide? forfeit_winner { get; set; }
}
