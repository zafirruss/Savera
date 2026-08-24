import { create } from 'zustand';

/**
 * Global refresh store — digunakan sebagai "event bus" untuk trigger
 * re-fetch data di seluruh halaman ketika ada perubahan transaksi.
 *
 * Cara pakai:
 *   // Setelah tambah/edit/hapus transaksi:
 *   useDataRefreshStore.getState().triggerRefresh();
 *
 *   // Di hook / halaman yang perlu reaktif:
 *   const lastRefresh = useDataRefreshStore(s => s.lastRefreshedAt);
 *   useEffect(() => { fetchData(); }, [lastRefresh]);
 */
interface DataRefreshState {
  lastRefreshedAt: number;        // timestamp terakhir ada perubahan data
  triggerRefresh: () => void;     // call ini setelah mutasi transaksi apapun
}

export const useDataRefreshStore = create<DataRefreshState>()((set) => ({
  lastRefreshedAt: 0,
  triggerRefresh: () => set({ lastRefreshedAt: Date.now() }),
}));
