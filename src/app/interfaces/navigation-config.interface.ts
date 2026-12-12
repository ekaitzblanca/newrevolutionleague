export interface NavigationConfig {
  seasons: readonly NavigationSeason[];
}

export interface NavigationSeason {
  number: number;
  divisions: readonly NavigationDivision[];
}

export interface NavigationDivision {
  number: number;
}