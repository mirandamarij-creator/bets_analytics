export const config = {
  port: parseInt(process.env.PORT || '4000'),
  redisUrl: process.env.REDIS_URL || 'redis://redis:6379',
  databaseUrl: process.env.DATABASE_URL || 'postgresql://postgres:postgres@db:5432/bets_analytics',
  espnBaseUrl: process.env.ESPN_BASE_URL || 'https://site.api.espn.com/apis/site/v2/sports',
  cacheTtlLive: parseInt(process.env.CACHE_TTL_LIVE || '30'),
  cacheTtlHistoric: parseInt(process.env.CACHE_TTL_HISTORIC || '300'),
  rapidApiKey: process.env.RAPIDAPI_KEY || '6faac8ca26msh3e1415cd196dd5ap192212jsne9538be85741',
  rapidApiHost: process.env.RAPIDAPI_HOST || 'free-football-api-data.p.rapidapi.com',
  footballLeagues: [
    { slug: 'soccer', league: 'eng.1', name: 'Premier League', shortName: 'EPL' },
    { slug: 'soccer', league: 'esp.1', name: 'La Liga', shortName: 'La Liga' },
    { slug: 'soccer', league: 'ita.1', name: 'Serie A', shortName: 'Serie A' },
    { slug: 'soccer', league: 'ger.1', name: 'Bundesliga', shortName: 'Bundesliga' },
    { slug: 'soccer', league: 'fra.1', name: 'Ligue 1', shortName: 'Ligue 1' },
    { slug: 'soccer', league: 'uefa.champions', name: 'Champions League', shortName: 'UCL' },
  ],
};
