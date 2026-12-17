using System.ComponentModel.DataAnnotations.Schema;

namespace NewRevolutionLeague.Models.Entities;

[Table("match_games")]
public class MatchGame
{
  [Column("id_match_game")]
  public Guid id_match_game { get; set; }

  [Column("id_match")]
  public Guid id_match { get; set; }

  [Column("game_number")]
  public int game_number { get; set; }

  public Match? match { get; set; }

  public List<GamePlayer>? game_players { get; set; }
}
