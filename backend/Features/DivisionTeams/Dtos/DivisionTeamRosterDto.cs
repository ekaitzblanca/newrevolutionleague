using NewRevolutionLeague.Features.Members.Dtos;

namespace NewRevolutionLeague.Features.DivisionTeams.Dtos;

public class DivisionTeamRosterDto
{
  public required MemberDto member { get; set; }
  public DateOnly joined_on { get; set; }
  public DateOnly? left_on { get; set; }
  public bool is_captain { get; set; }
  public bool is_substitute { get; set; }
}
