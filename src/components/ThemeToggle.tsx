import { Sun, Moon } from 'lucide-react';
import useThemeStore from '../stores/useThemeStore';

export default function ThemeToggle() {
  const isDark = useThemeStore(state => state.isDark);
  const toggleTheme = useThemeStore(state => state.toggleTheme);

  return (
    <button
      onClick={toggleTheme}
      className={`
        fixed top-4 right-16 z-50
        w-11 h-11 flex items-center justify-center
        rounded-full backdrop-blur-md
        transition-all duration-500 ease-out
        shadow-lg hover:shadow-xl
        active:scale-95 hover:scale-105
        group overflow-hidden
        ${isDark
          ? 'bg-gradient-to-br from-amber-900/80 to-yellow-800/80 text-amber-200 border border-amber-700/60 hover:from-amber-800/90 hover:to-yellow-700/90'
          : 'bg-gradient-to-br from-amber-400/90 to-orange-400/90 text-white border border-amber-300/60 hover:from-amber-300/95 hover:to-orange-300/95'
        }
      `}
      title={isDark ? '切换到日间模式' : '切换到夜间模式'}
    >
      <div className="relative w-full h-full flex items-center justify-center">
        <Sun
          className={`w-5 h-5 drop-shadow-sm absolute transition-all duration-500 ease-out ${
            isDark
              ? 'opacity-0 rotate-90 scale-0 translate-y-3'
              : 'opacity-100 rotate-0 scale-100 translate-y-0'
          }`}
        />
        <Moon
          className={`w-5 h-5 drop-shadow-sm absolute transition-all duration-500 ease-out ${
            isDark
              ? 'opacity-100 rotate-0 scale-100 translate-y-0'
              : 'opacity-0 -rotate-90 scale-0 -translate-y-3'
          }`}
        />
      </div>
      {isDark && (
        <>
          <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse shadow-[0_0_8px_rgba(251,191,36,0.8)]" />
          <span className="absolute top-1.5 right-2 w-1 h-1 rounded-full bg-amber-200/60 animate-twinkle" style={{ animationDelay: '0s' }} />
          <span className="absolute top-2.5 left-2 w-0.5 h-0.5 rounded-full bg-amber-200/50 animate-twinkle" style={{ animationDelay: '0.5s' }} />
          <span className="absolute top-1 left-3 w-0.5 h-0.5 rounded-full bg-amber-300/40 animate-twinkle" style={{ animationDelay: '1s' }} />
        </>
      )}
      {!isDark && (
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-yellow-200/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      )}
    </button>
  );
}
