import { IDatabase, ILeagueRepository } from '../interfaces';

export class LeagueRepository implements ILeagueRepository {
  constructor(private db: IDatabase) {}

  async findLeagueBySlug(slug: string): Promise<any | null> {
    const result = await this.db.query(
      'SELECT id, slug, name, short_name, created_at FROM leagues WHERE slug = $1',
      [slug]
    );
    return result.rows[0] || null;
  }

  async upsertLeague(data: { slug: string; name: string; shortName: string }): Promise<any> {
    const result = await this.db.query(
      `INSERT INTO leagues (slug, name, short_name)
       VALUES ($1, $2, $3)
       ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, short_name = EXCLUDED.short_name
       RETURNING id, slug, name, short_name, created_at`,
      [data.slug, data.name, data.shortName]
    );
    return result.rows[0];
  }

  async upsertTeam(data: {
    espnId: number; leagueId: number; name: string;
    abbreviation: string; logo: string | null;
  }): Promise<any> {
    const result = await this.db.query(
      `INSERT INTO teams (espn_id, league_id, name, abbreviation, logo)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (espn_id, league_id) DO UPDATE SET
         name = EXCLUDED.name,
         abbreviation = EXCLUDED.abbreviation,
         logo = COALESCE(EXCLUDED.logo, teams.logo)
       RETURNING id, espn_id, league_id, name, abbreviation, logo`,
      [data.espnId, data.leagueId, data.name, data.abbreviation, data.logo]
    );
    return result.rows[0];
  }

  async findAllLeagues(): Promise<any[]> {
    const result = await this.db.query(
      'SELECT id, slug, name, short_name, created_at FROM leagues ORDER BY name'
    );
    return result.rows;
  }

  async findTeamsByLeague(leagueId: number): Promise<any[]> {
    const result = await this.db.query(
      'SELECT id, espn_id, league_id, name, abbreviation, logo FROM teams WHERE league_id = $1 ORDER BY name',
      [leagueId]
    );
    return result.rows;
  }
}
