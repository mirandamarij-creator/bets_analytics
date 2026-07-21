import { ISportsApiClient } from '../interfaces';

export class FootballApiClient implements ISportsApiClient {
  constructor(
    private baseUrl: string,
    private apiKey: string,
    private apiHost: string,
  ) {}

  async fetchScoreboard(sport: string, league: string, date?: string): Promise<any> {
    const url = `${this.baseUrl}/football-fixtures?league=${league}${date ? `&date=${date}` : ''}`;
    console.log(`FootballApiClient: fetching ${url}`);
    const res = await fetch(url, {
      headers: {
        'x-rapidapi-key': this.apiKey,
        'x-rapidapi-host': this.apiHost,
      },
    });
    if (!res.ok) {
      throw new Error(`Football API responded with ${res.status}`);
    }
    return res.json();
  }

  async fetchEventDetail(eventId: number): Promise<any> {
    const url = `${this.baseUrl}/football-event-statistics?eventid=${eventId}`;
    console.log(`FootballApiClient: fetching event detail ${url}`);
    const res = await fetch(url, {
      headers: {
        'x-rapidapi-key': this.apiKey,
        'x-rapidapi-host': this.apiHost,
        'Content-Type': 'application/json',
      },
    });
    if (!res.ok) {
      throw new Error(`Football API responded with ${res.status}`);
    }
    return res.json();
  }
}
