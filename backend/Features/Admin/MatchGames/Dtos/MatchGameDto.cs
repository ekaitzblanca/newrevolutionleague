namespace NewRevolutionLeague.Features.Admin.MatchGames.Dtos;

public class MatchGameDto
{
  public Guid id_match_game { get; set; }
  public Guid id_match { get; set; }
  public int game_number { get; set; }
}
