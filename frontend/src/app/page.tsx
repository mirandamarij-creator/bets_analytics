'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import FilterBar from '@/components/Filters/FilterBar';
import ScoreboardGrid from '@/components/Scoreboard/ScoreboardGrid';
import { useScoreboard } from '@/hooks/useScoreboard';

function ScoreboardContent() {
  const searchParams = useSearchParams();
  const leagueParam = searchParams.get('league') || '';

  const [league, setLeague] = useState(leagueParam);
  const [team, setTeam] = useState('');
  const [date, setDate] = useState('');
  const [status, setStatus] = useState('');
  const [searchKey, setSearchKey] = useState(0);

  const filters = { league, team, date, status };
  const { events, loading, error } = useScoreboard(
    searchKey ? filters : { ...filters, league: filters.league || '' }
  );

  const handleSearch = () => setSearchKey((k) => k + 1);

  const liveCount = events.filter((e) => e.status === 'in').length;
  const todayCount = events.length;

  return (
    <>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Marcadores de Fútbol</h1>
          <p className="text-gray-500 mt-1 text-sm">Resultados en vivo, odds y análisis para las principales ligas europeas</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-live/10 text-live text-sm font-medium">
            <span className="live-dot" />
            {liveCount > 0 ? `${liveCount} en vivo` : 'Sin juegos activos'}
          </div>
          <div className="px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-600 text-sm font-medium">
            {todayCount} partidos
          </div>
        </div>
      </div>

      <div className="card-glass rounded-xl p-4 mb-8">
        <FilterBar
          league={league}
          team={team}
          date={date}
          status={status}
          onLeagueChange={setLeague}
          onTeamChange={setTeam}
          onDateChange={setDate}
          onStatusChange={setStatus}
          onSearch={handleSearch}
        />
      </div>

      <ScoreboardGrid events={events} loading={loading} error={error} />
    </>
  );
}

export default function HomePage() {
  return (
    <main className="max-w-7xl mx-auto px-4 py-8 animate-fade-in">
      <Suspense fallback={
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-xl bg-white/60 border border-gray-100 p-4 animate-pulse">
              <div className="h-3 skeleton-pulse rounded w-20 mb-3" />
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 flex-1">
                  <div className="w-9 h-9 skeleton-pulse rounded-full" />
                  <div className="h-4 skeleton-pulse rounded w-16" />
                </div>
                <div className="flex gap-1.5">
                  <div className="h-6 skeleton-pulse rounded w-5" />
                  <div className="h-6 skeleton-pulse rounded w-3" />
                  <div className="h-6 skeleton-pulse rounded w-5" />
                </div>
                <div className="flex items-center gap-2.5 flex-1 justify-end">
                  <div className="h-4 skeleton-pulse rounded w-16" />
                  <div className="w-9 h-9 skeleton-pulse rounded-full" />
                </div>
              </div>
            </div>
          ))}
        </div>
      }>
        <ScoreboardContent />
      </Suspense>
    </main>
  );
}
