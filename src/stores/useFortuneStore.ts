import { create } from 'zustand';
import type { Fortune, Favorite, StatsResponse, StatsHistoryResponse, DrawHistoryItem, CompareFortunesResponse, HotFortunesResponse } from '../../shared/types';
import { getLocalDateString } from '../lib/utils';

interface FortuneState {
  currentFortune: Fortune | null;
  compareFortunes: CompareFortunesResponse | null;
  compareError: string | null;
  favorites: Favorite[];
  drawHistory: DrawHistoryItem[];
  stats: StatsResponse | null;
  statsHistory: StatsHistoryResponse | null;
  hotFortunes: HotFortunesResponse | null;
  isDrawing: boolean;
  isComparing: boolean;
  todayDrawn: boolean;
  todayDrawTime: string | null;
  isTodayFortuneLoaded: boolean;
  unreadFavoriteCount: number;
  showStatsNewTip: boolean;
  isFirstDrawToday: boolean;

  drawFortune: () => Promise<void>;
  compareFortunesDraw: () => Promise<void>;
  clearCompareFortunes: () => void;
  clearCompareError: () => void;
  fetchStats: () => Promise<void>;
  fetchStatsHistory: () => Promise<void>;
  fetchHotFortunes: () => Promise<void>;
  addFavorite: (fortune: Fortune) => void;
  removeFavorite: (id: string) => void;
  removeFavorites: (ids: string[]) => void;
  isFavorited: (fortuneId: number) => boolean;
  loadFavorites: () => void;
  loadDrawHistory: () => void;
  addDrawHistory: (fortune: Fortune, drawnAt?: string) => void;
  clearDrawHistory: () => void;
  loadTodayFortuneFromHistory: () => void;
  clearUnreadFavorites: () => void;
  markStatsVisited: () => void;
  checkStatsNewTip: () => void;
  checkIsFirstDrawToday: () => void;
  checkIsFirstDrawTodayInternal: () => boolean;
}

const FAVORITES_KEY = 'fortune_favorites';
const TODAY_DRAWN_KEY = 'fortune_today_drawn';
const DRAW_HISTORY_KEY = 'fortune_draw_history';
const UNREAD_FAVORITES_KEY = 'fortune_unread_favorites';
const LAST_STATS_VISIT_KEY = 'fortune_last_stats_visit';
const FIRST_DRAW_KEY = 'fortune_first_draw';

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
  hotFortunes: null,
  isDrawing: false,
  isComparing: false,
  todayDrawn: false,
  todayDrawTime: null,
  isTodayFortuneLoaded: false,
  unreadFavoriteCount: 0,
  showStatsNewTip: false,
  isFirstDrawToday: false,

  drawFortune: async () => {
    const wasFirstDraw = get().checkIsFirstDrawTodayInternal();
    set({ isDrawing: true, isFirstDrawToday: wasFirstDraw });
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
        if (wasFirstDraw) {
          localStorage.setItem(FIRST_DRAW_KEY, getTodayString());
        }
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

  fetchHotFortunes: async () => {
    try {
      const response = await fetch('/api/fortune/stats/hot');
      const result = await response.json();
      if (result.success) {
        set({ hotFortunes: result.data });
      }
    } catch (error) {
      console.error('Failed to fetch hot fortunes:', error);
    }
  },

  addFavorite: (fortune: Fortune) => {
    const { favorites, unreadFavoriteCount } = get();
    const newFavorite: Favorite = {
      id: `${fortune.id}-${Date.now()}`,
      fortune,
      date: getTodayString(),
    };
    const updated = [...favorites, newFavorite];
    const newUnreadCount = unreadFavoriteCount + 1;
    set({ favorites: updated, unreadFavoriteCount: newUnreadCount });
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
    localStorage.setItem(UNREAD_FAVORITES_KEY, String(newUnreadCount));
  },

  removeFavorite: (id: string) => {
    const { favorites } = get();
    const updated = favorites.filter((f) => f.id !== id);
    set({ favorites: updated });
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
  },

  removeFavorites: (ids: string[]) => {
    const { favorites } = get();
    const idSet = new Set(ids);
    const updated = favorites.filter((f) => !idSet.has(f.id));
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
      const unreadStr = localStorage.getItem(UNREAD_FAVORITES_KEY);
      if (unreadStr) {
        set({ unreadFavoriteCount: parseInt(unreadStr, 10) || 0 });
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

  clearUnreadFavorites: () => {
    set({ unreadFavoriteCount: 0 });
    localStorage.setItem(UNREAD_FAVORITES_KEY, '0');
  },

  markStatsVisited: () => {
    set({ showStatsNewTip: false });
    localStorage.setItem(LAST_STATS_VISIT_KEY, getTodayString());
  },

  checkStatsNewTip: () => {
    try {
      const lastVisit = localStorage.getItem(LAST_STATS_VISIT_KEY);
      const today = getTodayString();
      if (lastVisit !== today) {
        set({ showStatsNewTip: true });
      }
    } catch (error) {
      console.error('Failed to check stats new tip:', error);
    }
  },

  checkIsFirstDrawTodayInternal: (): boolean => {
    try {
      const firstDrawDate = localStorage.getItem(FIRST_DRAW_KEY);
      const today = getTodayString();
      return firstDrawDate !== today;
    } catch {
      return true;
    }
  },

  checkIsFirstDrawToday: () => {
    try {
      const firstDrawDate = localStorage.getItem(FIRST_DRAW_KEY);
      const today = getTodayString();
      const isFirst = firstDrawDate !== today;
      set({ isFirstDrawToday: isFirst });
    } catch (error) {
      console.error('Failed to check first draw:', error);
    }
  },
}));

export default useFortuneStore;
