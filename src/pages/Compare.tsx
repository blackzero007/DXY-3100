import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import useFortuneStore from '../stores/useFortuneStore';
import FortuneCard from '../components/FortuneCard';
import InterpretationModal from '../components/InterpretationModal';
import useSoundStore from '../stores/useSoundStore';
import { RefreshCw, Briefcase, Heart, ArrowLeft, Sparkles, Scale, AlertTriangle, X } from 'lucide-react';
import type { Fortune } from '../../shared/types';

export default function Compare() {
  const navigate = useNavigate();
  const { compareFortunes, isComparing, compareError, compareFortunesDraw, clearCompareFortunes, clearCompareError, isFavorited, addFavorite, removeFavorite, loadFavorites } = useFortuneStore();
  const { playShake, stopShake, playStickDraw, playFortuneResult, playClick } = useSoundStore();
  const [showCards, setShowCards] = useState(false);
  const [showInterpretation, setShowInterpretation] = useState(false);
  const [interpretationFortune, setInterpretationFortune] = useState<Fortune | null>(null);
  const playedRef = useRef(false);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  useEffect(() => {
    if (compareFortunes && !isComparing) {
      const timer = setTimeout(() => setShowCards(true), 500);
      return () => clearTimeout(timer);
    }
  }, [compareFortunes, isComparing]);

  useEffect(() => {
    if (isComparing) {
      playShake();
      playedRef.current = false;
      const drawTimer = setTimeout(() => {
        stopShake();
        playStickDraw();
        setTimeout(() => playStickDraw(), 200);
      }, 1800);
      return () => {
        clearTimeout(drawTimer);
        stopShake();
      };
    } else {
      stopShake();
    }
  }, [isComparing, playShake, stopShake, playStickDraw]);

  useEffect(() => {
    if (compareFortunes && !isComparing && !playedRef.current) {
      playedRef.current = true;
      const resultTimer = setTimeout(() => {
        playFortuneResult(compareFortunes.career.level);
        setTimeout(() => {
          playFortuneResult(compareFortunes.relationship.level);
        }, 800);
      }, 700);
      return () => clearTimeout(resultTimer);
    }
  }, [compareFortunes, isComparing, playFortuneResult]);

  const handleDraw = () => {
    playClick();
    setShowCards(false);
    clearCompareFortunes();
    clearCompareError();
    compareFortunesDraw();
  };

  const handleToggleFavorite = (fortune: Fortune) => {
    playClick();
    if (isFavorited(fortune.id)) {
      const fav = useFortuneStore.getState().favorites.find(f => f.fortune.id === fortune.id);
      if (fav) {
        removeFavorite(fav.id);
      }
    } else {
      addFavorite(fortune);
    }
  };

  const handleInterpret = (fortune: Fortune) => {
    playClick();
    setInterpretationFortune(fortune);
    setShowInterpretation(true);
  };

  const getLevelOrder = (level: string) => {
    const order: Record<string, number> = {
      '上上签': 4,
      '上签': 3,
      '中签': 2,
      '下签': 1,
    };
    return order[level] || 0;
  };

  const getComparisonResult = () => {
    if (!compareFortunes) return null;
    const careerLevel = getLevelOrder(compareFortunes.career.level);
    const relationshipLevel = getLevelOrder(compareFortunes.relationship.level);
    if (careerLevel > relationshipLevel) return 'career';
    if (relationshipLevel > careerLevel) return 'relationship';
    return 'equal';
  };

  const comparisonResult = getComparisonResult();

  return (
    <div className="min-h-screen pb-20 flex flex-col px-4 py-8">
      <div className="w-full max-w-6xl mx-auto mb-8 animate-fade-in">
        <div className="flex items-center justify-between mb-2">
          <button
            onClick={() => navigate(-1)}
            className="
              p-2 rounded-full bg-white/60 backdrop-blur-sm
              text-ink-500 hover:text-vermilion-500 hover:bg-white/80
              dark:bg-paper-600/60 dark:text-ink-300 dark:hover:text-gold-400 dark:hover:bg-paper-500/80
              transition-all duration-300
              shadow-sm hover:shadow
            "
            title="返回"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display text-4xl md:text-5xl text-vermilion-600 dark:text-vermilion-400 flex items-center gap-3">
            <Scale className="w-10 h-10" />
            签文对比
          </h1>
          <div className="w-9" />
        </div>
        <p className="text-ink-500 dark:text-ink-300 font-serif text-center">
          同时抽取事业签与感情签，直观对比运势差异
        </p>
      </div>

      {!compareFortunes ? (
        <div className="flex-1 flex flex-col items-center justify-center animate-fade-in">
          {compareError && (
            <div className="w-full max-w-md mb-6 animate-fade-in">
              <div className="bg-red-50 border border-red-200 dark:bg-red-900/30 dark:border-red-800 rounded-xl p-4 shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-0.5">
                    <AlertTriangle className="w-5 h-5 text-red-500" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-serif text-red-800 dark:text-red-300 font-medium mb-1">抽取失败</h3>
                    <p className="text-red-600 dark:text-red-400 text-sm">{compareError}</p>
                  </div>
                  <button
                    onClick={clearCompareError}
                    className="flex-shrink-0 p-1 rounded-full hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors"
                    title="关闭提示"
                  >
                    <X className="w-4 h-4 text-red-400 dark:text-red-500" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {!compareError && (
            <div className="text-center mb-8">
              <div className="flex justify-center gap-8 mb-6">
                <div className="text-center">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900/40 dark:to-blue-800/40 flex items-center justify-center mx-auto mb-3 shadow-lg">
                    <Briefcase className="w-10 h-10 text-blue-600" />
                  </div>
                  <p className="font-serif text-ink-700 dark:text-ink-300">事业运势</p>
                </div>
                <div className="flex items-center">
                  <Sparkles className="w-8 h-8 text-gold-500 animate-pulse" />
                </div>
                <div className="text-center">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-pink-100 to-pink-200 dark:from-pink-900/40 dark:to-pink-800/40 flex items-center justify-center mx-auto mb-3 shadow-lg">
                    <Heart className="w-10 h-10 text-pink-600" />
                  </div>
                  <p className="font-serif text-ink-700 dark:text-ink-300">感情运势</p>
                </div>
              </div>
              <p className="text-ink-500 dark:text-ink-300 font-serif max-w-md mx-auto">
                心诚则灵，点击下方按钮同时抽取两支签文，
                <br />
                对比今日事业与感情的运势差异
              </p>
            </div>
          )}

          {isComparing ? (
            <div className="text-center py-12">
              <div className="animate-spin w-12 h-12 border-4 border-gold-300 border-t-vermilion-500 rounded-full mx-auto mb-4" />
              <p className="text-ink-500 dark:text-ink-300 font-serif">正在求签...</p>
            </div>
          ) : (
            <button
              onClick={handleDraw}
              className="
                flex items-center gap-3 px-8 py-4
                bg-gradient-to-r from-vermilion-500 to-vermilion-600
                text-white rounded-full font-serif text-lg
                shadow-lg hover:shadow-xl
                transition-all duration-300
                active:scale-95
              "
            >
              {compareError ? (
                <>
                  <RefreshCw className="w-5 h-5" />
                  重新抽取
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  同时抽取两支签
                </>
              )}
            </button>
          )}
        </div>
      ) : (
        <div className="w-full max-w-6xl mx-auto flex-1">
          {comparisonResult && showCards && (
            <div className="text-center mb-6 animate-fade-in">
              <div className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-gold-100 to-amber-100 dark:from-gold-900/30 dark:to-amber-900/30 rounded-full border border-gold-300 dark:border-gold-700">
                <Sparkles className="w-5 h-5 text-gold-600" />
                <span className="font-serif text-gold-800 dark:text-gold-300">
                  {comparisonResult === 'equal'
                    ? '今日事业与感情运势旗鼓相当！'
                    : comparisonResult === 'career'
                    ? '今日事业运势更胜一筹！'
                    : '今日感情运势更为顺利！'}
                </span>
              </div>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-6 md:gap-8">
            <div className={`transition-all duration-700 ${showCards ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-10'}`}>
              <div className="text-center mb-4">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 dark:bg-blue-900/30 rounded-full">
                  <Briefcase className="w-4 h-4 text-blue-600" />
                  <span className="font-serif text-blue-700 dark:text-blue-300 font-medium">事业运势</span>
                  {comparisonResult === 'career' && (
                    <span className="ml-1 text-xs bg-gold-400 text-white px-2 py-0.5 rounded-full">更优</span>
                  )}
                </div>
              </div>
              <FortuneCard
                fortune={compareFortunes.career}
                isFavorited={isFavorited(compareFortunes.career.id)}
                onToggleFavorite={() => handleToggleFavorite(compareFortunes.career)}
                onInterpret={() => handleInterpret(compareFortunes.career)}
                showAnimation={false}
              />
            </div>

            <div className={`transition-all duration-700 delay-150 ${showCards ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-10'}`}>
              <div className="text-center mb-4">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-pink-100 dark:bg-pink-900/30 rounded-full">
                  <Heart className="w-4 h-4 text-pink-600" />
                  <span className="font-serif text-pink-700 dark:text-pink-300 font-medium">感情运势</span>
                  {comparisonResult === 'relationship' && (
                    <span className="ml-1 text-xs bg-gold-400 text-white px-2 py-0.5 rounded-full">更优</span>
                  )}
                </div>
              </div>
              <FortuneCard
                fortune={compareFortunes.relationship}
                isFavorited={isFavorited(compareFortunes.relationship.id)}
                onToggleFavorite={() => handleToggleFavorite(compareFortunes.relationship)}
                onInterpret={() => handleInterpret(compareFortunes.relationship)}
                showAnimation={false}
              />
            </div>
          </div>

          {isComparing ? (
            <div className="text-center py-20">
              <div className="animate-spin w-12 h-12 border-4 border-gold-300 border-t-vermilion-500 rounded-full mx-auto mb-4" />
              <p className="text-ink-500 dark:text-ink-300 font-serif">正在求签...</p>
            </div>
          ) : (
            showCards && (
              <div className="mt-8 flex flex-col items-center gap-4 animate-fade-in">
                <button
                  onClick={handleDraw}
                  className="
                    flex items-center gap-2 px-8 py-3
                    bg-gradient-to-r from-gold-400 to-gold-500
                    text-white rounded-full font-serif text-sm
                    shadow-md hover:shadow-lg
                    transition-all duration-300
                    active:scale-95
                  "
                >
                  <RefreshCw className="w-4 h-4" />
                  重新对比
                </button>
              </div>
            )
          )}
        </div>
      )}

      <div className="mt-12 text-center text-ink-400 dark:text-ink-400 text-sm max-w-xs mx-auto">
        <p>签文对比仅供娱乐参考</p>
        <p className="mt-1">事在人为，境由心造</p>
      </div>

      {interpretationFortune && (
        <InterpretationModal
          fortune={interpretationFortune}
          isOpen={showInterpretation}
          onClose={() => {
            setShowInterpretation(false);
            setInterpretationFortune(null);
          }}
        />
      )}
    </div>
  );
}
