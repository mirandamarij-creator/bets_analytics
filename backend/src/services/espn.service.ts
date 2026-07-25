import {
  ICacheService,
  IEventRepository,
  ILeagueRepository,
  IOddsApiClient,
  IScoreboardService,
  ISportsApiClient,
} from '../interfaces';
import { config } from '../config';
import { normalizeScoreboard } from '../utils/normalizer';
import { mergeTheOddsApiOdds } from '../utils/odds-normalizer';
import { scoreboardCacheKey, eventCacheKey } from './cache.service';

export class EspnService implements IScoreboardService {
  constructor(
    private cache: ICacheService,
    private leagueRepo: ILeagueRepository,
    private eventRepo: IEventRepository,
    private espnClient: ISportsApiClient,
    private footballClient?: ISportsApiClient,
    private oddsClient?: IOddsApiClient,
  ) {}

  async getScoreboard(sport: string, league: string, date?: string): Promise<any> {
    const cacheKey = scoreboardCacheKey(sport, league, date);
    const cached = await this.cache.get<any>(cacheKey);
    if (cached) {
      console.log(`EspnService: returning cached scoreboard for ${sport}/${league}`);
      return cached;
    }

    console.log(`EspnService: cache MISS for ${sport}/${league}, fetching from ESPN...`);

    let raw: any;
    try {
      raw = await this.espnClient.fetchScoreboard(sport, league, date);
    } catch (err) {
      console.error('EspnService: ESPN fetch failed, trying stale cache...', err);
      const stale = await this.cache.get<any>(cacheKey);
      if (stale) {
        console.log('EspnService: returning stale cache');
        return stale;
      }
      throw err;
    }

    const normalized = normalizeScoreboard(raw, sport, league);
    const leagueConfig = config.footballLeagues.find((item) => item.league === league);

    if (this.oddsClient && leagueConfig?.oddsSportKey) {
      try {
        const externalOdds = await this.getTheOddsApiData(leagueConfig.oddsSportKey);
        normalized.events = mergeTheOddsApiOdds(normalized.events, externalOdds);
      } catch (oddsError) {
        console.error(
          `EspnService: The Odds API enrichment failed for ${leagueConfig.oddsSportKey}`,
          oddsError,
        );
      }
    }

    try {
      const leagueRecord = await this.leagueRepo.upsertLeague({
        slug: sport,
        name: league,
        shortName: league,
      });

      normalized.league.id = leagueRecord.id;

      for (const event of normalized.events) {
        const homeTeam = await this.leagueRepo.upsertTeam({
          espnId: event.homeTeam.espnId,
          leagueId: leagueRecord.id,
          name: event.homeTeam.displayName || event.homeTeam.name,
          abbreviation: event.homeTeam.abbreviation,
          logo: event.homeTeam.logo,
        });

        const awayTeam = await this.leagueRepo.upsertTeam({
          espnId: event.awayTeam.espnId,
          leagueId: leagueRecord.id,
          name: event.awayTeam.displayName || event.awayTeam.name,
          abbreviation: event.awayTeam.abbreviation,
          logo: event.awayTeam.logo,
        });

        const eventRecord = await this.eventRepo.upsertEvent({
          espnId: event.espnId,
          leagueId: leagueRecord.id,
          homeTeamId: homeTeam.id,
          awayTeamId: awayTeam.id,
          homeScore: event.homeTeam.score,
          awayScore: event.awayTeam.score,
          status: event.status,
          period: null,
          startTime: new Date(event.date),
        });

        for (const odds of event.odds) {
          await this.eventRepo.upsertOdds({
            eventId: eventRecord.id,
            provider: odds.provider,
            moneylineHome: odds.moneylineHome,
            moneylineDraw: odds.moneylineDraw,
            moneylineAway: odds.moneylineAway,
            spreadHome: odds.spreadHome,
            spreadAway: odds.spreadAway,
            overUnder: odds.overUnder,
          });
        }
      }

      console.log(`EspnService: persisted ${normalized.events.length} events for ${sport}/${league}`);
    } catch (dbErr) {
      console.error('EspnService: DB persistence error (serving live data anyway)', dbErr);
    }

    const ttl = this.isLive(normalized) ? config.cacheTtlLive : config.cacheTtlHistoric;
    await this.cache.set(cacheKey, normalized, ttl);

    return normalized;
  }

  async getEventDetail(espnId: number): Promise<{ event: any; odds: any[] } | null> {
    const cacheKey = eventCacheKey(espnId);
    const cached = await this.cache.get<{ event: any; odds: any[] }>(cacheKey);
    if (cached) return cached;

    const event = await this.eventRepo.findByEspnId(espnId);
    if (!event) return null;

    const detail = await this.eventRepo.getEventWithOdds(event.id);
    if (!detail) return null;

    await this.cache.set(cacheKey, detail, config.cacheTtlHistoric);

    return detail;
  }

  private async getTheOddsApiData(sportKey: string): Promise<any[]> {
    if (!this.oddsClient) return [];

    const cacheKey = [
      'odds',
      'the-odds-api',
      sportKey,
      config.theOddsApiRegions,
      config.theOddsApiMarkets,
    ].join(':');

    const cached = await this.cache.get<any[]>(cacheKey);
    if (cached) return cached;

    const odds = await this.oddsClient.fetchOdds(sportKey);
    await this.cache.set(cacheKey, odds, config.theOddsApiCacheTtl);
    return odds;
  }

  private isLive(normalized: any): boolean {
    return normalized.events.some((e: any) => e.status === 'in' || e.status === 'scheduled');
  }
}
