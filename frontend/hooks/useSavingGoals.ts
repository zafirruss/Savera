import { useState, useEffect, useCallback } from 'react';
import { savingGoalService } from '@/services/savingGoal.service';
import { SavingGoal } from '@/types';
import { useDataRefreshStore } from '@/store/dataRefreshStore';
import { useAuthStore } from '@/store/authStore';

export function useSavingGoals() {
  const [goals, setGoals] = useState<SavingGoal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const lastRefreshedAt = useDataRefreshStore((s) => s.lastRefreshedAt);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const fetchData = useCallback(async () => {
    if (!isAuthenticated) { setLoading(false); return; }
    setLoading(true);
    setError(null);
    try {
      const res = await savingGoalService.getAll();
      setGoals(res.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal memuat data');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => { fetchData(); }, [fetchData]);
  useEffect(() => { if (lastRefreshedAt === 0) return; fetchData(); }, [lastRefreshedAt]); // eslint-disable-line
  return { goals, loading, error, refetch: fetchData };
}

