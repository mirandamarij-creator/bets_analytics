import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config';
import { DbService } from './services/db.service';
import { CacheService } from './services/cache.service';
import { EspnApiClient } from './clients/espn-api.client';
import { FootballApiClient } from './clients/football-api.client';
import { TheOddsApiClient } from './clients/the-odds-api.client';
import { LeagueRepository } from './repositories/league.repository';
import { EventRepository } from './repositories/event.repository';
import { EspnService } from './services/espn.service';
import { createScoreboardController } from './controllers/scoreboard.controller';
import { createEventController } from './controllers/event.controller';
import { createLeagueController } from './controllers/league.controller';
import { createRouter } from './routes';
import { errorHandler } from './middleware/errorHandler';

async function main() {
  const app = express();

  app.use(cors());
  app.use(helmet());
  app.use(express.json());

  const db = new DbService(config.databaseUrl);
  const cache = new CacheService(config.redisUrl);
  const apiClient = new EspnApiClient(config.espnBaseUrl);
  const footballApiClient = new FootballApiClient(
    `https://${config.rapidApiHost}`,
    config.rapidApiKey,
    config.rapidApiHost,
  );
  const oddsApiClient = config.theOddsApiKey
    ? new TheOddsApiClient(
        config.theOddsApiBaseUrl,
        config.theOddsApiKey,
        config.theOddsApiRegions,
        config.theOddsApiMarkets,
      )
    : undefined;

  await db.init();

  const leagueRepo = new LeagueRepository(db);
  const eventRepo = new EventRepository(db);
  const espnService = new EspnService(
    cache,
    leagueRepo,
    eventRepo,
    apiClient,
    footballApiClient,
    oddsApiClient,
  );

  const leagueController = createLeagueController(leagueRepo);
  const router = createRouter(
    createScoreboardController(espnService),
    createEventController(espnService),
    leagueController.listLeagues,
    leagueController.getTeams,
  );

  app.use('/api', router);
  app.use(errorHandler);

  app.listen(config.port, () => {
    console.log(`Server started on port ${config.port}`);
    console.log(`Supported leagues: ${config.footballLeagues.map((l) => `${l.shortName} (${l.league})`).join(', ')}`);
    console.log(`The Odds API: ${oddsApiClient ? 'enabled' : 'disabled'}`);
  });
}

main().catch((err) => {
  console.error('Failed to start server', err);
  process.exit(1);
});
