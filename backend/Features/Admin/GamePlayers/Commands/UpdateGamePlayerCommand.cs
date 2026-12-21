using NewRevolutionLeague.Models.Enums;

namespace NewRevolutionLeague.Features.Admin.GamePlayers.Commands;

public class UpdateGamePlayerCommand
{
  public GameSide? side { get; set; }
  public int? score { get; set; }
  public int? goals { get; set; }
  public int? assists { get; set; }
  public int? saves { get; set; }
  public int? shots { get; set; }
  public int? demolitions { get; set; }
}
