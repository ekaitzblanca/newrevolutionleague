namespace NewRevolutionLeague.Features.Admin.Teams.Dtos;

public class TeamDto
{
  public Guid id_team { get; set; }
  public string name { get; set; }
  public string tag { get; set; }
  public string? logo { get; set; }
}
