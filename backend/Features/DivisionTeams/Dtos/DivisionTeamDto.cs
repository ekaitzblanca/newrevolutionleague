using NewRevolutionLeague.Features.Members.Dtos;
using NewRevolutionLeague.Features.Teams.Dtos;

namespace NewRevolutionLeague.Features.DivisionTeams.Dtos;

public class DivisionTeamDto
{
  public required TeamDto team { get; set; }
  public required MemberDto manager { get; set; }
  public MemberDto? coach { get; set; }
  public List<DivisionTeamRosterDto>? division_team_roster { get; set; }
}
