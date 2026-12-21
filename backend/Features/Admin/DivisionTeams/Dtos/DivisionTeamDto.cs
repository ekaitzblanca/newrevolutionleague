using NewRevolutionLeague.Features.Admin.Members.Dtos;
using NewRevolutionLeague.Features.Admin.Teams.Dtos;

namespace NewRevolutionLeague.Features.Admin.DivisionTeams.Dtos
{
  public class DivisionTeamDto
  {
    public TeamDto team { get; set; }
    public MemberDto manager { get; set; }
    public MemberDto? coach { get; set; }
  }
}
