import { IDatabase, IEventRepository } from '../interfaces';

export class EventRepository implements IEventRepository {
  constructor(private db: IDatabase) {}

  async findByEspnId(espnId: number): Promise<any | null> {
    const result = await this.db.query(
      `SELECT id, espn_id, league_id, home_team_id, away_team_id,
              home_score, away_score, status, period, start_time,
              created_at, updated_at
       FROM events WHERE espn_id = $1`,
      [espnId]
    );
    return result.rows[0] || null;
  }

  async upsertEvent(data: {
    espnId: number; leagueId: number; homeTeamId: number;
    awayTeamId: number; homeScore: number | null;
    awayScore: number | null; status: string;
    period: string | null; startTime: Date;
  }): Promise<any> {
    const result = await this.db.query(
      `INSERT INTO events (espn_id, league_id, home_team_id, away_team_id, home_score, away_score, status, period, start_time)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (espn_id) DO UPDATE SET
         home_score = EXCLUDED.home_score,
         away_score = EXCLUDED.away_score,
         status = EXCLUDED.status,
         period = EXCLUDED.period,
         start_time = EXCLUDED.start_time,
         updated_at = NOW()
       RETURNING id, espn_id, league_id, home_team_id, away_team_id,
                 home_score, away_score, status, period, start_time,
                 created_at, updated_at`,
      [data.espnId, data.leagueId, data.homeTeamId, data.awayTeamId,
       data.homeScore, data.awayScore, data.status, data.period, data.startTime]
    );
    return result.rows[0];
  }

  async listEvents(filters: {
    leagueId?: number; teamId?: number;
    dateFrom?: string; dateTo?: string; status?: string;
  }): Promise<any[]> {
    const conditions: string[] = [];
    const params: any[] = [];
    let idx = 1;

    if (filters.leagueId) {
      conditions.push(`e.league_id = $${idx++}`);
      params.push(filters.leagueId);
    }
    if (filters.teamId) {
      conditions.push(`(e.home_team_id = $${idx} OR e.away_team_id = $${idx})`);
      params.push(filters.teamId);
      idx++;
    }
    if (filters.dateFrom) {
      conditions.push(`e.start_time >= $${idx++}`);
      params.push(filters.dateFrom);
    }
    if (filters.dateTo) {
      conditions.push(`e.start_time <= $${idx++}`);
      params.push(filters.dateTo);
    }
    if (filters.status) {
      conditions.push(`e.status = $${idx++}`);
      params.push(filters.status);
    }

    const where = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';
    const sql = `SELECT e.id, e.espn_id, e.league_id, e.home_team_id, e.away_team_id,
                        e.home_score, e.away_score, e.status, e.period, e.start_time,
                        e.created_at, e.updated_at
                 FROM events e ${where} ORDER BY e.start_time DESC`;

    const result = await this.db.query(sql, params);
    return result.rows;
  }

  async getEventWithOdds(eventId: number): Promise<{ event: any; odds: any[] } | null> {
    const eventResult = await this.db.query(
      `SELECT id, espn_id, league_id, home_team_id, away_team_id,
              home_score, away_score, status, period, start_time,
              created_at, updated_at
       FROM events WHERE id = $1`,
      [eventId]
    );
    if (eventResult.rows.length === 0) return null;

    const oddsResult = await this.db.query(
      `SELECT id, event_id, provider, moneyline_home, moneyline_draw, moneyline_away,
              spread_home, spread_away, over_under, over_under_line, captured_at
       FROM odds WHERE event_id = $1 ORDER BY captured_at DESC`,
      [eventId]
    );

    return { event: eventResult.rows[0], odds: oddsResult.rows };
  }

  async upsertOdds(data: {
    eventId: number; provider: string;
    moneylineHome: number | null; moneylineDraw: number | null;
    moneylineAway: number | null; spreadHome: number | null;
    spreadAway: number | null;
    overUnder: number | null;
  }): Promise<void> {
    await this.db.query(
      `INSERT INTO odds (
         event_id, provider, moneyline_home, moneyline_draw, moneyline_away,
         spread_home, spread_away, over_under, captured_at
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())`,
      [data.eventId, data.provider, data.moneylineHome, data.moneylineDraw,
       data.moneylineAway, data.spreadHome, data.spreadAway, data.overUnder]
    );
  }
}
