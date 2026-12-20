export type MatchStatus = 'PENDING' | 'SCHEDULED' | 'PLAYED' | 'FORFEIT';
export type GameSide = 'HOME' | 'AWAY';

export interface ScheduleTeam {
  name: string;
  tag: string;
  logo: string | null;
}

export interface ScheduleMatch {
  id: string;
  scheduledAt: Date | null;
  status: MatchStatus;
  home: ScheduleTeam;
  away: ScheduleTeam;
  score: { homeWins: number; awayWins: number } | null;
  forfeitWinner: GameSide | null;
}

export interface ScheduleMatchday {
  id: string;
  number: number;
  startDate: Date;
  finishDate: Date;
  matches: ScheduleMatch[];
}
