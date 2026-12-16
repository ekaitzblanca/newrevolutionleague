using System.ComponentModel.DataAnnotations;

namespace NewRevolutionLeague.Features.Members.Requests;

public class UpdateMemberRequest
{
  public string? nickname { get; set; }
  public string? discord { get; set; }
  public string? platform { get; set; }
  public string? platform_id { get; set; }
}
