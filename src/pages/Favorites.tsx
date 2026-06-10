import { useEffect, useState, useMemo } from 'react';
import useFortuneStore from '../stores/useFortuneStore';
import { Trash2, Calendar, Share2, BookOpen } from 'lucide-react';
import type { Favorite, FortuneLevel } from '../../shared/types';
import PosterModal from '../components/PosterModal';
import InterpretationModal from '../components/InterpretationModal';

const levelColors: Record<string, string> = {
  '上上签': 'bg-amber-100 text-amber-800 border-amber-300',
  '上签': 'bg-rose-100 text-rose-800 border-rose-300',
  '中签': 'bg-emerald-100 text-emerald-800 border-emerald-300',
  '下签': 'bg-gray-100 text-gray-800 border-gray-300',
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
  const { favorites, removeFavorite, loadFavorites, clearUnreadFavorites } = useFortuneStore();
  const [selectedFortune, setSelectedFortune] = useState<Favorite | null>(null);
  const [showPoster, setShowPoster] = useState(false);
  const [showInterpretation, setShowInterpretation] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState<'全部' | FortuneLevel>('全部');

  const filteredFavorites = useMemo(() => {
    if (selectedLevel === '全部') {
      return favorites;
    }
    return favorites.filter(fav => fav.fortune.level === selectedLevel);
  }, [favorites, selectedLevel]);

  useEffect(() => {
    loadFavorites();
    clearUnreadFavorites();
  }, [loadFavorites, clearUnreadFavorites]);

  const handleDelete = (e: React.MouseEvent, fav: Favorite) => {
    e.stopPropagation();
    if (window.confirm('确定要删除这条收藏吗？')) {
      removeFavorite(fav.id);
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

  return (
    <div className="min-h-screen pb-20 py-6">
      <div className="max-w-md mx-auto px-4">
        <h1 className="font-display text-3xl text-vermilion-600 text-center mb-4">
          我的收藏
        </h1>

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
                      : 'bg-white text-ink-600 border-ink-200 hover:border-ink-300 hover:bg-ink-50'
                    }
                  `}
                >
                  <span>{level}</span>
                  <span className={`
                    px-1.5 py-0.5 rounded-full text-xs min-w-[1.25rem] text-center
                    ${isActive ? 'bg-white/25 text-white' : 'bg-ink-100 text-ink-500'}
                  `}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {filteredFavorites.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">📜</div>
            <p className="text-ink-500 font-serif mb-2">
              {selectedLevel === '全部' ? '还没有收藏的签文' : `没有${selectedLevel}的收藏`}
            </p>
            <p className="text-ink-400 text-sm">
              {selectedLevel === '全部' ? '去首页抽取你的今日幸运签吧' : '换个等级看看吧'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {[...filteredFavorites].reverse().map((fav, index) => (
              <div
                key={fav.id}
                className="
                  relative paper-texture rounded-lg border border-gold-200
                  p-4 shadow-sm hover:shadow-md
                  transition-all duration-300
                  animate-fade-in
                "
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="flex items-start justify-between mb-3">
                  <span
                    className={`
                      px-3 py-1 rounded-full text-sm font-display
                      border ${levelColors[fav.fortune.level] || levelColors['中签']}
                    `}
                  >
                    {fav.fortune.level}
                  </span>
                  <div className="flex items-center gap-2 text-ink-400 text-sm">
                    <Calendar className="w-3 h-3" />
                    {fav.date}
                  </div>
                </div>

                <h3 className="font-display text-xl text-ink-800 mb-2">
                  {fav.fortune.fortune}
                </h3>

                <p className="text-ink-600 text-sm line-clamp-1 mb-3">
                  「{fav.fortune.poem}」
                </p>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-sm">
                    <span className="text-green-600">宜: {fav.fortune.good.split('、')[0]}</span>
                    <span className="text-vermilion-500">忌: {fav.fortune.bad.split('、')[0]}</span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => handleInterpret(e, fav)}
                      className="
                        p-2 text-ink-300 hover:text-vermilion-500
                        transition-colors duration-200
                        hover:bg-vermilion-50 rounded-full
                      "
                      title="AI解签"
                    >
                      <BookOpen className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => handleShare(e, fav)}
                      className="
                        p-2 text-ink-300 hover:text-gold-500
                        transition-colors duration-200
                        hover:bg-gold-50 rounded-full
                      "
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => handleDelete(e, fav)}
                      className="
                        p-2 text-ink-300 hover:text-vermilion-500
                        transition-colors duration-200
                        hover:bg-vermilion-50 rounded-full
                      "
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {filteredFavorites.length > 0 && (
          <p className="text-center text-ink-400 text-sm mt-6">
            {selectedLevel === '全部'
              ? `共收藏了 ${favorites.length} 支签文`
              : `${selectedLevel}共 ${filteredFavorites.length} 支（总计 ${favorites.length} 支）`
            }
          </p>
        )}
      </div>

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
