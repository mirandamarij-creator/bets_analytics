import type { EspnEvent } from '@/types';

export interface InvestmentRecommendation {
  type: 'moneyline' | 'spread' | 'over_under';
  selection: string;
  confidence: 'high' | 'medium' | 'low';
  suggested_amount: number;
  rationale: string;
}

export function calculateInvestment(event: EspnEvent): InvestmentRecommendation[] {
  const recommendations: InvestmentRecommendation[] = [];

  if (!event.odds || event.odds.length === 0) return recommendations;

  const odd = event.odds[0];

  if (odd.moneyline_home !== null && odd.moneyline_home !== undefined) {
    if (odd.moneyline_home > 200) {
      recommendations.push({
        type: 'moneyline',
        selection: `${event.home_team_name || 'Local'} Moneyline`,
        confidence: 'medium',
        suggested_amount: 5,
        rationale: `Valor en odds positivas (+${odd.moneyline_home}) para el local`,
      });
    } else if (odd.moneyline_home < -200) {
      recommendations.push({
        type: 'moneyline',
        selection: `${event.home_team_name || 'Local'} Moneyline`,
        confidence: 'high',
        suggested_amount: 10,
        rationale: `Favorito sólido con odds de ${odd.moneyline_home}`,
      });
    }
  }

  if (odd.moneyline_away !== null && odd.moneyline_away !== undefined) {
    if (odd.moneyline_away > 200) {
      recommendations.push({
        type: 'moneyline',
        selection: `${event.away_team_name || 'Visitante'} Moneyline`,
        confidence: 'medium',
        suggested_amount: 5,
        rationale: `Valor en odds positivas (+${odd.moneyline_away}) para el visitante`,
      });
    } else if (odd.moneyline_away < -200) {
      recommendations.push({
        type: 'moneyline',
        selection: `${event.away_team_name || 'Visitante'} Moneyline`,
        confidence: 'high',
        suggested_amount: 10,
        rationale: `Favorito sólido con odds de ${odd.moneyline_away}`,
      });
    }
  }

  if (odd.spread_home !== null && odd.spread_home !== undefined && odd.spread_home < 3 && odd.spread_home > -3) {
    recommendations.push({
      type: 'spread',
      selection: `${event.home_team_name || 'Local'} ${odd.spread_home > 0 ? '+' : ''}${odd.spread_home}`,
      confidence: 'medium',
      suggested_amount: 5,
      rationale: `Spread ajustado (${odd.spread_home}) sugiere partido parejo`,
    });
  }

  if (odd.spread_away !== null && odd.spread_away !== undefined && odd.spread_away < 3 && odd.spread_away > -3) {
    recommendations.push({
      type: 'spread',
      selection: `${event.away_team_name || 'Visitante'} ${odd.spread_away > 0 ? '+' : ''}${odd.spread_away}`,
      confidence: 'low',
      suggested_amount: 2,
      rationale: `Spread visitante competitivo (${odd.spread_away})`,
    });
  }

  return recommendations;
}
