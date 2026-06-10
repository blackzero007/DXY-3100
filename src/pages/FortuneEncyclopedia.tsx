import { useState, useEffect, useMemo } from 'react';
import { Search, X, BookOpen, Heart, Sparkles } from 'lucide-react';
import type { Fortune, FortuneLevel } from '../../shared/types';
import FortuneCard from '../components/FortuneCard';
import FortuneCommentBoard from '../components/FortuneCommentBoard';
import useFortuneStore from '../stores/useFortuneStore';
import useSoundStore from '../stores/useSoundStore';

const LEVELS: FortuneLevel[] = ['上上签', '上签', '中签', '下签'];

const levelOrder: Record<FortuneLevel, number> = {
  '上上签': 0,
  '上签': 1,
  '中签': 2,
  '下签': 3,
};

const levelColors: Record<string, { bg: string; text: string; border: string; dot: string }> = {
  '上上签': { bg: 'from-amber-100 to-yellow-200 dark:from-amber-900/40 dark:to-yellow-900/40', text: 'text-amber-800 dark:text-amber-300', border: 'border-amber-400 dark:border-amber-700', dot: 'bg-amber-400 dark:bg-amber-700' },
  '上签': { bg: 'from-rose-100 to-pink-200 dark:from-rose-900/40 dark:to-pink-900/40', text: 'text-rose-800 dark:text-rose-300', border: 'border-rose-400 dark:border-rose-700', dot: 'bg-rose-400 dark:bg-rose-700' },
  '中签': { bg: 'from-emerald-100 to-green-200 dark:from-emerald-900/40 dark:to-green-900/40', text: 'text-emerald-800 dark:text-emerald-300', border: 'border-emerald-400 dark:border-emerald-700', dot: 'bg-emerald-400 dark:bg-emerald-700' },
  '下签': { bg: 'from-gray-100 to-slate-200 dark:from-gray-800/40 dark:to-slate-800/40', text: 'text-slate-700 dark:text-slate-300', border: 'border-gray-400 dark:border-gray-600', dot: 'bg-gray-400 dark:bg-gray-600' },
};

