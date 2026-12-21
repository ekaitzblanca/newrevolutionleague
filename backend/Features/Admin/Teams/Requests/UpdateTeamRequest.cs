using System.ComponentModel.DataAnnotations;

namespace NewRevolutionLeague.Features.Admin.Teams.Requests;

public class UpdateTeamRequest
{
  [MinLength(1)]
  [RegularExpression(@"\s*\S[\s\S]*")]
  public string? name { get; set; }

  [MinLength(1)]
  [RegularExpression(@"\s*\S[\s\S]*")]
  public string? tag { get; set; }

  public string? logo { get; set; }
}
