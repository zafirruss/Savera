import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  role: 'STUDENT' | 'PARENT' | 'ADMIN';
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  isOnboarded: boolean;
  university?: string;
  city?: string;
  timezone?: string;
  subscriptionPlan?: 'FREE' | 'PRO';
  subscriptionExpiry?: string;
  student?: { id: string; studentCode?: string; wallet?: { balance: number; dailyBudget: number; monthlyBudget: number; monthlyAllowance: number } };
  parent?: { id: string };
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  _hasHydrated: boolean;
  setAuth: (user: User, accessToken: string, refreshToken: string) => void;
  updateUser: (user: Partial<User>) => void;
  logout: () => void;
  setLoading: (loading: boolean) => void;
  setHasHydrated: (state: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
      _hasHydrated: false,

      setAuth: (user, accessToken, refreshToken) =>
        set({ user, accessToken, refreshToken, isAuthenticated: true }),

      updateUser: (userData) =>
        set((state) => ({ user: state.user ? { ...state.user, ...userData } : null })),

      logout: () =>
        set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false }),

      setLoading: (isLoading) => set({ isLoading }),

      setHasHydrated: (hasHydrated) => set({ _hasHydrated: hasHydrated }),
    }),
    {
      name: 'savera-auth',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

/* ── Granular selectors — pakai ini di komponen agar tidak re-render
   saat state lain berubah (mis: isLoading) ── */
export const useUser               = () => useAuthStore((s) => s.user);
export const useIsAuthenticated    = () => useAuthStore((s) => s.isAuthenticated);
export const useAccessToken        = () => useAuthStore((s) => s.accessToken);
export const useIsLoading          = () => useAuthStore((s) => s.isLoading);
export const useHasHydrated        = () => useAuthStore((s) => s._hasHydrated);
export const useUserRole           = () => useAuthStore((s) => s.user?.role);
export const useUserName           = () => useAuthStore((s) => s.user?.name);
export const useAuthActions        = () => useAuthStore((s) => ({
  setAuth: s.setAuth,
  logout: s.logout,
  updateUser: s.updateUser,
  setLoading: s.setLoading,
}));
