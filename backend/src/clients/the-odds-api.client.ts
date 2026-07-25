import { IOddsApiClient } from '../interfaces';

export class TheOddsApiClient implements IOddsApiClient {
  constructor(
    private baseUrl: string,
    private apiKey: string,
    private regions: string,
    private markets: string,
  ) {}

  async fetchOdds(sportKey: string): Promise<any[]> {
    if (!this.apiKey) return [];

    const params = new URLSearchParams({
      apiKey: this.apiKey,
      regions: this.regions,
      markets: this.markets,
      oddsFormat: 'american',
      dateFormat: 'iso',
    });

    const url = `${this.baseUrl}/v4/sports/${encodeURIComponent(sportKey)}/odds?${params.toString()}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`The Odds API responded with ${response.status}`);
    }

    const payload: unknown = await response.json();
    if (!Array.isArray(payload)) {
      throw new Error('The Odds API returned an unexpected response');
    }

    return payload;
  }
}
