import { useState, useEffect, useRef } from 'react';
import type { Fortune } from '../../shared/types';
import { Heart, Sparkles, BookOpen, RotateCcw } from 'lucide-react';
import useSoundStore from '../stores/useSoundStore';
import useToastStore from '../stores/useToastStore';
import { formatFortuneText, copyToClipboard, cn } from '../lib/utils';

interface FortuneCardProps {
  fortune: Fortune;
  isFavorited: boolean;
  onToggleFavorite: () => void;
  onInterpret?: () => void;
  showAnimation?: boolean;
}

const levelColors: Record<string, { bg: string; text: string; border: string }> = {
  '上上签': { bg: 'from-yellow-100 to-amber-200 dark:from-yellow-900/40 dark:to-amber-900/40', text: 'text-amber-800 dark:text-amber-300', border: 'border-amber-400 dark:border-amber-700' },
  '上签': { bg: 'from-rose-100 to-pink-200 dark:from-rose-900/40 dark:to-pink-900/40', text: 'text-rose-800 dark:text-rose-300', border: 'border-rose-400 dark:border-rose-700' },
  '中签': { bg: 'from-green-100 to-emerald-200 dark:from-green-900/40 dark:to-emerald-900/40', text: 'text-emerald-800 dark:text-emerald-300', border: 'border-emerald-400 dark:border-emerald-700' },
  '下签': { bg: 'from-gray-100 to-slate-200 dark:from-gray-800/40 dark:to-slate-800/40', text: 'text-slate-800 dark:text-slate-300', border: 'border-slate-400 dark:border-slate-600' },
};

