import { useEffect, useState, useMemo } from 'react';
import useFortuneStore from '../stores/useFortuneStore';
import { Trash2, Calendar, Share2, BookOpen, Check, Square, CheckSquare2 } from 'lucide-react';
import type { Favorite, FortuneLevel } from '../../shared/types';
import PosterModal from '../components/PosterModal';
import InterpretationModal from '../components/InterpretationModal';

const levelColors: Record<string, string> = {
  '上上签': 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-700',
  '上签': 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-900/30 dark:text-rose-300 dark:border-rose-700',
  '中签': 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-700',
  '下签': 'bg-gray-100 text-gray-800 border-gray-300 dark:bg-gray-800/30 dark:text-gray-300 dark:border-gray-600',
};

const levelActiveColors: Record<string, string> = {
  '全部': 'bg-vermilion-500 text-white border-vermilion-500 shadow-md',
  '上上签': 'bg-amber-500 text-white border-amber-500 shadow-md',
  '上签': 'bg-rose-500 text-white border-rose-500 shadow-md',
  '中签': 'bg-emerald-500 text-white border-emerald-500 shadow-md',
  '下签': 'bg-gray-500 text-white border-gray-500 shadow-md',
};

const filterLevels: Array<'全部' | FortuneLevel> = ['全部', '上上签', '上签', '中签', '下签'];

