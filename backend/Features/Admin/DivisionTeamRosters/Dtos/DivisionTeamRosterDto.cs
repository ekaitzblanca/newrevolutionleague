using NewRevolutionLeague.Features.Admin.Members.Dtos;

namespace NewRevolutionLeague.Features.Admin.DivisionTeamRosters.Dtos
{
  public class DivisionTeamRosterDto
  {
    public MemberDto member { get; set; }
    public bool is_captain { get; set; }
    public bool is_substitute { get; set; }
  }
}
