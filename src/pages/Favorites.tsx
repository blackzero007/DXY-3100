import { useEffect, useState } from 'react';
import useFortuneStore from '../stores/useFortuneStore';
import { Trash2, Calendar, Share2, BookOpen } from 'lucide-react';
import type { Favorite } from '../../shared/types';
import PosterModal from '../components/PosterModal';
import InterpretationModal from '../components/InterpretationModal';

const levelColors: Record<string, string> = {
  '上上签': 'bg-amber-100 text-amber-800 border-amber-300',
  '上签': 'bg-rose-100 text-rose-800 border-rose-300',
  '中签': 'bg-emerald-100 text-emerald-800 border-emerald-300',
  '下签': 'bg-gray-100 text-gray-800 border-gray-300',
};

export default function Favorites() {
  const { favorites, removeFavorite, loadFavorites } = useFortuneStore();
  const [selectedFortune, setSelectedFortune] = useState<Favorite | null>(null);
  const [showPoster, setShowPoster] = useState(false);
  const [showInterpretation, setShowInterpretation] = useState(false);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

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
    <div className="min-h-screen pb-20 px-4 py-6">
      <div className="max-w-md mx-auto">
        <h1 className="font-display text-3xl text-vermilion-600 text-center mb-6">
          我的收藏
        </h1>

        {favorites.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">📜</div>
            <p className="text-ink-500 font-serif mb-2">还没有收藏的签文</p>
            <p className="text-ink-400 text-sm">去首页抽取你的今日幸运签吧</p>
          </div>
        ) : (
          <div className="space-y-4">
            {[...favorites].reverse().map((fav, index) => (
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

        {favorites.length > 0 && (
          <p className="text-center text-ink-400 text-sm mt-6">
            共收藏了 {favorites.length} 支签文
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
