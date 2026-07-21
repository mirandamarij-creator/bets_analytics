'use client';

import { useState, useEffect } from 'react';
import { getLeagues, getTeams } from '@/services/api';
import type { League, Team } from '@/types';

const FOOTBALL_LEAGUES = [
  { slug: 'epl', name: 'Premier League', short_name: 'EPL' },
  { slug: 'laliga', name: 'La Liga', short_name: 'La Liga' },
  { slug: 'seriea', name: 'Serie A', short_name: 'Serie A' },
  { slug: 'bundesliga', name: 'Bundesliga', short_name: 'Bundesliga' },
  { slug: 'ligue1', name: 'Ligue 1', short_name: 'Ligue 1' },
  { slug: 'ucl', name: 'Champions League', short_name: 'UCL' },
];

interface Props {
  league: string;
  team: string;
  date: string;
  status: string;
  onLeagueChange: (v: string) => void;
  onTeamChange: (v: string) => void;
  onDateChange: (v: string) => void;
  onStatusChange: (v: string) => void;
  onSearch: () => void;
}

export default function FilterBar({
  league, team, date, status,
  onLeagueChange, onTeamChange, onDateChange, onStatusChange, onSearch,
}: Props) {
  const [teams, setTeams] = useState<Team[]>([]);
  const [dbLeagues, setDbLeagues] = useState<League[]>([]);

  useEffect(() => {
    getLeagues().then(setDbLeagues).catch(() => {});
  }, []);

  useEffect(() => {
    if (league) {
      getTeams(league).then(setTeams).catch(() => setTeams([]));
    } else {
      setTeams([]);
    }
  }, [league]);

  const leagueOptions = dbLeagues.length > 0 ? dbLeagues : FOOTBALL_LEAGUES;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative">
        <select
          value={league}
          onChange={(e) => { onLeagueChange(e.target.value); onTeamChange(''); }}
          className="appearance-none bg-gray-50 border border-gray-200 rounded-lg pl-3 pr-8 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition-all cursor-pointer hover:border-gray-300"
        >
          <option value="">Todas las ligas</option>
          {leagueOptions.map((l) => (
            <option key={l.slug} value={l.slug}>{l.short_name || l.name}</option>
          ))}
        </select>
        <svg className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      <div className="relative">
        <select
          value={team}
          onChange={(e) => onTeamChange(e.target.value)}
          disabled={!league}
          className="appearance-none bg-gray-50 border border-gray-200 rounded-lg pl-3 pr-8 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed hover:border-gray-300"
        >
          <option value="">Todos los equipos</option>
          {teams.map((t) => (
            <option key={t.id} value={t.abbreviation}>{t.name}</option>
          ))}
        </select>
        <svg className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      <div className="relative">
        <input
          type="date"
          value={date}
          onChange={(e) => onDateChange(e.target.value)}
          className="appearance-none bg-gray-50 border border-gray-200 rounded-lg pl-3 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition-all hover:border-gray-300"
        />
      </div>

      <div className="relative">
        <select
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
          className="appearance-none bg-gray-50 border border-gray-200 rounded-lg pl-3 pr-8 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition-all cursor-pointer hover:border-gray-300"
        >
          <option value="">Todos los estados</option>
          <option value="in">En vivo</option>
          <option value="scheduled">Programados</option>
          <option value="final">Finalizados</option>
        </select>
        <svg className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      <button
        onClick={onSearch}
        className="btn-primary flex items-center gap-1.5"
        style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        Buscar
      </button>
    </div>
  );
}
