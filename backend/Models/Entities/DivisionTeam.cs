using System.ComponentModel.DataAnnotations.Schema;

namespace NewRevolutionLeague.Models.Entities;

[Table("division_teams")]
public class DivisionTeam
{
  [Column("id_division")]
  public Guid id_division { get; set; }

  [Column("id_team")]
  public Guid id_team { get; set; }

  [Column("manager")]
  public Guid manager { get; set; }

  [Column("coach")]
  public Guid? coach { get; set; }

  public Division? division { get; set; }
  public Team? team { get; set; }
  public Member? manager_member { get; set; }
  public Member? coach_member { get; set; }

  public List<DivisionTeamRoster>? division_team_roster { get; set; }
}