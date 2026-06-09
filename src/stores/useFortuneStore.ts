import { create } from 'zustand';
import type { Fortune, Favorite, StatsResponse } from '../../shared/types';

interface FortuneState {
  currentFortune: Fortune | null;
  favorites: Favorite[];
  stats: StatsResponse | null;
  isDrawing: boolean;
  todayDrawn: boolean;

  drawFortune: () => Promise<void>;
  fetchStats: () => Promise<void>;
  addFavorite: (fortune: Fortune) => void;
  removeFavorite: (id: string) => void;
  isFavorited: (fortuneId: number) => boolean;
  loadFavorites: () => void;
}

const FAVORITES_KEY = 'fortune_favorites';
const TODAY_DRAWN_KEY = 'fortune_today_drawn';

function getTodayString(): string {
  return new Date().toISOString().split('T')[0];
}

const useFortuneStore = create<FortuneState>((set, get) => ({
  currentFortune: null,
  favorites: [],
  stats: null,
  isDrawing: false,
  todayDrawn: false,

  drawFortune: async () => {
    set({ isDrawing: true });
    try {
      const response = await fetch('/api/fortune/draw');
      const result = await response.json();
      if (result.success) {
        set({
          currentFortune: result.data,
          isDrawing: false,
          todayDrawn: true,
        });
        localStorage.setItem(TODAY_DRAWN_KEY, getTodayString());
      }
    } catch (error) {
      console.error('Failed to draw fortune:', error);
      set({ isDrawing: false });
    }
  },

  fetchStats: async () => {
    try {
      const response = await fetch('/api/fortune/stats');
      const result = await response.json();
      if (result.success) {
        set({ stats: result.data });
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  },

  addFavorite: (fortune: Fortune) => {
    const { favorites } = get();
    const newFavorite: Favorite = {
      id: `${fortune.id}-${Date.now()}`,
      fortune,
      date: getTodayString(),
    };
    const updated = [...favorites, newFavorite];
    set({ favorites: updated });
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
  },

  removeFavorite: (id: string) => {
    const { favorites } = get();
    const updated = favorites.filter((f) => f.id !== id);
    set({ favorites: updated });
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
  },

  isFavorited: (fortuneId: number) => {
    const { favorites } = get();
    return favorites.some((f) => f.fortune.id === fortuneId);
  },

  loadFavorites: () => {
    try {
      const stored = localStorage.getItem(FAVORITES_KEY);
      if (stored) {
        set({ favorites: JSON.parse(stored) });
      }
      const todayDrawnStr = localStorage.getItem(TODAY_DRAWN_KEY);
      if (todayDrawnStr === getTodayString()) {
        set({ todayDrawn: true });
      }
    } catch (error) {
      console.error('Failed to load favorites:', error);
    }
  },
}));

export default useFortuneStore;
