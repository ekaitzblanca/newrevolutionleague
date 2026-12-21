using NewRevolutionLeague.Features.Members.Dtos;

namespace NewRevolutionLeague.Features.DivisionTeams.Dtos;

public class DivisionTeamRosterDto
{
  public required MemberDto member { get; set; }
  public bool is_captain { get; set; }
  public bool is_substitute { get; set; }
}
