import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import useFortuneStore from '../stores/useFortuneStore';
import FortuneTube from '../components/FortuneTube';
import FortuneCard from '../components/FortuneCard';
import PosterModal from '../components/PosterModal';
import InterpretationModal from '../components/InterpretationModal';
import DailyFortuneCalendar from '../components/DailyFortuneCalendar';
import DailyReminder from '../components/DailyReminder';
import FortuneCommentBoard from '../components/FortuneCommentBoard';
import useSoundStore from '../stores/useSoundStore';
import { RefreshCw, Share2, Sparkles, ScrollText, X, Calendar, Scale, Clock } from 'lucide-react';
import type { DrawHistoryItem } from '../../shared/types';

export default function Home() {
  const navigate = useNavigate();
  const { currentFortune, isDrawing, drawFortune, isFavorited, addFavorite, removeFavorite, loadFavorites, loadDrawHistory, loadTodayFortuneFromHistory, todayDrawTime, isTodayFortuneLoaded, isFirstDrawToday, checkIsFirstDrawToday } = useFortuneStore();
  const { playFortuneResult, playClick } = useSoundStore();
  const [showCard, setShowCard] = useState(false);
  const [showPoster, setShowPoster] = useState(false);
  const [showInterpretation, setShowInterpretation] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDateFortune, setSelectedDateFortune] = useState<DrawHistoryItem | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [isNewlyDrawn, setIsNewlyDrawn] = useState(false);
  const playedRef = useRef(false);

  const { drawHistory } = useFortuneStore();

  useEffect(() => {
    loadFavorites();
    loadDrawHistory();
    checkIsFirstDrawToday();

    const state = useFortuneStore.getState();
    if (state.todayDrawn && state.drawHistory.length > 0) {
      state.loadTodayFortuneFromHistory();
    } else {
      useFortuneStore.setState({ isTodayFortuneLoaded: true });
    }
  }, [loadFavorites, loadDrawHistory, loadTodayFortuneFromHistory, checkIsFirstDrawToday]);

  useEffect(() => {
    if (currentFortune && !isDrawing && isNewlyDrawn) {
      const timer = setTimeout(() => setShowCard(true), 800);
      return () => clearTimeout(timer);
    }
  }, [currentFortune, isDrawing, isNewlyDrawn]);

  useEffect(() => {
    if (currentFortune && !isDrawing && isNewlyDrawn && !playedRef.current) {
      playedRef.current = true;
      const resultTimer = setTimeout(() => {
        playFortuneResult(currentFortune.level);
      }, 1000);
      return () => clearTimeout(resultTimer);
    }
    if (isDrawing) {
      playedRef.current = false;
    }
  }, [currentFortune, isDrawing, isNewlyDrawn, playFortuneResult]);

  const handleDraw = () => {
    setShowCard(false);
    setIsNewlyDrawn(true);
    drawFortune();
  };

  const handleToggleFavorite = () => {
    playClick();
    if (!currentFortune) return;
    if (isFavorited(currentFortune.id)) {
      const fav = useFortuneStore.getState().favorites.find(f => f.fortune.id === currentFortune.id);
      if (fav) {
        removeFavorite(fav.id);
      }
    } else {
      addFavorite(currentFortune);
    }
  };

  const handleRedraw = () => {
    playClick();
    if (window.confirm('确定要重新抽取吗？今日的签文将会替换。')) {
      localStorage.removeItem('fortune_today_drawn');
      setShowCard(false);
      setIsNewlyDrawn(true);
      useFortuneStore.setState({ todayDrawn: false, currentFortune: null, todayDrawTime: null });
      drawFortune();
    }
  };

  const handleSelectDate = (item: DrawHistoryItem | null, date: string) => {
    setSelectedDateFortune(item);
    setSelectedDate(date);
  };

  const formatDateDisplay = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
  };

  const formatDrawTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="min-h-screen pb-20 flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-md mb-8 animate-fade-in">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <button
              onClick={() => { playClick(); setShowCalendar(true); }}
              className="
                p-2 rounded-full bg-white/60 backdrop-blur-sm dark:bg-paper-600/60
                text-ink-500 hover:text-vermilion-500 hover:bg-white/80 dark:text-ink-300 dark:hover:text-gold-400 dark:hover:bg-paper-500/80
                transition-all duration-300
                shadow-sm hover:shadow
              "
              title="运势日历"
            >
              <Calendar className="w-5 h-5" />
            </button>
            <DailyReminder />
          </div>
          <h1 className="font-display text-4xl md:text-5xl text-vermilion-600 dark:text-vermilion-400">
            每日幸运签
          </h1>
          <button
            onClick={() => { playClick(); navigate('/history'); }}
            className="
              p-2 rounded-full bg-white/60 backdrop-blur-sm dark:bg-paper-600/60
              text-ink-500 hover:text-vermilion-500 hover:bg-white/80 dark:text-ink-300 dark:hover:text-gold-400 dark:hover:bg-paper-500/80
              transition-all duration-300
              shadow-sm hover:shadow
            "
            title="我的签筒"
          >
            <ScrollText className="w-5 h-5" />
          </button>
        </div>
        <p className="text-ink-500 dark:text-ink-300 font-serif text-center">
          {new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
        </p>
      </div>

      {!isTodayFortuneLoaded ? (
        <div className="text-center py-20">
          <div className="animate-spin w-10 h-10 border-4 border-gold-300 border-t-vermilion-500 rounded-full mx-auto mb-4" />
        </div>
      ) : !currentFortune ? (
        <div className="animate-fade-in">
          <FortuneTube
            onDraw={handleDraw}
            isDrawing={isDrawing}
            disabled={false}
            isFirstDrawToday={isFirstDrawToday}
          />
          <div className="mt-8 text-center">
            <button
              onClick={() => { playClick(); navigate('/compare'); }}
              className="
                inline-flex items-center gap-2 px-6 py-3
                bg-white border-2 border-gold-300 text-gold-600 dark:bg-paper-600 dark:border-gold-600 dark:text-gold-300
                rounded-full font-serif text-sm
                hover:bg-gold-50 hover:border-gold-400 dark:hover:bg-paper-500 dark:hover:border-gold-500
                transition-all duration-300
                active:scale-95
              "
            >
              <Scale className="w-4 h-4" />
              签文对比：事业 vs 感情
            </button>
          </div>
        </div>
      ) : (
        <div className="w-full max-w-md">
          {!isNewlyDrawn && currentFortune && (
            <div className="animate-fade-in">
              {todayDrawTime && (
                <div className="flex items-center justify-center gap-2 mb-4 text-ink-500 dark:text-ink-300 text-sm font-serif">
                  <Clock className="w-4 h-4" />
                  <span>今日 {formatDrawTime(todayDrawTime)} 已抽签</span>
                </div>
              )}
              <FortuneCard
                fortune={currentFortune}
                isFavorited={isFavorited(currentFortune.id)}
                onToggleFavorite={handleToggleFavorite}
                onInterpret={() => setShowInterpretation(true)}
                showAnimation={false}
              />
            </div>
          )}

          {isNewlyDrawn && showCard && (
            <FortuneCard
              fortune={currentFortune}
              isFavorited={isFavorited(currentFortune.id)}
              onToggleFavorite={handleToggleFavorite}
              onInterpret={() => setShowInterpretation(true)}
              showAnimation={true}
            />
          )}

          {(showCard || (!isNewlyDrawn && currentFortune)) && (
            <div className="mt-6 flex flex-col items-center gap-3 animate-fade-in">
              <div className="flex justify-center gap-3">
                <button
                  onClick={handleRedraw}
                  className="
                    flex items-center gap-2 px-5 py-3
                    bg-white border-2 border-gold-400 text-gold-600 dark:bg-paper-600 dark:border-gold-600 dark:text-gold-300
                    rounded-full font-serif text-sm
                    hover:bg-gold-50 hover:border-gold-500 dark:hover:bg-paper-500 dark:hover:border-gold-500
                    transition-all duration-300
                    active:scale-95
                  "
                >
                  <RefreshCw className="w-4 h-4" />
                  再抽一次
                </button>
                <button
                  onClick={() => { playClick(); setShowPoster(true); }}
                  className="
                    flex items-center gap-2 px-5 py-3
                    bg-gradient-to-r from-vermilion-500 to-vermilion-600
                    text-white rounded-full font-serif text-sm
                    shadow-md hover:shadow-lg
                    transition-all duration-300
                    active:scale-95
                  "
                >
                  <Share2 className="w-4 h-4" />
                  分享海报
                </button>
              </div>
              <button
                onClick={() => { playClick(); navigate('/wishing-pool', { state: { fromFortune: true } }); }}
                className="
                  flex items-center gap-2 px-6 py-3
                  bg-gradient-to-r from-gold-400 to-gold-500
                  text-white rounded-full font-serif text-sm
                  shadow-md hover:shadow-lg
                  transition-all duration-300
                  active:scale-95
                "
              >
                <Sparkles className="w-4 h-4" />
                去许愿池许愿
              </button>
            </div>
          )}

          {(showCard || (!isNewlyDrawn && currentFortune)) && currentFortune && (
            <FortuneCommentBoard fortune={currentFortune} />
          )}

          {isNewlyDrawn && !showCard && isDrawing && (
            <div className="text-center py-20">
              <div className="animate-spin w-12 h-12 border-4 border-gold-300 border-t-vermilion-500 rounded-full mx-auto mb-4" />
              <p className="text-ink-500 dark:text-ink-300 font-serif">正在求签...</p>
            </div>
          )}
        </div>
      )}

      <div className="mt-12 text-center text-ink-400 dark:text-ink-400 text-sm max-w-xs">
        <p>心诚则灵，每日一签</p>
        <p className="mt-1">愿你今日诸事顺遂</p>
      </div>

      {currentFortune && (
        <PosterModal
          fortune={currentFortune}
          isOpen={showPoster}
          onClose={() => setShowPoster(false)}
        />
      )}

      {currentFortune && (
        <InterpretationModal
          fortune={currentFortune}
          isOpen={showInterpretation}
          onClose={() => setShowInterpretation(false)}
        />
      )}

      {showCalendar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md animate-slide-up">
            <button
              onClick={() => { playClick(); setShowCalendar(false); }}
              className="
                absolute -top-2 -right-2 z-10
                w-8 h-8 flex items-center justify-center
                bg-white dark:bg-paper-700 rounded-full shadow-md
                text-ink-500 dark:text-ink-300 hover:text-vermilion-500
                transition-all duration-300
                hover:scale-110 active:scale-95
              "
            >
              <X className="w-5 h-5" />
            </button>
            <div className="mb-4 text-center">
              <h2 className="font-display text-3xl text-vermilion-600">
                运势日历
              </h2>
              <p className="text-ink-400 text-sm mt-1">回顾你的每日运势</p>
            </div>
            <DailyFortuneCalendar
              drawHistory={drawHistory}
              onSelectDate={handleSelectDate}
            />
          </div>
        </div>
      )}

      {selectedDate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md animate-slide-up">
            <button
              onClick={() => {
                playClick();
                setSelectedDate('');
                setSelectedDateFortune(null);
              }}
              className="
                absolute -top-2 -right-2 z-10
                w-8 h-8 flex items-center justify-center
                bg-white dark:bg-paper-700 rounded-full shadow-md
                text-ink-500 dark:text-ink-300 hover:text-vermilion-500
                transition-all duration-300
                hover:scale-110 active:scale-95
              "
            >
              <X className="w-5 h-5" />
            </button>
            <div className="mb-4 text-center">
              <h2 className="font-display text-2xl text-vermilion-600">
                {formatDateDisplay(selectedDate)}
              </h2>
            </div>
            {selectedDateFortune ? (
              <FortuneCard
                fortune={selectedDateFortune.fortune}
                isFavorited={isFavorited(selectedDateFortune.fortune.id)}
                onToggleFavorite={() => {
                  playClick();
                  if (isFavorited(selectedDateFortune.fortune.id)) {
                    const fav = useFortuneStore.getState().favorites.find(f => f.fortune.id === selectedDateFortune.fortune.id);
                    if (fav) {
                      removeFavorite(fav.id);
                    }
                  } else {
                    addFavorite(selectedDateFortune.fortune);
                  }
                }}
                showAnimation={false}
              />
            ) : (
              <div className="paper-texture gold-border rounded-xl p-8 text-center">
                <div className="text-6xl mb-4">📜</div>
                <p className="text-ink-500 dark:text-ink-300 font-serif">当日未抽签</p>
                <p className="text-ink-400 dark:text-ink-400 text-sm mt-2">心诚则灵，每日一签</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
