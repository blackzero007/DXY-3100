import { useEffect } from 'react';
import useThemeStore from '../stores/useThemeStore';

export function useTheme() {
  const { theme, isDark, toggleTheme, initTheme } = useThemeStore();

  useEffect(() => {
    initTheme();
  }, [initTheme]);

  return {
    theme,
    toggleTheme,
    isDark
  };
} 
