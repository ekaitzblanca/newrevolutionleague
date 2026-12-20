using NewRevolutionLeague.Models.Enums;

namespace NewRevolutionLeague.Common;

internal static class SeriesScore
{
  public static (int HomeWins, int AwayWins)? Calculate(
    IEnumerable<IEnumerable<(GameSide Side, int? Goals)>> games)
  {
    int homeWins = 0;
    int awayWins = 0;

    foreach (var game in games)
    {
      var homeGoals = game.Where(player => player.Side == GameSide.HOME).Select(player => player.Goals).ToList();
      var awayGoals = game.Where(player => player.Side == GameSide.AWAY).Select(player => player.Goals).ToList();
      if (homeGoals.Count == 0 || awayGoals.Count == 0
        || homeGoals.Any(goals => goals is null) || awayGoals.Any(goals => goals is null))
        return null;

      int? homeTotal = homeGoals.Sum();
      int? awayTotal = awayGoals.Sum();
      if (homeTotal > awayTotal) homeWins++;
      else if (awayTotal > homeTotal) awayWins++;
      else return null;
    }

    return homeWins == awayWins ? null : (homeWins, awayWins);
  }
}
