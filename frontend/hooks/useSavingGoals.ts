import { useState, useEffect, useCallback } from 'react';
import { savingGoalService } from '@/services/savingGoal.service';
import { SavingGoal } from '@/types';

export function useSavingGoals() {
  const [goals, setGoals] = useState<SavingGoal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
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
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);
  return { goals, loading, error, refetch: fetchData };
}