export default function FortuneCard({ fortune, isFavorited, onToggleFavorite, onInterpret, showAnimation = true }: FortuneCardProps) {
  const { playClick } = useSoundStore();
  const { showToast } = useToastStore();
  const [showContent, setShowContent] = useState(false);
  const [displayNumber, setDisplayNumber] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [cardHeight, setCardHeight] = useState<number | null>(null);
  const [isFlashing, setIsFlashing] = useState(false);
  const frontRef = useRef<HTMLDivElement>(null);
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isLongPressRef = useRef(false);
  const colors = levelColors[fortune.level] || levelColors['中签'];

  useEffect(() => {
    if (showAnimation) {
      const timer = setTimeout(() => setShowContent(true), 100);
      return () => clearTimeout(timer);
    } else {
      setShowContent(true);
      setDisplayNumber(fortune.luckyNumber);
    }
  }, [showAnimation, fortune.luckyNumber]);

  useEffect(() => {
    if (showContent && showAnimation) {
      const start = 0;
      const end = fortune.luckyNumber;
      const duration = 1000;
      const startTime = Date.now();

      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeOut = 1 - Math.pow(1 - progress, 3);
        setDisplayNumber(Math.floor(start + (end - start) * easeOut));

        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };

      requestAnimationFrame(animate);
    }
  }, [showContent, showAnimation, fortune.luckyNumber]);

  useEffect(() => {
    if (frontRef.current && showContent) {
      setCardHeight(frontRef.current.offsetHeight);
    }
  }, [showContent, fortune]);

  const handleFlip = () => {
    playClick();
    setIsFlipped(!isFlipped);
  };

  const triggerFlash = () => {
    setIsFlashing(true);
    setTimeout(() => setIsFlashing(false), 600);
  };

  const handleCopy = async () => {
    const text = formatFortuneText(fortune);
    const success = await copyToClipboard(text);
    if (success) {
      triggerFlash();
      showToast('已复制到剪贴板', 'success');
    } else {
      showToast('复制失败，请重试', 'error');
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest('button')) {
      return;
    }

    isLongPressRef.current = false;
    longPressTimerRef.current = setTimeout(() => {
      isLongPressRef.current = true;
      handleCopy();
    }, 500);
  };

  const handlePointerUp = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const handlePointerLeave = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    if (isLongPressRef.current) {
      e.preventDefault();
      e.stopPropagation();
      isLongPressRef.current = false;
      return;
    }
    handleFlip();
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
  };

  const cardContent = (
    <div className="p-6 md:p-8 pt-8 pb-8">
      <div className="flex items-center justify-between mb-6">
        <div
          className={`
            px-4 py-2 rounded-full font-display text-lg
            bg-gradient-to-r ${colors.bg} ${colors.text}
            border ${colors.border}
            shadow-sm
          `}
        >
          <Sparkles className="inline-block w-4 h-4 mr-1" />
          {fortune.level}
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            playClick();
            onToggleFavorite();
          }}
          className={`
            p-2 rounded-full transition-all duration-300
            hover:scale-110 active:scale-95
            ${isFavorited ? 'text-vermilion-500' : 'text-ink-300 hover:text-vermilion-400'}
          `}
        >
          <Heart
            className={`w-6 h-6 transition-all duration-300 ${isFavorited ? 'fill-current scale-110' : ''}`}
          />
        </button>
      </div>

      <h2 className="font-display text-2xl md:text-3xl text-center text-ink-800 dark:text-ink-950 mb-6">
        {fortune.fortune}
      </h2>

      <div className="flex justify-center gap-8 mb-6">
        <div className="text-center">
          <div className="text-green-600 dark:text-green-400 font-display text-lg mb-1">宜</div>
          <div className="text-ink-600 dark:text-ink-300 text-sm">{fortune.good}</div>
        </div>
        <div className="w-px bg-gold-300 dark:bg-gold-700" />
        <div className="text-center">
          <div className="text-vermilion-500 dark:text-vermilion-400 font-display text-lg mb-1">忌</div>
          <div className="text-ink-600 dark:text-ink-300 text-sm">{fortune.bad}</div>
        </div>
      </div>

      <div className="my-6 border-t border-gold-200 dark:border-gold-800 border-dashed" />

      <div className="text-center mb-6">
        <p className="text-ink-700 dark:text-ink-950 font-serif text-lg leading-relaxed mb-2">
          「{fortune.poem}」
        </p>
        <p className="text-ink-500 dark:text-ink-300 text-sm">—— {fortune.poemAuthor}</p>
      </div>

      <div className="my-6 border-t border-gold-200 dark:border-gold-800 border-dashed" />

      <div className="flex justify-around items-center">
        <div className="text-center">
          <div className="text-ink-500 dark:text-ink-300 text-sm mb-1">幸运数字</div>
          <div
            className="font-display text-3xl"
            style={{ color: fortune.luckyColorHex }}
          >
            {displayNumber}
          </div>
        </div>
        <div className="text-center">
          <div className="text-ink-500 dark:text-ink-300 text-sm mb-1">幸运颜色</div>
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-full border-2 border-white dark:border-paper-600 shadow-md"
              style={{ backgroundColor: fortune.luckyColorHex }}
            />
            <span className="text-ink-700 dark:text-ink-950">{fortune.luckyColor}</span>
          </div>
        </div>
      </div>

      {onInterpret && (
        <div className="mt-6 pt-4 border-t border-gold-200 dark:border-gold-800 border-dashed">
          <button
            onClick={(e) => {
              e.stopPropagation();
              playClick();
              if (onInterpret) {
                onInterpret();
              }
            }}
            className="
              w-full flex items-center justify-center gap-2
              py-2.5 px-4 rounded-full
              bg-gradient-to-r from-vermilion-500/10 to-amber-500/10
              dark:from-vermilion-400/15 dark:to-amber-400/15
              border border-vermilion-300/50 dark:border-vermilion-600/50
              text-vermilion-600 dark:text-vermilion-400 font-serif text-sm
              hover:from-vermilion-500/20 hover:to-amber-500/20
              dark:hover:from-vermilion-400/25 dark:hover:to-amber-400/25
              transition-all duration-300
              active:scale-[0.98]
            "
          >
            <BookOpen className="w-4 h-4" />
            AI 解签
          </button>
        </div>
      )}

      <div className="mt-4 text-center">
        <span className="text-ink-400 dark:text-ink-400 text-xs inline-flex items-center gap-1">
          <RotateCcw className="w-3 h-3" />
          点击卡片翻转查看古人箴言
        </span>
      </div>
    </div>
  );

  const backContent = (
    <div className="p-6 md:p-8 h-full flex flex-col justify-center">
      <div className="text-center">
        <div className="mb-4">
          <span className="inline-block px-4 py-1.5 rounded-full bg-gradient-to-r from-gold-100 to-amber-100 dark:from-gold-900/40 dark:to-amber-900/40 text-gold-700 dark:text-gold-300 font-display text-sm border border-gold-300 dark:border-gold-700">
            古人箴言
          </span>
        </div>
        
        <div className="my-8">
          <p className="font-display text-2xl md:text-3xl text-ink-800 dark:text-ink-950 leading-relaxed">
            「{fortune.wisdom}」
          </p>
        </div>

        <div className="my-6 border-t border-gold-200 dark:border-gold-800 border-dashed" />

        <div className="text-ink-500 dark:text-ink-300 text-sm mb-4">
          —— 智慧传承
        </div>

        <div className="mt-6">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleFlip();
            }}
            className="
              inline-flex items-center gap-2
              py-2 px-4 rounded-full
              bg-gradient-to-r from-gold-500/10 to-amber-500/10
              dark:from-gold-400/15 dark:to-amber-400/15
              border border-gold-300/50 dark:border-gold-600/50
              text-gold-700 dark:text-gold-300 font-serif text-sm
              hover:from-gold-500/20 hover:to-amber-500/20
              dark:hover:from-gold-400/25 dark:hover:to-amber-400/25
              transition-all duration-300
              active:scale-[0.98]
            "
          >
            <RotateCcw className="w-4 h-4" />
            翻回正面
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div
      className="card-3d-container w-full max-w-md mx-auto"
      style={{ height: cardHeight ? `${cardHeight}px` : 'auto' }}
    >
      <div
        className={`
          card-3d-inner
          ${isFlipped ? 'flipped' : ''}
          ${!showContent && showAnimation ? 'opacity-0' : ''}
          ${showAnimation && showContent ? 'animate-unfurl origin-top' : ''}
          transition-all duration-500
        `}
        style={{
          transformStyle: 'preserve-3d',
        }}
      >
        <div
          ref={frontRef}
          onClick={handleClick}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerLeave}
          onPointerCancel={handlePointerLeave}
          onContextMenu={handleContextMenu}
          className={cn(
            `
            card-3d-front
            relative paper-texture gold-border rounded-lg scroll-shadow
            overflow-hidden card-flip-hint
            transition-transform duration-300
            `,
            isFlashing && 'animate-border-flash'
          )}
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
          }}
        >
          <div className="absolute top-0 left-0 right-0 h-3 gold-gradient" />
          <div className="absolute bottom-0 left-0 right-0 h-3 gold-gradient" />
          {cardContent}
        </div>

        <div
          onClick={handleClick}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerLeave}
          onPointerCancel={handlePointerLeave}
          onContextMenu={handleContextMenu}
          className={cn(
            `
            card-3d-back
            relative paper-texture gold-border rounded-lg scroll-shadow
            overflow-hidden card-flip-hint
            transition-transform duration-300
            `,
            isFlashing && 'animate-border-flash'
          )}
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
            height: cardHeight ? `${cardHeight}px` : '100%',
          }}
        >
          <div className="absolute top-0 left-0 right-0 h-3 gold-gradient" />
          <div className="absolute bottom-0 left-0 right-0 h-3 gold-gradient" />
          {backContent}
        </div>
      </div>
    </div>
  );
}
