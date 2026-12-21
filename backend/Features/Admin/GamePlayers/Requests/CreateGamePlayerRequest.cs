using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;
using NewRevolutionLeague.Models.Enums;

namespace NewRevolutionLeague.Features.Admin.GamePlayers.Requests;

public class CreateGamePlayerRequest
{
  [JsonRequired]
  [EnumDataType(typeof(GameSide))]
  [JsonConverter(typeof(JsonStringEnumConverter<GameSide>))]
  public GameSide side { get; set; }
  public int? score { get; set; }
  public int? goals { get; set; }
  public int? assists { get; set; }
  public int? saves { get; set; }
  public int? shots { get; set; }
  public int? demolitions { get; set; }
}
