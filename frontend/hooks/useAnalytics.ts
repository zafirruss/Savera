import { useState, useEffect, useCallback } from 'react';
import { analyticsService } from '@/services/analytics.service';
import { DashboardAnalytics } from '@/types';

export function useDashboardAnalytics() {
  const [data, setData] = useState<DashboardAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await analyticsService.getDashboard();
      setData(res.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal memuat data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);
  return { data, loading, error, refetch: fetchData };
}

export function useMonthlyChart(year?: number) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    analyticsService.getMonthly(year)
      .then(r => setData(r.data.data))
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, [year]);

  return { data, loading };
}

export function useCategoryChart(month?: number, year?: number) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    analyticsService.getCategory(month, year)
      .then(r => setData(r.data.data))
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, [month, year]);

  return { data, loading };
}

export function useDailyChart(month?: number, year?: number) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    analyticsService.getDaily(month, year)
      .then(r => setData(r.data.data))
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, [month, year]);

  return { data, loading };
}

export function useSmartInsights() {
  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    analyticsService.getInsights()
      .then(r => setData(r.data.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  return { data, loading };
}
