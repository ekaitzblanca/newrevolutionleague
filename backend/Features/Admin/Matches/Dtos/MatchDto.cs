using System.Text.Json.Serialization;
using NewRevolutionLeague.Features.Admin.Teams.Dtos;
using NewRevolutionLeague.Models.Enums;

namespace NewRevolutionLeague.Features.Admin.Matches.Dtos;

public class MatchDto
{
  public Guid id_match { get; set; }
  public Guid id_matchday { get; set; }
  public TeamDto team_home { get; set; }
  public TeamDto team_away { get; set; }
  public DateOnly? scheduled_at { get; set; }
  [JsonConverter(typeof(JsonStringEnumConverter<MatchStatus>))]
  public MatchStatus status { get; set; }
  [JsonConverter(typeof(JsonStringEnumConverter<GameSide>))]
  public GameSide? forfeit_winner { get; set; }
}
