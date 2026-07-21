import { Pool } from 'pg';
import { IDatabase } from '../interfaces';
import { runMigrations } from '../db/migrator';

export class DbService implements IDatabase {
  private pool: Pool;

  constructor(databaseUrl: string) {
    this.pool = new Pool({ connectionString: databaseUrl });
    this.pool.on('error', (err) => console.error('DbService: pool error', err));
  }

  async query<T = any>(sql: string, params?: any[]): Promise<{ rows: T[] }> {
    const result = await this.pool.query(sql, params);
    return { rows: result.rows as T[] };
  }

  getPool(): Pool {
    return this.pool;
  }

  async init(): Promise<void> {
    console.log('DbService: initializing database schema...');
    await runMigrations(this.pool);
    console.log('DbService: schema initialized successfully');
  }
}
