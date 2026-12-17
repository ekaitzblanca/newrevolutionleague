using System.ComponentModel.DataAnnotations.Schema;

namespace NewRevolutionLeague.Models.Entities;

[Table("teams")]
public class Team
{
  [Column("id_team")]
  public Guid id_team { get; set; }

  [Column("name")]
  public string name { get; set; }

  [Column("tag")]
  public string tag { get; set; }

  [Column("logo")]
  public string? logo { get; set; }

  public List<DivisionTeam>? division_teams { get; set; }

  public List<Match>? home_matches { get; set; }

  public List<Match>? away_matches { get; set; }
}
