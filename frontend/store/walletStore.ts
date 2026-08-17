import { create } from 'zustand';

interface WalletState {
  balance: number;
  dailyBudget: number;
  monthlyBudget: number;
  monthlyAllowance: number;
  setWallet: (data: Partial<WalletState>) => void;
}

export const useWalletStore = create<WalletState>((set) => ({
  balance: 0,
  dailyBudget: 0,
  monthlyBudget: 0,
  monthlyAllowance: 0,
  setWallet: (data) => set((state) => ({ ...state, ...data })),
}));
