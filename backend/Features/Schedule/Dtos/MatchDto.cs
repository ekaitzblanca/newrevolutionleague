using System.Text.Json.Serialization;
using NewRevolutionLeague.Features.Admin.Teams.Dtos;
using NewRevolutionLeague.Models.Enums;

namespace NewRevolutionLeague.Features.Schedule.Dtos;

public class MatchDto
{
  public Guid id_match { get; set; }
  public DateOnly? scheduled_at { get; set; }
  public required TeamDto team_home { get; set; }
  public required TeamDto team_away { get; set; }
  [JsonConverter(typeof(JsonStringEnumConverter<MatchStatus>))]
  public MatchStatus status { get; set; }
  [JsonConverter(typeof(JsonStringEnumConverter<GameSide>))]
  public GameSide? forfeit_winner { get; set; }
  public int? home_game_wins { get; set; }
  public int? away_game_wins { get; set; }
}
