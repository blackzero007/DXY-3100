import { Home, Heart, BarChart3, Sparkles, Scale, BookOpen } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import useFortuneStore from '../stores/useFortuneStore';

const navItems = [
  { path: '/', icon: Home, label: '求签' },
  { path: '/compare', icon: Scale, label: '对比' },
  { path: '/encyclopedia', icon: BookOpen, label: '百科' },
  { path: '/wishing-pool', icon: Sparkles, label: '许愿' },
  { path: '/favorites', icon: Heart, label: '收藏', badge: 'favorites' as const },
  { path: '/stats', icon: BarChart3, label: '统计', badge: 'stats' as const },
];

function Badge({ type }: { type: 'favorites' | 'stats' }) {
  const unreadFavoriteCount = useFortuneStore(state => state.unreadFavoriteCount);
  const showStatsNewTip = useFortuneStore(state => state.showStatsNewTip);

  if (type === 'favorites' && unreadFavoriteCount > 0) {
    return (
      <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-vermilion-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-md animate-pulse">
        {unreadFavoriteCount > 99 ? '99+' : unreadFavoriteCount}
      </span>
    );
  }

  if (type === 'stats' && showStatsNewTip) {
    return (
      <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-vermilion-500 rounded-full shadow-md animate-pulse" />
    );
  }

  return null;
}

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-paper-50/95 dark:bg-paper-800/95 backdrop-blur-sm border-t border-gold-300/50 dark:border-gold-700/50 shadow-lg">
      <div className="max-w-lg mx-auto flex justify-around items-center h-16 px-2">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) => `
              flex flex-col items-center justify-center gap-1 px-3 py-2 flex-1 relative
              transition-all duration-300
              ${isActive
                ? 'text-vermilion-500 dark:text-gold-400 scale-105'
                : 'text-ink-400 dark:text-ink-300 hover:text-ink-600 dark:hover:text-ink-200'
              }
            `}
          >
            <div className="relative">
              <item.icon className="w-5 h-5" />
              {item.badge && <Badge type={item.badge} />}
            </div>
            <span className="text-xs font-serif">{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
