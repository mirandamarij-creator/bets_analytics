import { Pool } from 'pg';

export async function runMigrations(pool: Pool): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS leagues (
      id SERIAL PRIMARY KEY,
      slug VARCHAR(50) UNIQUE NOT NULL,
      name VARCHAR(100) NOT NULL,
      short_name VARCHAR(50) NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS teams (
      id SERIAL PRIMARY KEY,
      espn_id INTEGER NOT NULL,
      league_id INTEGER NOT NULL REFERENCES leagues(id) ON DELETE CASCADE,
      name VARCHAR(200) NOT NULL,
      abbreviation VARCHAR(10) NOT NULL,
      logo VARCHAR(500),
      UNIQUE(espn_id, league_id)
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS events (
      id SERIAL PRIMARY KEY,
      espn_id INTEGER UNIQUE NOT NULL,
      league_id INTEGER NOT NULL REFERENCES leagues(id) ON DELETE CASCADE,
      home_team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
      away_team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
      home_score INTEGER,
      away_score INTEGER,
      status VARCHAR(20) NOT NULL DEFAULT 'scheduled',
      period VARCHAR(50),
      start_time TIMESTAMP NOT NULL,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS odds (
      id SERIAL PRIMARY KEY,
      event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      provider VARCHAR(100) NOT NULL,
      moneyline_home INTEGER,
      moneyline_draw INTEGER,
      moneyline_away INTEGER,
      spread_home NUMERIC(5,2),
      spread_away NUMERIC(5,2),
      over_under NUMERIC(5,2),
      over_under_line NUMERIC(5,2),
      captured_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`ALTER TABLE odds ADD COLUMN IF NOT EXISTS moneyline_draw INTEGER;`);

  await pool.query(`CREATE INDEX IF NOT EXISTS idx_events_league_id ON events(league_id);`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_events_status ON events(status);`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_events_start_time ON events(start_time);`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_odds_event_id ON odds(event_id);`);
}
