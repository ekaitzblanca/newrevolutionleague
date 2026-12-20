const apiUrl = 'http://localhost:5199';

export const environment = {
  apiUrl,
  apiMembers: `${apiUrl}/Member`,
  apiSeasons: `${apiUrl}/Season`,
  apiDivisionTeams: `${apiUrl}/DivisionTeam`,
  apiSchedule: `${apiUrl}/Schedule`,
  apiStandings: `${apiUrl}/Standing`,
} as const;
