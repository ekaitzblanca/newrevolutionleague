using System.Text.Json.Serialization;
using NewRevolutionLeague.Features.Admin.Members.Dtos;
using NewRevolutionLeague.Models.Enums;

namespace NewRevolutionLeague.Features.Admin.GamePlayers.Dtos;

public class GamePlayerDto
{
  public Guid id_match_game { get; set; }
  public required MemberDto member { get; set; }
  [JsonConverter(typeof(JsonStringEnumConverter<GameSide>))]
  public GameSide side { get; set; }
  public int? score { get; set; }
  public int? goals { get; set; }
  public int? assists { get; set; }
  public int? saves { get; set; }
  public int? shots { get; set; }
  public int? demolitions { get; set; }
}
