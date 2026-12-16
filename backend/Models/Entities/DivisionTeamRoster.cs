using System.ComponentModel.DataAnnotations.Schema;

namespace NewRevolutionLeague.Models.Entities;

[Table("division_team_roster")]
public class DivisionTeamRoster
{
  [Column("id_division")]
  public Guid id_division { get; set; }

  [Column("id_team")]
  public Guid id_team { get; set; }

  [Column("id_member")]
  public Guid id_member { get; set; }

  [Column("joined_on")]
  public DateOnly joined_on { get; set; }

  [Column("left_on")]
  public DateOnly? left_on { get; set; }

  [Column("is_captain")]
  public bool is_captain { get; set; }

  [Column("is_substitute")]
  public bool is_substitute { get; set; }

  public DivisionTeam? division_team { get; set; }
  public Member? member { get; set; }
}
