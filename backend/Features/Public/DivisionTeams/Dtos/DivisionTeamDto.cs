using NewRevolutionLeague.Features.Admin.Members.Dtos;
using NewRevolutionLeague.Features.Admin.Teams.Dtos;

namespace NewRevolutionLeague.Features.Public.DivisionTeams.Dtos;

public class DivisionTeamDto
{
  public required TeamDto team { get; set; }
  public required MemberDto manager { get; set; }
  public MemberDto? coach { get; set; }
  public List<DivisionTeamRosterDto>? division_team_roster { get; set; }
}
