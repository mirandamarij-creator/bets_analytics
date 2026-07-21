'use client';

import { useState, useEffect, useCallback } from 'react';
import { getScoreboard } from '@/services/api';
import { useAutoRefresh } from './useAutoRefresh';
import type { EspnEvent, FilterState } from '@/types';

export function useScoreboard(filters: FilterState) {
  const [events, setEvents] = useState<EspnEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setError(null);
      const data = await getScoreboard({
        league: filters.league || undefined,
        date: filters.date || undefined,
        status: filters.status || undefined,
        team: filters.team || undefined,
      });
      setEvents(data.events);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar datos');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    setLoading(true);
    fetchData();
  }, [fetchData]);

  useAutoRefresh(fetchData, 30000);

  return { events, loading, error, refetch: fetchData };
}
