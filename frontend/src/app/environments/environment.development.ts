const apiUrl = 'http://localhost:5199';

export const environment = {
  apiUrl,
  apiMembers: `${apiUrl}/Members`,
  apiTeams: `${apiUrl}/Teams`,
  apiSeasons: `${apiUrl}/Seasons`,
  apiDivisions: `${apiUrl}/Divisions`,
} as const;
