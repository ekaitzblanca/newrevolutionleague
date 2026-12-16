using System.ComponentModel.DataAnnotations;

namespace NewRevolutionLeague.Features.Teams.Requests;

public class CreateTeamRequest
{
  public string name { get; set; }

  public string tag { get; set; }

  public string? logo { get; set; }
}
