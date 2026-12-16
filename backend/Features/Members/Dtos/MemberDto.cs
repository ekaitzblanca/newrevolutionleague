namespace NewRevolutionLeague.Features.Members.Dtos;

public class MemberDto
{
  public Guid id_member { get; set; }
  public string nickname { get; set; }
  public string discord { get; set; }
  public string? platform { get; set; }
  public string? platform_id { get; set; }
}
