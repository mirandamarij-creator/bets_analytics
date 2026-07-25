'use client';

import type { Odds } from '@/types';
import { formatOdds, oddsColorClass } from '@/utils/format';

interface Props {
  odds: Odds[];
}

export default function OddsTable({ odds }: Props) {
  if (!odds || odds.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-gray-100 flex items-center justify-center">
          <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p className="text-gray-500 font-medium">No hay odds disponibles</p>
        <p className="text-sm text-gray-400 mt-1">Los odds se actualizarán cuando estén disponibles</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gradient-to-r from-gray-50 to-gray-100/50 border-b border-gray-200">
            <th className="text-left py-3.5 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Proveedor</th>
            <th className="text-right py-3.5 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Moneyline Local</th>
            <th className="text-right py-3.5 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Empate</th>
            <th className="text-right py-3.5 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Moneyline Visit.</th>
            <th className="text-right py-3.5 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Spread</th>
            <th className="text-right py-3.5 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Over/Under</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {odds.map((odd, i) => (
            <tr key={odd.id} className="hover:bg-gray-50/50 transition-colors">
              <td className="py-3.5 px-4">
                <span className="font-semibold text-gray-700">{odd.provider}</span>
              </td>
              <td className={`py-3.5 px-4 text-right font-mono font-medium ${oddsColorClass(odd.moneyline_home)}`}>
                {formatOdds(odd.moneyline_home)}
              </td>
              <td className={`py-3.5 px-4 text-right font-mono font-medium ${oddsColorClass(odd.moneyline_draw)}`}>
                {formatOdds(odd.moneyline_draw)}
              </td>
              <td className={`py-3.5 px-4 text-right font-mono font-medium ${oddsColorClass(odd.moneyline_away)}`}>
                {formatOdds(odd.moneyline_away)}
              </td>
              <td className="py-3.5 px-4 text-right font-mono text-gray-600">
                {odd.spread_home !== null && odd.spread_home !== undefined
                  ? `${formatOdds(odd.spread_home)} / ${formatOdds(odd.spread_away)}`
                  : <span className="text-gray-300">-</span>}
              </td>
              <td className="py-3.5 px-4 text-right font-mono text-gray-600">
                {odd.over_under !== null && odd.over_under !== undefined
                  ? <><span className="font-medium">{odd.over_under}</span> <span className="text-gray-400 text-xs">(O/U {odd.over_under_line ?? '-'})</span></>
                  : <span className="text-gray-300">-</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
