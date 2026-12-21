using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;
using NewRevolutionLeague.Models.Enums;

namespace NewRevolutionLeague.Features.Admin.Matches.Requests;

public class UpdateMatchRequest
{
  public Guid? id_team_home { get; set; }
  public Guid? id_team_away { get; set; }

  public DateOnly? scheduled_at { get; set; }

  [EnumDataType(typeof(MatchStatus))]
  [JsonConverter(typeof(JsonStringEnumConverter<MatchStatus>))]
  public MatchStatus? status { get; set; }

  [EnumDataType(typeof(GameSide))]
  [JsonConverter(typeof(JsonStringEnumConverter<GameSide>))]
  public GameSide? forfeit_winner { get; set; }
}
