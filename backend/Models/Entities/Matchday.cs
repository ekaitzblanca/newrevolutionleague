using System.ComponentModel.DataAnnotations.Schema;

namespace NewRevolutionLeague.Models.Entities;

[Table("matchdays")]
public class Matchday
{
  [Column("id_matchday")]
  public Guid id_matchday { get; set; }

  [Column("id_division")]
  public Guid id_division { get; set; }

  [Column("number")]
  public int number { get; set; }

  [Column("start_date")]
  public DateOnly start_date { get; set; }

  [Column("finish_date")]
  public DateOnly finish_date { get; set; }

  public Division? division { get; set; }

  public List<Match>? matches { get; set; }
}
