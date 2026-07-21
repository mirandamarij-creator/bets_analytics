'use client';

import type { EspnEvent } from '@/types';
import { calculateInvestment, type InvestmentRecommendation } from '@/utils/investment';

interface Props {
  event: EspnEvent;
}

const confidenceConfig = {
  high: { bg: 'bg-emerald-50 border-emerald-200', badge: 'bg-emerald-500 text-white', label: 'Alta', icon: 'M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
  medium: { bg: 'bg-amber-50 border-amber-200', badge: 'bg-amber-500 text-white', label: 'Media', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
  low: { bg: 'bg-orange-50 border-orange-200', badge: 'bg-orange-400 text-white', label: 'Baja', icon: 'M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z' },
};

const typeLabels: Record<string, string> = {
  moneyline: 'Moneyline',
  spread: 'Spread',
  over_under: 'Over/Under',
};

export default function InvestmentPanel({ event }: Props) {
  const recommendations = calculateInvestment(event);

  if (recommendations.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-gray-100 flex items-center justify-center">
          <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17l-2.11 1.06.53-2.84-2.24-2.18 3.1-.45 1.39-2.81 1.39 2.81 3.1.45-2.24 2.18.53 2.84-2.11-1.06z" />
          </svg>
        </div>
        <p className="text-gray-500 font-medium">Sin recomendaciones</p>
        <p className="text-sm text-gray-400 mt-1">No hay suficientes odds para generar recomendaciones</p>
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {recommendations.map((rec, i) => {
        const cfg = confidenceConfig[rec.confidence];
        return (
          <div
            key={i}
            className={`rounded-xl border p-4 transition-all duration-200 hover:shadow-sm animate-slide-up ${cfg.bg}`}
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${cfg.badge} bg-opacity-20`}>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d={cfg.icon} />
                  </svg>
                </div>
                <span className="text-[10px] uppercase tracking-widest text-gray-500 font-semibold">
                  {typeLabels[rec.type] || rec.type}
                </span>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${cfg.badge}`}>
                {cfg.label}
              </span>
            </div>

            <p className="font-semibold text-sm text-gray-800 mb-2">{rec.selection}</p>
            <p className="text-xs text-gray-500 mb-3 leading-relaxed">{rec.rationale}</p>

            <div className="flex items-center justify-between pt-3 border-t border-white/60">
              <span className="text-xs text-gray-400">Inversión sugerida</span>
              <span className={`text-lg font-bold ${rec.confidence === 'high' ? 'text-emerald-600' : rec.confidence === 'medium' ? 'text-amber-600' : 'text-orange-600'}`}>
                ${rec.suggested_amount}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
