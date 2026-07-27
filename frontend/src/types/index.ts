export interface League {
  id: number; slug: string; name: string; short_name: string;
}

export interface Team {
  id: number; espn_id: number; league_id: number; name: string;
  abbreviation: string; logo?: string;
}

export interface EspnEvent {
  id: number; espn_id: number; league_id: number;
  home_team_id: number; away_team_id: number;
  home_score: number | null; away_score: number | null;
  status: 'scheduled' | 'in' | 'final' | 'postponed' | 'cancelled';
  period: string | null; start_time: string;
  home_team?: Team; away_team?: Team; league?: League;
  odds?: Odds[];
  home_team_name?: string; away_team_name?: string;
  home_team_abbr?: string; away_team_abbr?: string;
  home_team_logo?: string; away_team_logo?: string;
  league_name?: string; league_short?: string;
}

export interface Odds {
  id: number; event_id: number; provider: string;
  moneyline_home: number | null; moneyline_draw: number | null;
  moneyline_away: number | null;
  spread_home: number | null; spread_away: number | null;
  over_under: number | null; over_under_line: number | null;
  captured_at: string;
}

export interface FilterState {
  league: string;
  team: string;
  date: string;
  status: string;
}
