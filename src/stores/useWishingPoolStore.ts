import { create } from 'zustand';
import type { Wish, WishingPoolStats, FortuneLevel } from '../../shared/types';

interface WishingPoolState {
  wishes: Wish[];
  stats: WishingPoolStats | null;
  isSubmitting: boolean;
  isLoading: boolean;
  myWishes: Wish[];

  submitWish: (content: string, coinAmount: number, fortuneLevel?: FortuneLevel, color?: string) => Promise<Wish | null>;
  fetchWishes: (limit?: number, offset?: number) => Promise<void>;
  addBlessing: (wishId: string) => Promise<boolean>;
  fetchStats: () => Promise<void>;
  loadMyWishes: () => void;
}

const MY_WISHES_KEY = 'wishing_pool_my_wishes';

const useWishingPoolStore = create<WishingPoolState>((set, get) => ({
  wishes: [],
  stats: null,
  isSubmitting: false,
  isLoading: false,
  myWishes: [],

  submitWish: async (content, coinAmount, fortuneLevel, color) => {
    set({ isSubmitting: true });
    try {
      const response = await fetch('/api/wishing-pool/wish', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content, coinAmount, fortuneLevel, color }),
      });
      const result = await response.json();
      if (result.success) {
        const newWish = result.data as Wish;
        set((state) => {
          const updatedMyWishes = [newWish, ...state.myWishes];
          localStorage.setItem(MY_WISHES_KEY, JSON.stringify(updatedMyWishes));
          return {
            wishes: [newWish, ...state.wishes],
            myWishes: updatedMyWishes,
          };
        });
        get().fetchStats();
        return newWish;
      }
      return null;
    } catch (error) {
      console.error('Failed to submit wish:', error);
      return null;
    } finally {
      set({ isSubmitting: false });
    }
  },

  fetchWishes: async (limit = 20, offset = 0) => {
    set({ isLoading: true });
    try {
      const response = await fetch(`/api/wishing-pool/wishes?limit=${limit}&offset=${offset}`);
      const result = await response.json();
      if (result.success) {
        set({ wishes: result.data });
      }
    } catch (error) {
      console.error('Failed to fetch wishes:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  addBlessing: async (wishId: string) => {
    const currentWish = get().wishes.find(w => w.id === wishId);
    if (!currentWish) return false;

    set((state) => ({
      wishes: state.wishes.map((w) =>
        w.id === wishId ? { ...w, blessings: w.blessings + 1 } : w
      ),
    }));

    try {
      const response = await fetch(`/api/wishing-pool/wish/${wishId}/blessing`, {
        method: 'POST',
      });
      const result = await response.json();
      if (result.success) {
        const updatedWish = result.data as Wish;
        set((state) => ({
          wishes: state.wishes.map((w) =>
            w.id === wishId ? updatedWish : w
          ),
        }));
        return true;
      }
      set((state) => ({
        wishes: state.wishes.map((w) =>
          w.id === wishId ? { ...w, blessings: w.blessings - 1 } : w
        ),
      }));
      return false;
    } catch (error) {
      console.error('Failed to add blessing:', error);
      set((state) => ({
        wishes: state.wishes.map((w) =>
          w.id === wishId ? { ...w, blessings: w.blessings - 1 } : w
        ),
      }));
      return false;
    }
  },

  fetchStats: async () => {
    try {
      const response = await fetch('/api/wishing-pool/stats');
      const result = await response.json();
      if (result.success) {
        set({ stats: result.data });
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  },

  loadMyWishes: () => {
    try {
      const stored = localStorage.getItem(MY_WISHES_KEY);
      if (stored) {
        set({ myWishes: JSON.parse(stored) });
      }
    } catch (error) {
      console.error('Failed to load my wishes:', error);
    }
  },
}));

export default useWishingPoolStore;
