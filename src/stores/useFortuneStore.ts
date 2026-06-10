import { create } from 'zustand';
import type { Fortune, Favorite, StatsResponse, DrawHistoryItem, CompareFortunesResponse } from '../../shared/types';
import { getLocalDateString } from '../lib/utils';

interface FortuneState {
  currentFortune: Fortune | null;
  compareFortunes: CompareFortunesResponse | null;
  favorites: Favorite[];
  drawHistory: DrawHistoryItem[];
  stats: StatsResponse | null;
  isDrawing: boolean;
  isComparing: boolean;
  todayDrawn: boolean;

  drawFortune: () => Promise<void>;
  compareFortunesDraw: () => Promise<void>;
  clearCompareFortunes: () => void;
  fetchStats: () => Promise<void>;
  addFavorite: (fortune: Fortune) => void;
  removeFavorite: (id: string) => void;
  isFavorited: (fortuneId: number) => boolean;
  loadFavorites: () => void;
  loadDrawHistory: () => void;
  addDrawHistory: (fortune: Fortune) => void;
  clearDrawHistory: () => void;
}

const FAVORITES_KEY = 'fortune_favorites';
const TODAY_DRAWN_KEY = 'fortune_today_drawn';
const DRAW_HISTORY_KEY = 'fortune_draw_history';

function getTodayString(): string {
  return getLocalDateString();
}

const useFortuneStore = create<FortuneState>((set, get) => ({
  currentFortune: null,
  compareFortunes: null,
  favorites: [],
  drawHistory: [],
  stats: null,
  isDrawing: false,
  isComparing: false,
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
        get().addDrawHistory(result.data);
      }
    } catch (error) {
      console.error('Failed to draw fortune:', error);
      set({ isDrawing: false });
    }
  },

  compareFortunesDraw: async () => {
    set({ isComparing: true, compareFortunes: null });
    try {
      const response = await fetch('/api/fortune/compare');
      const result = await response.json();
      if (result.success) {
        set({
          compareFortunes: result.data,
          isComparing: false,
        });
        get().addDrawHistory(result.data.career);
        get().addDrawHistory(result.data.relationship);
      }
    } catch (error) {
      console.error('Failed to compare fortunes:', error);
      set({ isComparing: false });
    }
  },

  clearCompareFortunes: () => {
    set({ compareFortunes: null });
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

  loadDrawHistory: () => {
    try {
      const stored = localStorage.getItem(DRAW_HISTORY_KEY);
      if (stored) {
        set({ drawHistory: JSON.parse(stored) });
      }
    } catch (error) {
      console.error('Failed to load draw history:', error);
    }
  },

  addDrawHistory: (fortune: Fortune) => {
    let history: DrawHistoryItem[] = [];
    try {
      const stored = localStorage.getItem(DRAW_HISTORY_KEY);
      if (stored) {
        history = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to read draw history from localStorage:', error);
    }

    const newItem: DrawHistoryItem = {
      id: `${fortune.id}-${Date.now()}`,
      fortune,
      date: getTodayString(),
    };
    const updated = [newItem, ...history];
    set({ drawHistory: updated });
    localStorage.setItem(DRAW_HISTORY_KEY, JSON.stringify(updated));
  },

  clearDrawHistory: () => {
    set({ drawHistory: [] });
    localStorage.removeItem(DRAW_HISTORY_KEY);
  },
}));

export default useFortuneStore;
