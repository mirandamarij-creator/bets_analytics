export interface ICacheService {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttlSeconds: number): Promise<void>;
  del(pattern: string): Promise<void>;
}

export interface IDatabase {
  query<T = any>(sql: string, params?: any[]): Promise<{ rows: T[] }>;
}

export interface ISportsApiClient {
  fetchScoreboard(sport: string, league: string, date?: string): Promise<any>;
}

export interface IOddsApiClient {
  fetchOdds(sportKey: string): Promise<any[]>;
}

export interface ILeagueRepository {
  findLeagueBySlug(slug: string): Promise<any | null>;
  upsertLeague(data: { slug: string; name: string; shortName: string }): Promise<any>;
  findAllLeagues(): Promise<any[]>;
  findTeamsByLeague(leagueId: number): Promise<any[]>;
  upsertTeam(data: {
    espnId: number; leagueId: number; name: string;
    abbreviation: string; logo: string | null;
  }): Promise<any>;
}

export interface IEventRepository {
  findByEspnId(espnId: number): Promise<any | null>;
  upsertEvent(data: {
    espnId: number; leagueId: number; homeTeamId: number;
    awayTeamId: number; homeScore: number | null;
    awayScore: number | null; status: string;
    period: string | null; startTime: Date;
  }): Promise<any>;
  listEvents(filters: {
    leagueId?: number; teamId?: number;
    dateFrom?: string; dateTo?: string; status?: string;
  }): Promise<any[]>;
  getEventWithOdds(eventId: number): Promise<{ event: any; odds: any[] } | null>;
  upsertOdds(data: {
    eventId: number; provider: string;
    moneylineHome: number | null; moneylineDraw: number | null;
    moneylineAway: number | null; spreadHome: number | null;
    spreadAway: number | null; overUnder: number | null;
  }): Promise<void>;
}

export interface IScoreboardService {
  getScoreboard(sport: string, league: string, date?: string): Promise<any>;
  getEventDetail(espnId: number): Promise<{ event: any; odds: any[] } | null>;
}
