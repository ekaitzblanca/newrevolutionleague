export type MatchStatus = 'PENDING' | 'SCHEDULED' | 'PLAYED' | 'FORFEIT';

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
  forfeitWinner: string | null;
}

export interface ScheduleMatchday {
  id: string;
  number: number;
  matches: ScheduleMatch[];
}
