'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { getEventDetail } from '@/services/api';
import { formatDate, formatTime, statusLabel, statusColorClass } from '@/utils/format';
import OddsTable from '@/components/EventDetail/OddsTable';
import InvestmentPanel from '@/components/EventDetail/InvestmentPanel';
import type { EspnEvent } from '@/types';

type Tab = 'odds' | 'inversiones';

export default function EventDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const [event, setEvent] = useState<EspnEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('odds');

  useEffect(() => {
    setLoading(true);
    setError(null);
    getEventDetail(id)
      .then(setEvent)
      .catch((err) => setError(err instanceof Error ? err.message : 'Error al cargar el evento'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-8 animate-fade-in">
        <div className="h-5 skeleton-pulse rounded w-24 mb-8" />
        <div className="rounded-xl bg-white/60 border border-gray-100 p-8 animate-pulse mb-6">
          <div className="flex items-center justify-between mb-6">
            <div className="h-4 skeleton-pulse rounded w-20" />
            <div className="h-6 skeleton-pulse rounded-full w-20" />
          </div>
          <div className="flex items-center justify-center gap-8">
            <div className="flex flex-col items-center gap-3">
              <div className="w-16 h-16 skeleton-pulse rounded-full" />
              <div className="h-5 skeleton-pulse rounded w-24" />
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className="h-10 skeleton-pulse rounded w-24" />
              <div className="h-4 skeleton-pulse rounded w-16" />
            </div>
            <div className="flex flex-col items-center gap-3">
              <div className="w-16 h-16 skeleton-pulse rounded-full" />
              <div className="h-5 skeleton-pulse rounded w-24" />
            </div>
          </div>
        </div>
        <div className="h-64 skeleton-pulse rounded-xl" />
      </main>
    );
  }

  if (error || !event) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-8">
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-primary-600 transition-colors mb-8">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Volver al scoreboard
        </Link>
        <div className="text-center py-16">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-red-50 flex items-center justify-center">
            <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
          </div>
          <p className="text-red-500 font-semibold text-lg">Evento no encontrado</p>
          <p className="text-sm text-gray-400 mt-1">{error || 'El evento no existe o ha sido eliminado'}</p>
        </div>
      </main>
    );
  }

  const isLive = event.status === 'in';

  return (
    <main className="max-w-4xl mx-auto px-4 py-8 animate-fade-in">
      <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-primary-600 transition-colors mb-6 group">
        <svg className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Volver al scoreboard
      </Link>

      <div className="card-glass rounded-2xl p-8 mb-8 animate-slide-up">
        <div className="flex items-center justify-between mb-6">
          <span className="text-sm font-medium text-gray-400">
            {event.league_name || event.league?.name || event.league?.short_name || ''}
          </span>
          <span className={`inline-flex items-center text-xs font-semibold px-3 py-1 rounded-full ${statusColorClass(event.status)}`}>
            {isLive && <span className="live-dot" />}
            {statusLabel(event.status)}
          </span>
        </div>

        <div className="flex items-center justify-center gap-6 sm:gap-12">
          <div className="flex flex-col items-center gap-3 flex-1">
            <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-full bg-gray-50 flex items-center justify-center overflow-hidden ring-2 ring-gray-100">
              {event.home_team_logo ? (
                <img src={event.home_team_logo} alt="" className="w-10 h-10 sm:w-14 sm:h-14 object-contain" />
              ) : (
                <span className="text-lg font-bold text-gray-300">?</span>
              )}
            </div>
            <span className="font-bold text-base sm:text-lg text-center leading-tight">
              {event.home_team_name || event.home_team?.name || 'Local'}
            </span>
          </div>

          <div className="flex flex-col items-center">
            <div className={`text-5xl sm:text-7xl font-extrabold tabular-nums tracking-tight ${isLive ? 'text-live' : 'text-gray-900'}`}>
              <span className={event.home_score !== null && event.away_score !== null ? (event.home_score > event.away_score ? '' : 'text-gray-300') : ''}>
                {event.home_score ?? '-'}
              </span>
              <span className="text-gray-300 mx-1 sm:mx-2">:</span>
              <span className={event.home_score !== null && event.away_score !== null ? (event.away_score > event.home_score ? '' : 'text-gray-300') : ''}>
                {event.away_score ?? '-'}
              </span>
            </div>
            {event.period && (
              <span className="text-sm text-gray-400 font-medium mt-2 bg-gray-50 px-3 py-1 rounded-full">
                {event.period}
              </span>
            )}
            <span className="text-xs text-gray-400 mt-2">
              {formatDate(event.start_time)} {formatTime(event.start_time)}
            </span>
          </div>

          <div className="flex flex-col items-center gap-3 flex-1">
            <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-full bg-gray-50 flex items-center justify-center overflow-hidden ring-2 ring-gray-100">
              {event.away_team_logo ? (
                <img src={event.away_team_logo} alt="" className="w-10 h-10 sm:w-14 sm:h-14 object-contain" />
              ) : (
                <span className="text-lg font-bold text-gray-300">?</span>
              )}
            </div>
            <span className="font-bold text-base sm:text-lg text-center leading-tight">
              {event.away_team_name || event.away_team?.name || 'Visitante'}
            </span>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <div className="flex gap-1 bg-gray-100/80 rounded-xl p-1 w-fit">
          <button
            onClick={() => setActiveTab('odds')}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              activeTab === 'odds'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Odds
          </button>
          <button
            onClick={() => setActiveTab('inversiones')}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              activeTab === 'inversiones'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Recomendaciones
          </button>
        </div>
      </div>

      <div className="animate-fade-in" key={activeTab}>
        {activeTab === 'odds' ? (
          <div className="card-glass rounded-xl p-6">
            <h2 className="text-lg font-semibold mb-5 flex items-center gap-2">
              <svg className="w-5 h-5 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Odds por proveedor
            </h2>
            <OddsTable odds={event.odds || []} />
          </div>
        ) : (
          <div className="card-glass rounded-xl p-6">
            <h2 className="text-lg font-semibold mb-5 flex items-center gap-2">
              <svg className="w-5 h-5 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17l-2.11 1.06.53-2.84-2.24-2.18 3.1-.45 1.39-2.81 1.39 2.81 3.1.45-2.24 2.18.53 2.84-2.11-1.06z" />
              </svg>
              Recomendaciones de inversión
            </h2>
            <InvestmentPanel event={event} />
          </div>
        )}
      </div>
    </main>
  );
}
