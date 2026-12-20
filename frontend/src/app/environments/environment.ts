const apiUrl = 'https://newrevolutionleague.onrender.com';

export const environment = {
  apiUrl,
  apiMembers: `${apiUrl}/Member`,
  apiSeasons: `${apiUrl}/Season`,
  apiDivisionTeams: `${apiUrl}/DivisionTeam`,
  apiSchedule: `${apiUrl}/Schedule`,
  apiStandings: `${apiUrl}/Standing`,
} as const;
