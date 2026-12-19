const apiUrl = 'http://localhost:5199';

export const environment = {
  apiUrl,
  apiMembers: `${apiUrl}/Members`,
  apiSeasons: `${apiUrl}/Seasons`,
  apiDivisions: `${apiUrl}/Divisions`,
} as const;
