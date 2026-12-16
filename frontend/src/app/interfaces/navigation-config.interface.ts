export interface NavigationConfig {
  seasons: readonly NavigationSeason[];
}

export interface NavigationSeason {
  id: string;
  number: number;
  divisions: readonly NavigationDivision[];
}

export interface NavigationDivision {
  id: string;
  number: number;
}