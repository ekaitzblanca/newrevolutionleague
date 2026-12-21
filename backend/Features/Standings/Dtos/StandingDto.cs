using NewRevolutionLeague.Features.Admin.Teams.Dtos;

namespace NewRevolutionLeague.Features.Standings.Dtos;

public class StandingDto(TeamDto team)
{
  public TeamDto team { get; } = team;
  public int position { get; internal set; }
  public int series_won { get; internal set; }
  public int series_lost { get; internal set; }
  public int games_won { get; internal set; }
  public int games_lost { get; internal set; }
  public int game_difference => games_won - games_lost;
}
