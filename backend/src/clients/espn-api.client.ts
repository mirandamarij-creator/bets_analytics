import { ISportsApiClient } from '../interfaces';

export class EspnApiClient implements ISportsApiClient {
  constructor(private baseUrl: string) {}

  async fetchScoreboard(sport: string, league: string, date?: string): Promise<any> {
    const url = `${this.baseUrl}/${sport}/${league}/scoreboard${date ? `?dates=${date}` : ''}`;
    console.log(`EspnApiClient: fetching ${url}`);
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`ESPN API responded with ${res.status}`);
    }
    return res.json();
  }

  async fetchEventDetail(eventId: number, sport: string, league: string): Promise<any> {
    const url = `${this.baseUrl}/${sport}/${league}/scoreboard?event=${eventId}`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`ESPN API responded with ${res.status}`);
    }
    return res.json();
  }
}
