import { NormalizedEvent, NormalizedOdds } from '../models';

interface TheOddsOutcome {
  name: string;
  price: number;
  point?: number;
}

interface TheOddsMarket {
  key: string;
  outcomes: TheOddsOutcome[];
}

interface TheOddsBookmaker {
  key: string;
  title: string;
  markets: TheOddsMarket[];
}

interface TheOddsEvent {
  id: string;
  commence_time: string;
  home_team: string;
  away_team: string;
  bookmakers: TheOddsBookmaker[];
}

const TEAM_ALIASES: Record<string, string> = {
  'brighton hove albion': 'brighton',
  'internazionale milano': 'inter milan',
  'inter milano': 'inter milan',
  'manchester city': 'man city',
  'manchester united': 'man united',
  'newcastle united': 'newcastle',
  'paris saint germain': 'psg',
  'tottenham hotspur': 'tottenham',
  'west ham united': 'west ham',
  'wolverhampton wanderers': 'wolves',
};

function normalizeTeamName(value: string): string {
  const normalized = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/\b(fc|cf|afc|sc|club)\b/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');

  return TEAM_ALIASES[normalized] || normalized;
}

function teamSimilarity(left: string, right: string): number {
  const a = normalizeTeamName(left);
  const b = normalizeTeamName(right);

  if (!a || !b) return 0;
  if (a === b) return 1;
  if (a.includes(b) || b.includes(a)) return 0.9;

  const leftTokens = new Set(a.split(' '));
  const rightTokens = new Set(b.split(' '));
  const intersection = [...leftTokens].filter((token) => rightTokens.has(token)).length;
  const denominator = Math.max(leftTokens.size, rightTokens.size);

  return denominator === 0 ? 0 : intersection / denominator;
}

function eventDateDistanceHours(left: string, right: string): number {
  const leftTime = Date.parse(left);
  const rightTime = Date.parse(right);
  if (Number.isNaN(leftTime) || Number.isNaN(rightTime)) return Number.POSITIVE_INFINITY;
  return Math.abs(leftTime - rightTime) / 3_600_000;
}

function findMatchingEvent(
  event: NormalizedEvent,
  oddsEvents: TheOddsEvent[],
): TheOddsEvent | null {
  let bestMatch: TheOddsEvent | null = null;
  let bestScore = 0;

  for (const candidate of oddsEvents) {
    const distance = eventDateDistanceHours(event.date, candidate.commence_time);
    if (distance > 18) continue;

    const homeScore = Math.max(
      teamSimilarity(event.homeTeam.displayName, candidate.home_team),
      teamSimilarity(event.homeTeam.name, candidate.home_team),
    );
    const awayScore = Math.max(
      teamSimilarity(event.awayTeam.displayName, candidate.away_team),
      teamSimilarity(event.awayTeam.name, candidate.away_team),
    );

    if (homeScore < 0.45 || awayScore < 0.45) continue;

    const score = homeScore + awayScore - distance / 100;
    if (score > bestScore) {
      bestScore = score;
      bestMatch = candidate;
    }
  }

  return bestMatch;
}

function getMarket(bookmaker: TheOddsBookmaker, key: string): TheOddsMarket | undefined {
  return bookmaker.markets.find((market) => market.key === key);
}

function findTeamOutcome(
  outcomes: TheOddsOutcome[],
  teamName: string,
): TheOddsOutcome | undefined {
  return outcomes.find((outcome) => teamSimilarity(outcome.name, teamName) >= 0.75);
}

function normalizeBookmaker(
  bookmaker: TheOddsBookmaker,
  match: TheOddsEvent,
): NormalizedOdds | null {
  const h2h = getMarket(bookmaker, 'h2h');
  const spreads = getMarket(bookmaker, 'spreads');
  const totals = getMarket(bookmaker, 'totals');

  const homeMoneyline = h2h ? findTeamOutcome(h2h.outcomes, match.home_team) : undefined;
  const awayMoneyline = h2h ? findTeamOutcome(h2h.outcomes, match.away_team) : undefined;
  const drawMoneyline = h2h?.outcomes.find((outcome) =>
    /^(draw|tie)$/i.test(outcome.name.trim()),
  );

  const homeSpread = spreads ? findTeamOutcome(spreads.outcomes, match.home_team) : undefined;
  const awaySpread = spreads ? findTeamOutcome(spreads.outcomes, match.away_team) : undefined;
  const over = totals?.outcomes.find((outcome) => outcome.name.toLowerCase() === 'over');
  const under = totals?.outcomes.find((outcome) => outcome.name.toLowerCase() === 'under');

  const normalized: NormalizedOdds = {
    provider: `The Odds API · ${bookmaker.title}`,
    moneylineHome: homeMoneyline?.price ?? null,
    moneylineDraw: drawMoneyline?.price ?? null,
    moneylineAway: awayMoneyline?.price ?? null,
    spreadHome: homeSpread?.price ?? null,
    spreadAway: awaySpread?.price ?? null,
    overUnder: over?.point ?? under?.point ?? null,
    spread: homeSpread?.point ?? null,
  };

  const values = [
    normalized.moneylineHome,
    normalized.moneylineDraw,
    normalized.moneylineAway,
    normalized.spreadHome,
    normalized.spreadAway,
    normalized.overUnder,
  ];

  return values.some((value) => value !== null) ? normalized : null;
}

export function mergeTheOddsApiOdds(
  events: NormalizedEvent[],
  rawOddsEvents: any[],
): NormalizedEvent[] {
  const oddsEvents = rawOddsEvents as TheOddsEvent[];

  return events.map((event) => {
    const match = findMatchingEvent(event, oddsEvents);
    if (!match) return event;

    const providerOdds = (match.bookmakers || [])
      .map((bookmaker) => normalizeBookmaker(bookmaker, match))
      .filter((odds): odds is NormalizedOdds => odds !== null);

    const existingProviders = new Set(event.odds.map((odds) => odds.provider));
    const uniqueProviderOdds = providerOdds.filter((odds) => !existingProviders.has(odds.provider));

    return {
      ...event,
      odds: [...event.odds, ...uniqueProviderOdds],
    };
  });
}