export default function FortuneEncyclopedia() {
  const [fortunes, setFortunes] = useState<Fortune[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeLevel, setActiveLevel] = useState<FortuneLevel | '全部'>('全部');
  const [selectedFortune, setSelectedFortune] = useState<Fortune | null>(null);
  const { isFavorited, addFavorite, removeFavorite, loadFavorites } = useFortuneStore();
  const { playClick } = useSoundStore();

  useEffect(() => {
    loadFavorites();
    fetchFortunes();
  }, [loadFavorites]);

  const fetchFortunes = async () => {
    try {
      const response = await fetch('/api/fortune/list');
      const result = await response.json();
      if (result.success) {
        setFortunes(result.data);
      }
    } catch (error) {
      console.error('Failed to fetch fortunes:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredFortunes = useMemo(() => {
    let result = fortunes;

    if (activeLevel !== '全部') {
      result = result.filter(f => f.level === activeLevel);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.trim().toLowerCase();
      result = result.filter(f =>
        f.fortune.toLowerCase().includes(query) ||
        f.poem.toLowerCase().includes(query) ||
        f.poemAuthor.toLowerCase().includes(query) ||
        f.good.toLowerCase().includes(query) ||
        f.bad.toLowerCase().includes(query) ||
        f.luckyColor.toLowerCase().includes(query)
      );
    }

    return result.sort((a, b) => levelOrder[a.level] - levelOrder[b.level] || a.id - b.id);
  }, [fortunes, activeLevel, searchQuery]);

  const groupedFortunes = useMemo(() => {
    const groups: Record<FortuneLevel, Fortune[]> = {
      '上上签': [],
      '上签': [],
      '中签': [],
      '下签': [],
    };

    filteredFortunes.forEach(f => {
      groups[f.level].push(f);
    });

    return LEVELS.filter(level => groups[level].length > 0).map(level => ({
      level,
      items: groups[level],
    }));
  }, [filteredFortunes]);

  const levelCounts = useMemo(() => {
    const counts: Record<string, number> = { '全部': fortunes.length };
    LEVELS.forEach(level => {
      counts[level] = fortunes.filter(f => f.level === level).length;
    });
    return counts;
  }, [fortunes]);

  const handleToggleFavorite = (fortune: Fortune) => {
    playClick();
    if (isFavorited(fortune.id)) {
      const fav = useFortuneStore.getState().favorites.find(f => f.fortune.id === fortune.id);
      if (fav) removeFavorite(fav.id);
    } else {
      addFavorite(fortune);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pb-20 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-gold-300 border-t-vermilion-500 rounded-full mx-auto mb-4" />
          <p className="text-ink-500 dark:text-ink-300 font-serif">翻阅签典...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20 px-4 py-6">
      <div className="max-w-md mx-auto">
        <h1 className="font-display text-3xl text-vermilion-600 dark:text-vermilion-400 text-center mb-2">
          灵签百科
        </h1>
        <p className="text-ink-400 dark:text-ink-400 text-center text-sm mb-5 font-serif">
          共收录 {fortunes.length} 支签文，按等级分组览阅
        </p>

        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-300 dark:text-ink-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="搜索签文、诗句、宜忌..."
            className="
              w-full pl-10 pr-10 py-2.5
              bg-white/80 backdrop-blur-sm dark:bg-paper-600/80
              border border-gold-200 rounded-full dark:border-gold-700
              text-ink-700 text-sm font-serif dark:text-ink-950
              placeholder:text-ink-300 dark:placeholder:text-ink-400
              focus:outline-none focus:border-gold-400 focus:ring-2 focus:ring-gold-200
              dark:focus:border-gold-500 dark:focus:ring-gold-900
              transition-all duration-300
            "
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-300 hover:text-ink-500 dark:text-ink-400 dark:hover:text-ink-200 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex gap-2 mb-6 overflow-x-auto scrollbar-hide pb-1">
          {(['全部', ...LEVELS] as const).map(level => {
            const isActive = activeLevel === level;
            const colors = level !== '全部' ? levelColors[level] : null;
            return (
              <button
                key={level}
                onClick={() => { playClick(); setActiveLevel(level); }}
                className={`
                  flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-serif
                  whitespace-nowrap transition-all duration-300 flex-shrink-0
                  ${isActive
                    ? (colors
                      ? `bg-gradient-to-r ${colors.bg} ${colors.text} border ${colors.border} shadow-sm`
                      : 'bg-vermilion-500 text-white shadow-sm dark:bg-vermilion-700')
                    : 'bg-white/60 text-ink-500 border border-gold-200 hover:bg-white/80 dark:bg-paper-600/60 dark:text-ink-300 dark:border-gold-700 dark:hover:bg-paper-500/80'
                  }
                `}
              >
                {colors && isActive && <Sparkles className="w-3 h-3" />}
                {level}
                <span className="text-xs opacity-70">{levelCounts[level]}</span>
              </button>
            );
          })}
        </div>

        {filteredFortunes.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <p className="text-ink-500 dark:text-ink-300 font-serif mb-2">未找到匹配的签文</p>
            <p className="text-ink-400 dark:text-ink-400 text-sm">试试其他关键词或筛选条件</p>
          </div>
        ) : (
          <div className="space-y-6">
            {groupedFortunes.map(group => {
              const colors = levelColors[group.level];
              return (
                <div key={group.level}>
                  <div className="flex items-center gap-2 mb-3">
                    <div className={`w-2.5 h-2.5 rounded-full ${colors.dot}`} />
                    <h2 className={`font-display text-lg ${colors.text}`}>
                      {group.level}
                    </h2>
                    <span className="text-ink-400 dark:text-ink-400 text-xs">
                      {group.items.length} 支
                    </span>
                    <div className="flex-1 h-px bg-gold-200 dark:bg-gold-800" />
                  </div>

                  <div className="grid grid-cols-1 gap-2">
                    {group.items.map((fortune, index) => (
                      <button
                        key={fortune.id}
                        onClick={() => { playClick(); setSelectedFortune(fortune); }}
                        className="
                          w-full text-left paper-texture rounded-lg border border-gold-200 dark:border-gold-800
                          p-3 shadow-sm hover:shadow-md
                          transition-all duration-300
                          animate-fade-in
                          group
                        "
                        style={{ animationDelay: `${index * 0.03}s` }}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`
                              w-8 h-8 rounded-full flex items-center justify-center
                              bg-gradient-to-r ${colors.bg} ${colors.text}
                              text-xs font-display font-bold flex-shrink-0
                            `}
                          >
                            {fortune.id}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-0.5">
                              <span className="font-display text-base text-ink-800 dark:text-ink-950 truncate">
                                {fortune.fortune}
                              </span>
                            </div>
                            <p className="text-ink-500 dark:text-ink-300 text-xs line-clamp-1 font-serif">
                              「{fortune.poem}」
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            <div
                              className="w-4 h-4 rounded-full border border-white shadow-sm"
                              style={{ backgroundColor: fortune.luckyColorHex }}
                              title={fortune.luckyColor}
                            />
                            <BookOpen className="w-4 h-4 text-ink-300 dark:text-ink-400 group-hover:text-vermilion-400 transition-colors" />
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {filteredFortunes.length > 0 && (
          <p className="text-center text-ink-400 dark:text-ink-400 text-sm mt-6 font-serif">
            {searchQuery || activeLevel !== '全部'
              ? `找到 ${filteredFortunes.length} 支签文`
              : `共 ${fortunes.length} 支签文`
            }
          </p>
        )}
      </div>

      {selectedFortune && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in overflow-y-auto">
          <div className="relative w-full max-w-md my-8 animate-slide-up">
            <button
              onClick={() => { playClick(); setSelectedFortune(null); }}
              className="
                sticky top-0 z-10 float-right
                w-8 h-8 flex items-center justify-center
                bg-white rounded-full shadow-md dark:bg-paper-700
                text-ink-500 hover:text-vermilion-500 dark:text-ink-300 dark:hover:text-gold-400
                transition-all duration-300
                hover:scale-110 active:scale-95
              "
            >
              <X className="w-5 h-5" />
            </button>
            <div className="clear-both" />
            <FortuneCard
              fortune={selectedFortune}
              isFavorited={isFavorited(selectedFortune.id)}
              onToggleFavorite={() => handleToggleFavorite(selectedFortune)}
              showAnimation={false}
            />
            <FortuneCommentBoard fortune={selectedFortune} />
            <div className="h-4" />
          </div>
        </div>
      )}
    </div>
  );
}
