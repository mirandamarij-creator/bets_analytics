'use client';

import Link from 'next/link';
import type { EspnEvent } from '@/types';
import { formatDate, formatTime, statusLabel, statusColorClass } from '@/utils/format';

interface Props {
  event: EspnEvent;
}

export default function ScoreboardCard({ event }: Props) {
  const isLive = event.status === 'in';

  return (
    <Link
      href={`/events/${event.id}`}
      className={`group relative block rounded-xl transition-all duration-300 animate-slide-up ${
        isLive
          ? 'card-glass border-live/20 hover:border-live/40 hover:shadow-lg hover:shadow-live/5'
          : 'card-glass hover:border-indigo-200/50 hover:shadow-lg'
      }`}
    >
      {isLive && (
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-live via-red-400 to-live/30 rounded-t-xl" />
      )}

      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs text-gray-400 font-medium">
            {formatDate(event.start_time)} {formatTime(event.start_time)}
          </span>
          <span className={`inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full ${statusColorClass(event.status)}`}>
            {isLive && <span className="live-dot" />}
            {statusLabel(event.status)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0 overflow-hidden ring-1 ring-gray-200">
              {event.home_team_logo ? (
                <img src={event.home_team_logo} alt="" className="w-7 h-7 object-contain" />
              ) : (
                <span className="text-xs font-bold text-gray-400">?</span>
              )}
            </div>
            <span className="font-semibold text-sm truncate group-hover:text-primary-600 transition-colors">
              {event.home_team_name || event.home_team?.name || 'Local'}
            </span>
          </div>

          <div className={`flex items-center gap-1.5 text-xl font-extrabold tabular-nums ${isLive ? 'text-live' : 'text-gray-900'}`}>
            <span className={event.home_score !== null && event.away_score !== null ? (event.home_score > event.away_score ? 'text-gray-900' : 'text-gray-400') : ''}>
              {event.home_score ?? '-'}
            </span>
            <span className="text-gray-300 text-lg">:</span>
            <span className={event.home_score !== null && event.away_score !== null ? (event.away_score > event.home_score ? 'text-gray-900' : 'text-gray-400') : ''}>
              {event.away_score ?? '-'}
            </span>
          </div>

          <div className="flex items-center gap-2.5 flex-1 min-w-0 justify-end">
            <span className="font-semibold text-sm truncate group-hover:text-primary-600 transition-colors">
              {event.away_team_name || event.away_team?.name || 'Visitante'}
            </span>
            <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0 overflow-hidden ring-1 ring-gray-200">
              {event.away_team_logo ? (
                <img src={event.away_team_logo} alt="" className="w-7 h-7 object-contain" />
              ) : (
                <span className="text-xs font-bold text-gray-400">?</span>
              )}
            </div>
          </div>
        </div>

        {event.period && (
          <div className="mt-2.5 text-xs text-gray-400 font-medium text-center bg-gray-50/50 rounded-full py-1">
            {event.period}
          </div>
        )}

        <div className="mt-2.5 pt-2.5 border-t border-gray-100 flex items-center justify-between">
          <span className="text-[10px] uppercase tracking-widest text-gray-400 font-medium">
            {event.league_name || event.league?.short_name || ''}
          </span>
          <svg className="w-4 h-4 text-gray-300 group-hover:text-primary-400 translate-x-0 group-hover:translate-x-0.5 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>
    </Link>
  );
}
