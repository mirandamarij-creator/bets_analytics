import type { EspnEvent, League, Team } from '@/types';

const API_BASE = '/api';

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`API error: ${res.status} ${res.statusText}`);
  return res.json();
}

function toEspnEvent(raw: any): EspnEvent {
  return {
    id: raw.espnId ?? raw.id,
    espn_id: raw.espnId ?? raw.espn_id,
    league_id: raw.leagueId ?? raw.league_id,
    home_team_id: raw.homeTeam?.espnId ?? raw.home_team_id,
    away_team_id: raw.awayTeam?.espnId ?? raw.away_team_id,
    home_score: raw.homeTeam?.score ?? raw.home_score ?? null,
    away_score: raw.awayTeam?.score ?? raw.away_score ?? null,
    status: raw.status,
    period: raw.period ?? null,
    start_time: raw.date ?? raw.start_time,
    home_team_name: raw.homeTeam?.displayName ?? raw.home_team_name,
    away_team_name: raw.awayTeam?.displayName ?? raw.away_team_name,
    home_team_abbr: raw.homeTeam?.abbreviation ?? raw.home_team_abbr,
    away_team_abbr: raw.awayTeam?.abbreviation ?? raw.away_team_abbr,
    home_team_logo: raw.homeTeam?.logo ?? raw.home_team_logo,
    away_team_logo: raw.awayTeam?.logo ?? raw.away_team_logo,
    odds: (raw.odds || []).map((o: any) => ({
      id: o.id ?? 0,
      event_id: o.event_id ?? raw.espnId ?? raw.id,
      provider: o.provider,
      moneyline_home: o.moneylineHome ?? o.moneyline_home ?? null,
      moneyline_draw: o.moneylineDraw ?? o.moneyline_draw ?? null,
      moneyline_away: o.moneylineAway ?? o.moneyline_away ?? null,
      spread_home: o.spreadHome ?? o.spread_home ?? null,
      spread_away: o.spreadAway ?? o.spread_away ?? null,
      over_under: o.overUnder ?? o.over_under ?? null,
      over_under_line: o.overUnderLine ?? o.over_under_line ?? null,
      captured_at: o.captured_at ?? raw.date ?? '',
    })),
  };
}

export async function getScoreboard(params: {
  league?: string;
  date?: string;
  status?: string;
  team?: string;
}): Promise<{ events: EspnEvent[] }> {
  const search = new URLSearchParams();
  if (params.league) search.set('league', params.league);
  if (params.date) search.set('date', params.date);
  if (params.status) search.set('status', params.status);
  if (params.team) search.set('team', params.team);
  const qs = search.toString();
  const data = await fetchJson<{ league: any; events: any[] }>(`${API_BASE}/scoreboard${qs ? `?${qs}` : ''}`);
  return { events: data.events.map(toEspnEvent) };
}

export async function getEventDetail(id: string): Promise<EspnEvent> {
  const data = await fetchJson<{ event: any; odds: any[] }>(`${API_BASE}/events/${id}`);
  const event = toEspnEvent(data.event);
  if (data.odds && data.odds.length > 0) {
    event.odds = data.odds.map((o: any) => ({
      id: o.id,
      event_id: o.event_id,
      provider: o.provider,
      moneyline_home: o.moneyline_home ?? null,
      moneyline_draw: o.moneyline_draw ?? null,
      moneyline_away: o.moneyline_away ?? null,
      spread_home: o.spread_home ?? null,
      spread_away: o.spread_away ?? null,
      over_under: o.over_under ?? null,
      over_under_line: o.over_under_line ?? null,
      captured_at: o.captured_at ?? '',
    }));
  }
  return event;
}

export async function getLeagues(): Promise<League[]> {
  return fetchJson<League[]>(`${API_BASE}/leagues`);
}

export async function getTeams(leagueSlug: string): Promise<Team[]> {
  return fetchJson<Team[]>(`${API_BASE}/leagues/${leagueSlug}/teams`);
}
