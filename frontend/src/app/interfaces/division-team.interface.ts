export interface DivisionTeam {
  id: string;
  name: string;
  tag: string;
  logo: string | null;
  manager: string;
  coach: string | null;
  roster: readonly DivisionRosterMember[];
}

export interface DivisionRosterMember {
  id: string;
  nickname: string;
  isCaptain: boolean;
  isSubstitute: boolean;
  hasLeft: boolean;
}
