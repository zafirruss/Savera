import { useState, useEffect, useCallback } from 'react';
import { analyticsService } from '@/services/analytics.service';
import { DashboardAnalytics } from '@/types';
import { useDataRefreshStore } from '@/store/dataRefreshStore';
import { useAuthStore } from '@/store/authStore';

/* ── Module-level cache — bertahan selama sesi browser ── */
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 menit

interface CacheEntry<T> {
  data: T;
  ts: number;
}

const dashboardCache = { current: null as CacheEntry<DashboardAnalytics> | null };
const monthlyCache   = new Map<string, CacheEntry<any[]>>();
const categoryCache  = new Map<string, CacheEntry<any[]>>();

function isFresh<T>(entry: CacheEntry<T> | null | undefined): entry is CacheEntry<T> {
  return !!entry && Date.now() - entry.ts < CACHE_TTL_MS;
}

function clearAllCache() {
  dashboardCache.current = null;
  monthlyCache.clear();
  categoryCache.clear();
}

export function useDashboardAnalytics() {
  const [data, setData]       = useState<DashboardAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);
  const lastRefreshedAt       = useDataRefreshStore((s) => s.lastRefreshedAt);
  const isAuthenticated       = useAuthStore((s) => s.isAuthenticated);

  const fetchData = useCallback(async (force = false) => {
    if (!isAuthenticated) { setLoading(false); return; }
    if (!force && isFresh(dashboardCache.current)) {
      setData(dashboardCache.current.data);
      setLoading(false);
      return;
    }
    if (force) clearAllCache();

    setLoading(true);
    setError(null);
    try {
      const res = await analyticsService.getDashboard();
      const result = res.data.data;
      dashboardCache.current = { data: result, ts: Date.now() };
      setData(result);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal memuat data');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  // Fetch awal
  useEffect(() => { fetchData(); }, [fetchData]);

  // Re-fetch setiap kali ada transaksi baru (global refresh event)
  useEffect(() => {
    if (lastRefreshedAt === 0) return;
    fetchData(true);
  }, [lastRefreshedAt]); // eslint-disable-line

  const refetch = useCallback(() => fetchData(true), [fetchData]);
  return { data, loading, error, refetch };
}

export function useMonthlyChart(year?: number) {
  const [data, setData]       = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const lastRefreshedAt       = useDataRefreshStore((s) => s.lastRefreshedAt);
  const isAuthenticated       = useAuthStore((s) => s.isAuthenticated);
  const key = `monthly-${year ?? 'cur'}`;

  const fetchData = useCallback(async (force = false) => {
    if (!isAuthenticated) { setLoading(false); return; }
    const cached = monthlyCache.get(key);
    if (!force && isFresh(cached)) { setData(cached.data); setLoading(false); return; }
    if (force) monthlyCache.delete(key);
    setLoading(true);
    try {
      const r = await analyticsService.getMonthly(year);
      const result = r.data.data;
      monthlyCache.set(key, { data: result, ts: Date.now() });
      setData(result);
    } catch { setData([]); }
    finally { setLoading(false); }
  }, [key, year, isAuthenticated]);

  useEffect(() => { fetchData(); }, [fetchData]);
  useEffect(() => { if (lastRefreshedAt === 0) return; fetchData(true); }, [lastRefreshedAt]); // eslint-disable-line

  return { data, loading };
}

export function useCategoryChart(month?: number, year?: number) {
  const [data, setData]       = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const lastRefreshedAt       = useDataRefreshStore((s) => s.lastRefreshedAt);
  const isAuthenticated       = useAuthStore((s) => s.isAuthenticated);
  const key = `category-${month ?? 'cur'}-${year ?? 'cur'}`;

  const fetchData = useCallback(async (force = false) => {
    if (!isAuthenticated) { setLoading(false); return; }
    const cached = categoryCache.get(key);
    if (!force && isFresh(cached)) { setData(cached.data); setLoading(false); return; }
    if (force) categoryCache.delete(key);
    setLoading(true);
    try {
      const r = await analyticsService.getCategory(month, year);
      const result = r.data.data;
      categoryCache.set(key, { data: result, ts: Date.now() });
      setData(result);
    } catch { setData([]); }
    finally { setLoading(false); }
  }, [key, month, year, isAuthenticated]);

  useEffect(() => { fetchData(); }, [fetchData]);
  useEffect(() => { if (lastRefreshedAt === 0) return; fetchData(true); }, [lastRefreshedAt]); // eslint-disable-line

  return { data, loading };
}

export function useDailyChart(month?: number, year?: number) {
  const [data, setData]       = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const lastRefreshedAt       = useDataRefreshStore((s) => s.lastRefreshedAt);
  const isAuthenticated       = useAuthStore((s) => s.isAuthenticated);

  const fetchData = useCallback(async () => {
    if (!isAuthenticated) { setLoading(false); return; }
    setLoading(true);
    try {
      const r = await analyticsService.getDaily(month, year);
      setData(r.data.data);
    } catch { setData([]); }
    finally { setLoading(false); }
  }, [month, year, isAuthenticated]);

  useEffect(() => { fetchData(); }, [fetchData]);
  useEffect(() => { if (lastRefreshedAt === 0) return; fetchData(); }, [lastRefreshedAt]); // eslint-disable-line

  return { data, loading };
}

export function useSmartInsights() {
  const [data, setData]       = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const lastRefreshedAt       = useDataRefreshStore((s) => s.lastRefreshedAt);
  const isAuthenticated       = useAuthStore((s) => s.isAuthenticated);

  const fetchData = useCallback(async () => {
    if (!isAuthenticated) { setLoading(false); return; }
    setLoading(true);
    try {
      const r = await analyticsService.getInsights();
      setData(r.data.data);
    } catch { setData(null); }
    finally { setLoading(false); }
  }, [isAuthenticated]);

  useEffect(() => { fetchData(); }, [fetchData]);
  useEffect(() => { if (lastRefreshedAt === 0) return; fetchData(); }, [lastRefreshedAt]); // eslint-disable-line

  return { data, loading };
}