export default function Favorites() {
  const { favorites, removeFavorite, removeFavorites, loadFavorites, clearUnreadFavorites } = useFortuneStore();
  const [selectedFortune, setSelectedFortune] = useState<Favorite | null>(null);
  const [showPoster, setShowPoster] = useState(false);
  const [showInterpretation, setShowInterpretation] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState<'全部' | FortuneLevel>('全部');
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const filteredFavorites = useMemo(() => {
    if (selectedLevel === '全部') {
      return favorites;
    }
    return favorites.filter(fav => fav.fortune.level === selectedLevel);
  }, [favorites, selectedLevel]);

  const reversedFavorites = useMemo(() => {
    return [...filteredFavorites].reverse();
  }, [filteredFavorites]);

  const allSelected = useMemo(() => {
    return reversedFavorites.length > 0 && reversedFavorites.every(fav => selectedIds.has(fav.id));
  }, [reversedFavorites, selectedIds]);

  const selectedCount = selectedIds.size;

  useEffect(() => {
    loadFavorites();
    clearUnreadFavorites();
  }, [loadFavorites, clearUnreadFavorites]);

  useEffect(() => {
    if (!isEditMode) {
      setSelectedIds(new Set());
    }
  }, [isEditMode]);

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(reversedFavorites.map(fav => fav.id)));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleDelete = (e: React.MouseEvent, fav: Favorite) => {
    e.stopPropagation();
    if (window.confirm('确定要删除这条收藏吗？')) {
      removeFavorite(fav.id);
    }
  };

  const handleBatchDelete = () => {
    if (selectedCount === 0) return;
    if (window.confirm(`确定要删除选中的 ${selectedCount} 条收藏吗？`)) {
      removeFavorites(Array.from(selectedIds));
      setSelectedIds(new Set());
      setIsEditMode(false);
    }
  };

  const handleShare = (e: React.MouseEvent, fav: Favorite) => {
    e.stopPropagation();
    setSelectedFortune(fav);
    setShowPoster(true);
  };

  const handleInterpret = (e: React.MouseEvent, fav: Favorite) => {
    e.stopPropagation();
    setSelectedFortune(fav);
    setShowInterpretation(true);
  };

  const handleCardClick = (fav: Favorite) => {
    if (isEditMode) {
      toggleSelectOne(fav.id);
    }
  };

  return (
    <div className="min-h-screen pb-20 py-6">
      <div className="max-w-md mx-auto px-4">
        <div className="flex items-center justify-between mb-4">
          <div className="w-12" />
          <h1 className="font-display text-3xl text-vermilion-600 dark:text-vermilion-400 text-center">
            我的收藏
          </h1>
          {favorites.length > 0 ? (
            <button
              onClick={() => setIsEditMode(!isEditMode)}
              className={`
                w-12 text-sm font-serif transition-colors duration-200 text-right
                ${isEditMode ? 'text-vermilion-600 dark:text-gold-400' : 'text-ink-500 hover:text-vermilion-500 dark:text-ink-300 dark:hover:text-gold-400'}
              `}
            >
              {isEditMode ? '完成' : '编辑'}
            </button>
          ) : (
            <div className="w-12" />
          )}
        </div>

        {!isEditMode && (
          <div className="-mx-4 mb-6 overflow-x-auto scrollbar-hide">
            <div className="flex gap-2 px-4 py-1">
              {filterLevels.map((level) => {
                const isActive = selectedLevel === level;
                const count = level === '全部'
                  ? favorites.length
                  : favorites.filter(f => f.fortune.level === level).length;
                return (
                  <button
                    key={level}
                    onClick={() => setSelectedLevel(level)}
                    className={`
                      flex items-center gap-1 px-4 py-2 rounded-full text-sm font-display
                      border whitespace-nowrap transition-all duration-200
                      ${isActive
                        ? levelActiveColors[level]
                        : 'bg-white text-ink-600 border-ink-200 hover:border-ink-300 hover:bg-ink-50 dark:bg-paper-600 dark:text-ink-300 dark:border-ink-600 dark:hover:border-ink-500 dark:hover:bg-paper-500'
                      }
                    `}
                  >
                    <span>{level}</span>
                    <span className={`
                      px-1.5 py-0.5 rounded-full text-xs min-w-[1.25rem] text-center
                      ${isActive ? 'bg-white/25 text-white' : 'bg-ink-100 text-ink-500 dark:bg-ink-700 dark:text-ink-300'}
                    `}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {filteredFavorites.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">📜</div>
            <p className="text-ink-500 dark:text-ink-300 font-serif mb-2">
              {selectedLevel === '全部' ? '还没有收藏的签文' : `没有${selectedLevel}的收藏`}
            </p>
            <p className="text-ink-400 dark:text-ink-400 text-sm">
              {selectedLevel === '全部' ? '去首页抽取你的今日幸运签吧' : '换个等级看看吧'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {reversedFavorites.map((fav, index) => {
              const isSelected = selectedIds.has(fav.id);
              return (
                <div
                  key={fav.id}
                  onClick={() => handleCardClick(fav)}
                  className={`
                    relative paper-texture rounded-lg border
                    p-4 shadow-sm
                    transition-all duration-300
                    animate-fade-in
                    flex gap-3
                    ${isEditMode ? 'cursor-pointer' : ''}
                    ${isSelected
                      ? 'border-vermilion-400 bg-vermilion-50/50 shadow-vermilion-100 dark:border-vermilion-600 dark:bg-vermilion-900/20 dark:shadow-vermilion-900/20'
                      : 'border-gold-200 dark:border-gold-800 hover:shadow-md'
                    }
                  `}
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  {isEditMode && (
                    <div
                      className="flex items-center flex-shrink-0 pt-1"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSelectOne(fav.id);
                      }}
                    >
                      {isSelected ? (
                        <CheckSquare2 className="w-5 h-5 text-vermilion-500" />
                      ) : (
                        <Square className="w-5 h-5 text-ink-300" />
                      )}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-3">
                      <span
                        className={`
                          px-3 py-1 rounded-full text-sm font-display
                          border ${levelColors[fav.fortune.level] || levelColors['中签']}
                        `}
                      >
                        {fav.fortune.level}
                      </span>
                      <div className="flex items-center gap-2 text-ink-400 dark:text-ink-400 text-sm">
                        <Calendar className="w-3 h-3" />
                        {fav.date}
                      </div>
                    </div>

                    <h3 className="font-display text-xl text-ink-800 dark:text-ink-950 mb-2">
                      {fav.fortune.fortune}
                    </h3>

                    <p className="text-ink-600 dark:text-ink-300 text-sm line-clamp-1 mb-3">
                      「{fav.fortune.poem}」
                    </p>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 text-sm">
                        <span className="text-green-600">宜: {fav.fortune.good.split('、')[0]}</span>
                        <span className="text-vermilion-500">忌: {fav.fortune.bad.split('、')[0]}</span>
                      </div>

                      {!isEditMode && (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={(e) => handleInterpret(e, fav)}
                            className="
                              p-2 text-ink-300 dark:text-ink-400 hover:text-vermilion-500
                              transition-colors duration-200
                              hover:bg-vermilion-50 dark:hover:bg-vermilion-900/30 rounded-full
                            "
                            title="AI解签"
                          >
                            <BookOpen className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => handleShare(e, fav)}
                            className="
                              p-2 text-ink-300 dark:text-ink-400 hover:text-gold-500
                              transition-colors duration-200
                              hover:bg-gold-50 dark:hover:bg-gold-900/30 rounded-full
                            "
                          >
                            <Share2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => handleDelete(e, fav)}
                            className="
                              p-2 text-ink-300 dark:text-ink-400 hover:text-vermilion-500
                              transition-colors duration-200
                              hover:bg-vermilion-50 dark:hover:bg-vermilion-900/30 rounded-full
                            "
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {filteredFavorites.length > 0 && !isEditMode && (
          <p className="text-center text-ink-400 dark:text-ink-400 text-sm mt-6">
            {selectedLevel === '全部'
              ? `共收藏了 ${favorites.length} 支签文`
              : `${selectedLevel}共 ${filteredFavorites.length} 支（总计 ${favorites.length} 支）`
            }
          </p>
        )}
      </div>

      {isEditMode && filteredFavorites.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-40">
          <div className="max-w-md mx-auto px-4 pb-4 pt-3 bg-white/95 dark:bg-paper-700/95 backdrop-blur-sm border-t border-ink-100 dark:border-ink-700 shadow-lg">
            <div className="flex items-center justify-between">
              <button
                onClick={toggleSelectAll}
                className="
                  flex items-center gap-2 px-4 py-2 rounded-full
                  text-sm font-serif transition-all duration-200
                  ${allSelected
                    ? 'bg-vermilion-500 text-white'
                    : 'bg-ink-50 text-ink-600 border border-ink-200 hover:bg-ink-100 dark:bg-ink-800 dark:text-ink-300 dark:border-ink-600 dark:hover:bg-ink-700'
                  }
                "
              >
                {allSelected ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Square className="w-4 h-4" />
                )}
                {allSelected ? '取消全选' : '全选'}
              </button>

              <button
                onClick={handleBatchDelete}
                disabled={selectedCount === 0}
                className={`
                  flex items-center gap-2 px-5 py-2 rounded-full
                  text-sm font-serif transition-all duration-200
                  ${selectedCount > 0
                    ? 'bg-vermilion-500 text-white hover:bg-vermilion-600 active:scale-95 shadow-md shadow-vermilion-200'
                    : 'bg-ink-100 text-ink-400 dark:bg-ink-800 dark:text-ink-500 cursor-not-allowed'
                  }
                `}
              >
                <Trash2 className="w-4 h-4" />
                删除选中{selectedCount > 0 ? `(${selectedCount})` : ''}
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedFortune && (
        <PosterModal
          fortune={selectedFortune.fortune}
          isOpen={showPoster}
          onClose={() => setShowPoster(false)}
        />
      )}

      {selectedFortune && (
        <InterpretationModal
          fortune={selectedFortune.fortune}
          isOpen={showInterpretation}
          onClose={() => setShowInterpretation(false)}
        />
      )}
    </div>
  );
}
