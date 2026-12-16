using System.ComponentModel.DataAnnotations.Schema;

namespace NewRevolutionLeague.Models.Entities;

[Table("seasons")]
public class Season
{
  [Column("id_season")]
  public Guid id_season { get; set; }

  [Column("number")]
  public int number { get; set; }

  public List<Division> divisions { get; set; } = [];
}
