import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useWishingPoolStore from '../stores/useWishingPoolStore';
import { Heart, ArrowLeft, Sparkles, Coins, Clock } from 'lucide-react';
import type { Wish } from '../../shared/types';

function formatTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (minutes < 1) return '刚刚';
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 7) return `${days}天前`;
  
  return date.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric' });
}

function WishCard({ wish, isBlessed, onBless }: { wish: Wish; isBlessed: boolean; onBless: () => void }) {
  const [animating, setAnimating] = useState(false);

  const handleBless = () => {
    if (isBlessed) return;
    setAnimating(true);
    onBless();
    setTimeout(() => setAnimating(false), 600);
  };

  return (
    <div
      className="
        relative bg-white/80 dark:bg-paper-600/80 backdrop-blur-sm rounded-2xl p-5
        border-2 border-gold-200/60 dark:border-gold-700/60
        shadow-sm hover:shadow-md
        transition-all duration-300
        animate-fade-in
      "
      style={{ animationDelay: '0.1s' }}
    >
      <div
        className="absolute -top-2 -right-2 w-8 h-8 rounded-full flex items-center justify-center shadow-md"
        style={{ backgroundColor: wish.color }}
      >
        <span className="text-white text-xs">🏮</span>
      </div>

      {wish.fortuneLevel && (
        <div className="inline-flex items-center gap-1 px-2 py-0.5 bg-gold-50 dark:bg-gold-900/30 rounded-full mb-3">
          <Sparkles className="w-3 h-3 text-gold-500" />
          <span className="text-xs font-serif text-gold-700 dark:text-gold-300">{wish.fortuneLevel}</span>
        </div>
      )}

      <p className="text-ink-700 dark:text-ink-950 font-serif text-base leading-relaxed mb-4">
        「{wish.content}」
      </p>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 text-xs text-ink-400 dark:text-ink-400">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {formatTime(wish.createdAt)}
          </span>
          <span className="flex items-center gap-1 text-gold-600 dark:text-gold-400">
            <Coins className="w-3 h-3" />
            {wish.coinAmount}枚
          </span>
        </div>

        <button
          onClick={handleBless}
          className={`
            flex items-center gap-1 px-3 py-1.5 rounded-full
            transition-all duration-300
            ${isBlessed
              ? 'bg-vermilion-500 dark:bg-vermilion-700 text-white scale-105'
              : 'bg-vermilion-50 dark:bg-vermilion-900/30 text-vermilion-500 dark:text-vermilion-400 hover:bg-vermilion-100 dark:hover:bg-vermilion-900/50'
            }
            ${animating ? 'animate-bounce' : ''}
          `}
        >
          <Heart className={`w-4 h-4 ${isBlessed ? 'fill-current' : ''}`} />
          <span className="text-xs font-serif">{wish.blessings}</span>
        </button>
      </div>
    </div>
  );
}

export default function WishWall() {
  const navigate = useNavigate();
  const { wishes, fetchWishes, addBlessing, isLoading } = useWishingPoolStore();
  const [blessedIds, setBlessedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchWishes(30);
  }, [fetchWishes]);

  useEffect(() => {
    const stored = localStorage.getItem('blessed_wishes');
    if (stored) {
      setBlessedIds(new Set(JSON.parse(stored)));
    }
  }, []);

  const handleBless = async (wishId: string) => {
    if (blessedIds.has(wishId)) return;
    
    const prevBlessed = new Set(blessedIds);
    const newBlessed = new Set(blessedIds);
    newBlessed.add(wishId);
    setBlessedIds(newBlessed);
    
    const success = await addBlessing(wishId);
    
    if (success) {
      localStorage.setItem('blessed_wishes', JSON.stringify([...newBlessed]));
    } else {
      setBlessedIds(prevBlessed);
    }
  };

  return (
    <div className="min-h-screen pb-20">
      <div className="bg-gradient-to-b from-indigo-100/50 dark:from-indigo-900/20 to-transparent dark:to-transparent pb-6">
        <div className="flex items-center justify-between px-4 py-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-full bg-white/60 dark:bg-paper-600/60 backdrop-blur-sm text-ink-700 dark:text-ink-300 hover:bg-white/80 dark:hover:bg-paper-500/80 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display text-2xl text-vermilion-600 dark:text-vermilion-400">许愿墙</h1>
          <div className="w-9" />
        </div>

        <div className="text-center px-4 mb-6">
          <p className="text-ink-500 dark:text-ink-300 font-serif text-sm">
            围观他人的心愿，送出你的祝福
          </p>
          <p className="text-gold-500 dark:text-gold-400 font-serif text-xs mt-1">
            祝福别人，也是祝福自己 ✨
          </p>
        </div>

        <div className="px-4">
          <button
            onClick={() => navigate('/wishing-pool')}
            className="
              w-full py-3 rounded-xl
              vermilion-gradient text-white
              flex items-center justify-center gap-2
              shadow-md hover:shadow-lg
              transition-all duration-300
              font-serif
            "
          >
            <Sparkles className="w-4 h-4" />
            我也要许愿
          </button>
        </div>
      </div>

      <div className="px-4">
        {isLoading && wishes.length === 0 ? (
          <div className="py-20 text-center">
            <div className="animate-spin w-8 h-8 border-4 border-gold-300 border-t-vermilion-500 rounded-full mx-auto mb-4" />
            <p className="text-ink-400 dark:text-ink-400 font-serif">加载心愿中...</p>
          </div>
        ) : wishes.length === 0 ? (
          <div className="py-20 text-center">
            <div className="text-6xl mb-4">🏮</div>
            <p className="text-ink-500 dark:text-ink-300 font-serif">还没有心愿</p>
            <p className="text-ink-400 dark:text-ink-400 text-sm font-serif mt-1">快来许下第一个心愿吧</p>
          </div>
        ) : (
          <div className="space-y-4">
            {wishes.map((wish) => (
              <WishCard
                key={wish.id}
                wish={wish}
                isBlessed={blessedIds.has(wish.id)}
                onBless={() => handleBless(wish.id)}
              />
            ))}
          </div>
        )}

        {wishes.length > 0 && (
          <div className="py-8 text-center">
            <p className="text-ink-400 dark:text-ink-400 text-sm font-serif">
              —— 已加载全部心愿 ——
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
