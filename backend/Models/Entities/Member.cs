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

  public List<DivisionTeam>? managed_division_teams { get; set; }
  public List<DivisionTeam>? coached_division_teams { get; set; }
  public List<DivisionTeamRoster>? division_team_roster { get; set; }
  public List<GamePlayer>? game_players { get; set; }
}
