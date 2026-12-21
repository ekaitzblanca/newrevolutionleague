namespace NewRevolutionLeague.Features.Admin.Members.Commands;

public class CreateMemberCommand
{
  public string nickname { get; set; }
  public string discord { get; set; }
  public string? platform { get; set; }
  public string? platform_id { get; set; }
}
