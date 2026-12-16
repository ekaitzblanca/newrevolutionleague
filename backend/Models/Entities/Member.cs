using System.ComponentModel.DataAnnotations.Schema;

namespace NewRevolutionLeague.Models.Entities;

[Table("members")]
public class Member
{
  [Column("id_member")]
  public Guid id_member { get; set; }

  [Column("nickname")]
  public string nickname { get; set; }

  [Column("discord")]
  public string discord { get; set; }

  [Column("platform")]
  public string? platform { get; set; }

  [Column("platform_id")]
  public string? platform_id { get; set; }
}
