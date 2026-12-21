using NewRevolutionLeague.Features.Admin.Members.Dtos;

namespace NewRevolutionLeague.Features.Public.DivisionTeams.Dtos;

public class DivisionTeamRosterDto
{
  public required MemberDto member { get; set; }
  public bool is_captain { get; set; }
  public bool is_substitute { get; set; }
}
