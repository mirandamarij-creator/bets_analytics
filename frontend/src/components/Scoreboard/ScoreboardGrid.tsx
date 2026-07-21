'use client';

import type { EspnEvent } from '@/types';
import ScoreboardCard from './ScoreboardCard';

interface Props {
  events: EspnEvent[];
  loading: boolean;
  error: string | null;
}

function SkeletonCard() {
  return (
    <div className="rounded-xl bg-white/60 border border-gray-100 p-4 animate-pulse">
      <div className="flex items-center justify-between mb-3">
        <div className="h-3 skeleton-pulse rounded w-20" />
        <div className="h-5 skeleton-pulse rounded-full w-16" />
      </div>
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
      <div className="mt-2.5 pt-2.5 border-t border-gray-100">
        <div className="h-3 skeleton-pulse rounded w-24" />
      </div>
    </div>
  );
}

export default function ScoreboardGrid({ events, loading, error }: Props) {
  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-red-50 flex items-center justify-center">
          <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
        </div>
        <p className="text-red-500 font-semibold text-lg">Error al cargar datos</p>
        <p className="text-sm text-gray-400 mt-1 max-w-md mx-auto">{error}</p>
        <p className="text-xs text-gray-400 mt-4">Intenta de nuevo en unos momentos</p>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gray-100 flex items-center justify-center">
          <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.182 16.318A4.486 4.486 0 0012.016 15a4.486 4.486 0 00-3.198 1.318M21 12a9 9 0 11-18 0 9 9 0 0118 0zM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75zm-.375 0h.008v.015h-.008V9.75zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75zm-.375 0h.008v.015h-.008V9.75z" />
          </svg>
        </div>
        <p className="text-gray-500 font-semibold text-lg">No hay partidos</p>
        <p className="text-sm text-gray-400 mt-1">No encontramos partidos para los filtros seleccionados</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {events.map((event, i) => (
        <div key={event.id} style={{ animationDelay: `${i * 50}ms` }}>
          <ScoreboardCard event={event} />
        </div>
      ))}
    </div>
  );
}
