import { create } from 'zustand';

type Theme = 'light' | 'dark';

const THEME_KEY = 'theme';

interface ThemeState {
  theme: Theme;
  isDark: boolean;
  initTheme: () => void;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const getInitialTheme = (): Theme => {
  try {
    const savedTheme = localStorage.getItem(THEME_KEY) as Theme;
    if (savedTheme === 'light' || savedTheme === 'dark') {
      return savedTheme;
    }
  } catch (e) {
    console.warn('Failed to load theme from localStorage:', e);
  }
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
};

const applyThemeToDOM = (theme: Theme) => {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.remove('light', 'dark');
  document.documentElement.classList.add(theme);
};

const useThemeStore = create<ThemeState>((set, get) => ({
  theme: 'light',
  isDark: false,

  initTheme: () => {
    const theme = getInitialTheme();
    applyThemeToDOM(theme);
    set({ theme, isDark: theme === 'dark' });
  },

  toggleTheme: () => {
    const { theme } = get();
    const newTheme: Theme = theme === 'light' ? 'dark' : 'light';
    applyThemeToDOM(newTheme);
    try {
      localStorage.setItem(THEME_KEY, newTheme);
    } catch (e) {
      console.warn('Failed to save theme to localStorage:', e);
    }
    set({ theme: newTheme, isDark: newTheme === 'dark' });
  },

  setTheme: (theme: Theme) => {
    applyThemeToDOM(theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {
      console.warn('Failed to save theme to localStorage:', e);
    }
    set({ theme, isDark: theme === 'dark' });
  },
}));

export default useThemeStore;
