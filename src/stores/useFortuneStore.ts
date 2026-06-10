import { create } from 'zustand';
import type { Fortune, Favorite, StatsResponse, StatsHistoryResponse, DrawHistoryItem, CompareFortunesResponse } from '../../shared/types';
import { getLocalDateString } from '../lib/utils';

interface FortuneState {
  currentFortune: Fortune | null;
  compareFortunes: CompareFortunesResponse | null;
  compareError: string | null;
  favorites: Favorite[];
  drawHistory: DrawHistoryItem[];
  stats: StatsResponse | null;
  statsHistory: StatsHistoryResponse | null;
  isDrawing: boolean;
  isComparing: boolean;
  todayDrawn: boolean;
  todayDrawTime: string | null;
  isTodayFortuneLoaded: boolean;

  drawFortune: () => Promise<void>;
  compareFortunesDraw: () => Promise<void>;
  clearCompareFortunes: () => void;
  clearCompareError: () => void;
  fetchStats: () => Promise<void>;
  fetchStatsHistory: () => Promise<void>;
  addFavorite: (fortune: Fortune) => void;
  removeFavorite: (id: string) => void;
  isFavorited: (fortuneId: number) => boolean;
  loadFavorites: () => void;
  loadDrawHistory: () => void;
  addDrawHistory: (fortune: Fortune, drawnAt?: string) => void;
  clearDrawHistory: () => void;
  loadTodayFortuneFromHistory: () => void;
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
  compareError: null,
  favorites: [],
  drawHistory: [],
  stats: null,
  statsHistory: null,
  isDrawing: false,
  isComparing: false,
  todayDrawn: false,
  todayDrawTime: null,
  isTodayFortuneLoaded: false,

  drawFortune: async () => {
    set({ isDrawing: true });
    try {
      const response = await fetch('/api/fortune/draw');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      if (result.success) {
        const now = new Date().toISOString();
        set({
          currentFortune: result.data,
          isDrawing: false,
          todayDrawn: true,
          todayDrawTime: now,
          isTodayFortuneLoaded: true,
        });
        localStorage.setItem(TODAY_DRAWN_KEY, getTodayString());
        get().addDrawHistory(result.data, now);
      } else {
        set({ isDrawing: false });
      }
    } catch (error) {
      console.error('Failed to draw fortune:', error);
      set({ isDrawing: false });
    }
  },

  compareFortunesDraw: async () => {
    set({ isComparing: true, compareFortunes: null, compareError: null });
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch('/api/fortune/compare', {
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      if (result.success) {
        const now = new Date().toISOString();
        set({
          compareFortunes: result.data,
          isComparing: false,
          compareError: null,
        });
        get().addDrawHistory(result.data.career, now);
        get().addDrawHistory(result.data.relationship, now);
      } else {
        set({
          isComparing: false,
          compareError: result.error || '抽取签文失败，请重试',
        });
      }
    } catch (error) {
      console.error('Failed to compare fortunes:', error);
      clearTimeout(timeoutId);
      let errorMsg = '网络错误，请检查网络连接后重试';
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          errorMsg = '请求超时，请稍后重试';
        } else if (error.message.includes('HTTP')) {
          errorMsg = '服务器错误，请稍后重试';
        }
      }
      set({
        isComparing: false,
        compareError: errorMsg,
      });
    }
  },

  clearCompareFortunes: () => {
    set({ compareFortunes: null });
  },

  clearCompareError: () => {
    set({ compareError: null });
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

  fetchStatsHistory: async () => {
    try {
      const response = await fetch('/api/fortune/stats/history');
      const result = await response.json();
      if (result.success) {
        set({ statsHistory: result.data });
      }
    } catch (error) {
      console.error('Failed to fetch stats history:', error);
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

  addDrawHistory: (fortune: Fortune, drawnAt?: string) => {
    let history: DrawHistoryItem[] = [];
    try {
      const stored = localStorage.getItem(DRAW_HISTORY_KEY);
      if (stored) {
        history = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to read draw history from localStorage:', error);
    }

    const now = drawnAt || new Date().toISOString();
    const newItem: DrawHistoryItem = {
      id: `${fortune.id}-${Date.now()}`,
      fortune,
      date: getTodayString(),
      drawnAt: now,
    };
    const updated = [newItem, ...history];
    set({ drawHistory: updated });
    localStorage.setItem(DRAW_HISTORY_KEY, JSON.stringify(updated));
  },

  loadTodayFortuneFromHistory: () => {
    const { drawHistory, todayDrawn } = get();
    if (!todayDrawn || drawHistory.length === 0) {
      set({ isTodayFortuneLoaded: true });
      return;
    }

    const todayStr = getTodayString();
    const todayItems = drawHistory.filter(item => item.date === todayStr);
    if (todayItems.length > 0) {
      const latestToday = todayItems[0];
      set({
        currentFortune: latestToday.fortune,
        todayDrawTime: latestToday.drawnAt,
        isTodayFortuneLoaded: true,
      });
    } else {
      set({ isTodayFortuneLoaded: true });
    }
  },

  clearDrawHistory: () => {
    set({ drawHistory: [] });
    localStorage.removeItem(DRAW_HISTORY_KEY);
  },
}));

export default useFortuneStore;
