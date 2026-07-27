import { NormalizedScoreboard, NormalizedEvent, NormalizedOdds } from '../models';

const STATUS_MAP: Record<string, 'scheduled' | 'in' | 'final' | 'postponed' | 'cancelled'> = {
  STATUS_SCHEDULED: 'scheduled',
  STATUS_IN_PROGRESS: 'in',
  STATUS_FINAL: 'final',
  STATUS_POSTPONED: 'postponed',
  STATUS_CANCELLED: 'cancelled',
  STATUS_DELAYED: 'in',
  STATUS_RAIN_DELAY: 'postponed',
};

function mapStatus(espnStatus: string): 'scheduled' | 'in' | 'final' | 'postponed' | 'cancelled' {
  return STATUS_MAP[espnStatus] || 'scheduled';
}

function extractPeriod(status: any): string | null {
  if (status.type?.shortDetail && status.type.shortDetail !== status.type.detail) {
    return status.type.shortDetail;
  }
  if (status.type?.detail) {
    return status.type.detail;
  }
  return null;
}

export function normalizeScoreboard(raw: any, leagueSlug: string, leagueAbbr: string): NormalizedScoreboard {
  const sport = raw.sports?.[0];
  const league = sport?.leagues?.[0];

  const events: NormalizedEvent[] = (sport?.events || []).map((event: any) => {
    const competition = event.competitions?.[0];
    const competitors = competition?.competitors || [];
    const homeRaw = competitors.find((c: any) => c.homeAway === 'home');
    const awayRaw = competitors.find((c: any) => c.homeAway === 'away');

    const homeTeam = homeRaw?.team || {};
    const awayTeam = awayRaw?.team || {};

    const rawOdds = competition?.odds || [];

    const odds: NormalizedOdds[] = rawOdds.map((o: any) => ({
      provider: o.provider?.name || 'unknown',
      moneylineHome: o.homeTeamOdds?.moneyLine ?? null,
      moneylineDraw: o.drawOdds?.moneyLine ?? null,
      moneylineAway: o.awayTeamOdds?.moneyLine ?? null,
      spreadHome: o.homeTeamOdds?.spreadOdds ?? null,
      spreadAway: o.awayTeamOdds?.spreadOdds ?? null,
      overUnder: o.overUnder ?? null,
      spread: o.spread ?? null,
    }));

    return {
      espnId: parseInt(event.id, 10),
      name: event.name || '',
      shortName: event.shortName || '',
      date: event.date || competition?.date || '',
      status: mapStatus(event.status?.type?.name),
      homeTeam: {
        espnId: parseInt(homeTeam.id || '0', 10),
        name: homeTeam.name || '',
        abbreviation: homeTeam.abbreviation || '',
        location: homeTeam.location || '',
        displayName: homeTeam.displayName || '',
        shortDisplayName: homeTeam.shortDisplayName || '',
        logo: homeTeam.logos?.[0]?.href || null,
        score: homeRaw?.score ? parseInt(homeRaw.score, 10) : null,
        winner: homeRaw?.winner === true,
      },
      awayTeam: {
        espnId: parseInt(awayTeam.id || '0', 10),
        name: awayTeam.name || '',
        abbreviation: awayTeam.abbreviation || '',
        location: awayTeam.location || '',
        displayName: awayTeam.displayName || '',
        shortDisplayName: awayTeam.shortDisplayName || '',
        logo: awayTeam.logos?.[0]?.href || null,
        score: awayRaw?.score ? parseInt(awayRaw.score, 10) : null,
        winner: awayRaw?.winner === true,
      },
      odds,
    };
  });

  return {
    league: {
      id: 0,
      slug: leagueSlug,
      name: league?.abbreviation || leagueAbbr,
      shortName: league?.abbreviation || leagueAbbr,
    },
    events,
  };
}
