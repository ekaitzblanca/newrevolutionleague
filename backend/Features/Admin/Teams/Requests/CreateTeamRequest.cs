using System.ComponentModel.DataAnnotations;

namespace NewRevolutionLeague.Features.Admin.Teams.Requests;

public class CreateTeamRequest
{
  [Required]
  public string name { get; set; } = string.Empty;

  [Required]
  public string tag { get; set; } = string.Empty;

  public string? logo { get; set; }
}
