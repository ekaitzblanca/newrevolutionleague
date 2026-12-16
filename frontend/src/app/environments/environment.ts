const apiUrl = 'https://newrevolutionleague.onrender.com';

export const environment = {
  apiUrl,
  apiMembers: `${apiUrl}/Members`,
  apiTeams: `${apiUrl}/Teams`,
  apiSeasons: `${apiUrl}/Seasons`,
  apiDivisions: `${apiUrl}/Divisions`,
} as const;
