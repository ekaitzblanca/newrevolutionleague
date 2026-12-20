using System.ComponentModel.DataAnnotations.Schema;
using NewRevolutionLeague.Models.Enums;

namespace NewRevolutionLeague.Models.Entities;

[Table("matches")]
public class Match
{
  [Column("id_match")]
  public Guid id_match { get; set; }

  [Column("id_matchday")]
  public Guid id_matchday { get; set; }

  [Column("scheduled_at")]
  public DateOnly? scheduled_at { get; set; }

  [Column("id_team_home")]
  public Guid id_team_home { get; set; }

  [Column("id_team_away")]
  public Guid id_team_away { get; set; }

  [Column("status")]
  public MatchStatus status { get; set; }

  [Column("forfeit_winner")]
  public GameSide? forfeit_winner { get; set; }

  public Matchday? matchday { get; set; }

  public Team? team_home { get; set; }

  public Team? team_away { get; set; }

  public List<MatchGame>? match_games { get; set; }
}
