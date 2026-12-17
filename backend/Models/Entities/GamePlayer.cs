using System.ComponentModel.DataAnnotations.Schema;
using NewRevolutionLeague.Models.Enums;

namespace NewRevolutionLeague.Models.Entities;

[Table("game_players")]
public class GamePlayer
{
  [Column("id_match_game")]
  public Guid id_match_game { get; set; }

  [Column("id_member")]
  public Guid id_member { get; set; }

  [Column("side")]
  public GameSide side { get; set; }

  [Column("score")]
  public int? score { get; set; }

  [Column("goals")]
  public int? goals { get; set; }

  [Column("assists")]
  public int? assists { get; set; }

  [Column("saves")]
  public int? saves { get; set; }

  [Column("shots")]
  public int? shots { get; set; }

  [Column("demolitions")]
  public int? demolitions { get; set; }

  public MatchGame? match_game { get; set; }

  public Member? member { get; set; }
}
