export interface League {
  id: number;
  slug: string;
  name: string;
  short_name: string;
  created_at?: Date;
}

export interface Team {
  id: number;
  espn_id: number;
  league_id: number;
  name: string;
  abbreviation: string;
  logo?: string;
}

export interface EspnEvent {
  id: number;
  espn_id: number;
  league_id: number;
  home_team_id: number;
  away_team_id: number;
  home_score: number | null;
  away_score: number | null;
  status: 'scheduled' | 'in' | 'final' | 'postponed' | 'cancelled';
  period: string | null;
  start_time: Date;
  created_at?: Date;
  updated_at?: Date;
}

export interface Odds {
  id?: number;
  event_id: number;
  provider: string;
  moneyline_home: number | null;
  moneyline_draw: number | null;
  moneyline_away: number | null;
  spread_home: number | null;
  spread_away: number | null;
  over_under: number | null;
  over_under_line: number | null;
  captured_at: Date;
}

export interface NormalizedScoreboard {
  league: { id: number; slug: string; name: string; shortName: string };
  events: NormalizedEvent[];
}

export interface NormalizedEvent {
  espnId: number;
  name: string;
  shortName: string;
  date: string;
  status: string;
  homeTeam: {
    espnId: number;
    name: string;
    abbreviation: string;
    location: string;
    displayName: string;
    shortDisplayName: string;
    logo: string | null;
    score: number | null;
    winner: boolean;
  };
  awayTeam: {
    espnId: number;
    name: string;
    abbreviation: string;
    location: string;
    displayName: string;
    shortDisplayName: string;
    logo: string | null;
    score: number | null;
    winner: boolean;
  };
  odds: NormalizedOdds[];
}

export interface NormalizedOdds {
  provider: string;
  moneylineHome: number | null;
  moneylineDraw: number | null;
  moneylineAway: number | null;
  spreadHome: number | null;
  spreadAway: number | null;
  overUnder: number | null;
  spread: number | null;
}
