import { Home, Heart, BarChart3, Sparkles, Scale, BookOpen } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const navItems = [
  { path: '/', icon: Home, label: '求签' },
  { path: '/compare', icon: Scale, label: '对比' },
  { path: '/encyclopedia', icon: BookOpen, label: '百科' },
  { path: '/wishing-pool', icon: Sparkles, label: '许愿' },
  { path: '/favorites', icon: Heart, label: '收藏' },
  { path: '/stats', icon: BarChart3, label: '统计' },
];

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-paper-50/95 backdrop-blur-sm border-t border-gold-300/50 shadow-lg">
      <div className="max-w-lg mx-auto flex justify-around items-center h-16 px-2">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) => `
              flex flex-col items-center justify-center gap-1 px-3 py-2 flex-1
              transition-all duration-300
              ${isActive
                ? 'text-vermilion-500 scale-105'
                : 'text-ink-400 hover:text-ink-600'
              }
            `}
          >
            <item.icon className="w-5 h-5" />
            <span className="text-xs font-serif">{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
