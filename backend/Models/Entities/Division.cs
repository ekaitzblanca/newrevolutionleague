using System.ComponentModel.DataAnnotations.Schema;

namespace NewRevolutionLeague.Models.Entities;

[Table("divisions")]
public class Division
{
  [Column("id_division")]
  public Guid id_division { get; set; }

  [Column("id_season")]
  public Guid id_season { get; set; }

  [Column("number")]
  public int number { get; set; }

  public Season? season { get; set; }

  public List<DivisionTeam>? division_teams { get; set; }

  public List<Matchday>? matchdays { get; set; }
}
