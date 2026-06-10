import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import useFortuneStore from '../stores/useFortuneStore';
import { ArrowLeft, Calendar, Sparkles, X, Trash2 } from 'lucide-react';
import type { DrawHistoryItem } from '../../shared/types';
import FortuneCard from '../components/FortuneCard';
import InterpretationModal from '../components/InterpretationModal';

function parseDateStr(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
}

const levelColors: Record<string, string> = {
  '上上签': 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-700',
  '上签': 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-900/30 dark:text-rose-300 dark:border-rose-700',
  '中签': 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-700',
  '下签': 'bg-gray-100 text-gray-800 border-gray-300 dark:bg-gray-800/30 dark:text-gray-300 dark:border-gray-600',
};

interface MonthGroup {
  monthKey: string;
  monthLabel: string;
  items: DrawHistoryItem[];
}

function groupByMonth(items: DrawHistoryItem[]): MonthGroup[] {
  const groups: Record<string, MonthGroup> = {};

  items.forEach((item) => {
    const date = parseDateStr(item.date);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const monthLabel = date.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long' });

    if (!groups[monthKey]) {
      groups[monthKey] = { monthKey, monthLabel, items: [] };
    }
    groups[monthKey].items.push(item);
  });

  return Object.values(groups).sort((a, b) => b.monthKey.localeCompare(a.monthKey));
}

function formatDate(dateStr: string): string {
  const date = parseDateStr(dateStr);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const weekDay = date.toLocaleDateString('zh-CN', { weekday: 'short' });
  return `${month}月${day}日 ${weekDay}`;
}

function HistoryItem({ item, onClick, index }: { item: DrawHistoryItem; onClick: () => void; index: number }) {
  return (
    <div
      onClick={onClick}
      className="
        relative paper-texture rounded-lg border border-gold-200 dark:border-gold-800
        p-4 shadow-sm hover:shadow-md
        transition-all duration-300 cursor-pointer
        hover:border-gold-400 dark:hover:border-gold-600
        animate-fade-in
      "
      style={{ animationDelay: `${index * 0.03}s` }}
    >
      <div className="flex items-start justify-between mb-3">
        <span
          className={`
            px-3 py-1 rounded-full text-sm font-display
            border ${levelColors[item.fortune.level] || levelColors['中签']}
          `}
        >
          <Sparkles className="inline-block w-3 h-3 mr-1" />
          {item.fortune.level}
        </span>
        <div className="flex items-center gap-1 text-ink-400 text-sm">
          <Calendar className="w-3 h-3" />
          {formatDate(item.date)}
        </div>
      </div>

      <h3 className="font-display text-lg text-ink-800 dark:text-ink-950 mb-2">
        {item.fortune.fortune}
      </h3>

      <p className="text-ink-500 dark:text-ink-300 text-sm line-clamp-1 font-serif">
        「{item.fortune.poem}」
      </p>

      <div className="flex items-center gap-3 mt-3 text-xs text-ink-400 dark:text-ink-400">
        <span className="text-green-600">宜: {item.fortune.good.split('、')[0]}</span>
        <span className="text-vermilion-500">忌: {item.fortune.bad.split('、')[0]}</span>
      </div>
    </div>
  );
}

function FortuneDetailModal({ item, isOpen, onClose }: { item: DrawHistoryItem | null; isOpen: boolean; onClose: () => void }) {
  const [showInterpretation, setShowInterpretation] = useState(false);
  const { isFavorited, addFavorite, removeFavorite, favorites } = useFortuneStore();

  if (!isOpen || !item) return null;

  const handleToggleFavorite = () => {
    if (isFavorited(item.fortune.id)) {
      const fav = favorites.find((f) => f.fortune.id === item.fortune.id);
      if (fav) {
        removeFavorite(fav.id);
      }
    } else {
      addFavorite(item.fortune);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative w-full max-w-md animate-fade-in max-h-[90vh] overflow-y-auto scrollbar-hide">
        <button
          onClick={onClose}
          className="
            absolute -top-2 -right-2 z-10
            w-10 h-10 rounded-full bg-white dark:bg-paper-700 shadow-lg
            flex items-center justify-center
            text-ink-600 hover:text-vermilion-500 dark:text-ink-300 dark:hover:text-gold-400
            transition-all duration-200 hover:scale-110
          "
        >
          <X className="w-5 h-5" />
        </button>

        <div className="pt-4 pb-4">
          <FortuneCard
            fortune={item.fortune}
            isFavorited={isFavorited(item.fortune.id)}
            onToggleFavorite={handleToggleFavorite}
            onInterpret={() => setShowInterpretation(true)}
            showAnimation={false}
          />
        </div>

        <div className="text-center mt-4">
          <p className="text-ink-400 dark:text-ink-400 text-sm font-serif">
            抽取于 {item.date}
          </p>
        </div>
      </div>

      <InterpretationModal
        fortune={item.fortune}
        isOpen={showInterpretation}
        onClose={() => setShowInterpretation(false)}
      />
    </div>
  );
}

export default function History() {
  const navigate = useNavigate();
  const { drawHistory, loadDrawHistory, loadFavorites, clearDrawHistory } = useFortuneStore();
  const [selectedItem, setSelectedItem] = useState<DrawHistoryItem | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  useEffect(() => {
    loadDrawHistory();
    loadFavorites();
  }, [loadDrawHistory, loadFavorites]);

  const monthGroups = useMemo(() => groupByMonth(drawHistory), [drawHistory]);

  const handleItemClick = (item: DrawHistoryItem) => {
    setSelectedItem(item);
    setShowDetail(true);
  };

  const handleClearHistory = () => {
    if (window.confirm('确定要清空所有历史记录吗？此操作不可恢复。')) {
      clearDrawHistory();
    }
  };

  return (
    <div className="min-h-screen pb-20">
      <div className="bg-gradient-to-b from-indigo-100/50 to-transparent dark:from-indigo-900/20 dark:to-transparent pb-6">
        <div className="flex items-center justify-between px-4 py-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-full bg-white/60 backdrop-blur-sm text-ink-700 hover:bg-white/80 dark:bg-paper-600/60 dark:text-ink-300 dark:hover:bg-paper-500/80 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display text-2xl text-vermilion-600 dark:text-vermilion-400">我的签筒</h1>
          <button
            onClick={handleClearHistory}
            className="p-2 rounded-full bg-white/60 backdrop-blur-sm text-ink-400 hover:text-vermilion-500 hover:bg-white/80 dark:bg-paper-600/60 dark:text-ink-400 dark:hover:text-gold-400 dark:hover:bg-paper-500/80 transition-colors"
            title="清空历史"
            disabled={drawHistory.length === 0}
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>

        <div className="text-center px-4 mb-4">
          <p className="text-ink-500 dark:text-ink-300 font-serif text-sm">
            记录你每一次的缘分
          </p>
        </div>

        {drawHistory.length > 0 && (
          <div className="px-4">
            <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 border border-gold-200/60 dark:bg-paper-600/60 dark:border-gold-700/60">
              <div className="flex items-center justify-around">
                  <div className="text-center">
                    <div className="font-display text-2xl text-vermilion-600 dark:text-vermilion-400">{drawHistory.length}</div>
                    <div className="text-xs text-ink-500 dark:text-ink-300 font-serif">总抽签数</div>
                  </div>
                  <div className="w-px h-10 bg-gold-200 dark:bg-gold-700" />
                  <div className="text-center">
                    <div className="font-display text-2xl text-amber-600 dark:text-amber-400">
                      {drawHistory.filter((i) => i.fortune.level === '上上签').length}
                    </div>
                    <div className="text-xs text-ink-500 dark:text-ink-300 font-serif">上上签</div>
                  </div>
                  <div className="w-px h-10 bg-gold-200 dark:bg-gold-700" />
                  <div className="text-center">
                    <div className="font-display text-2xl text-rose-500 dark:text-rose-400">
                      {drawHistory.filter((i) => i.fortune.level === '上签').length}
                    </div>
                    <div className="text-xs text-ink-500 dark:text-ink-300 font-serif">上签</div>
                  </div>
                </div>
            </div>
          </div>
        )}
      </div>

      <div className="px-4">
        {drawHistory.length === 0 ? (
          <div className="py-20 text-center">
            <div className="text-6xl mb-4">🎋</div>
            <p className="text-ink-500 dark:text-ink-300 font-serif mb-2">还没有抽签记录</p>
            <p className="text-ink-400 dark:text-ink-400 text-sm font-serif">去首页抽取你的第一支签吧</p>
            <button
              onClick={() => navigate('/')}
              className="
                mt-6 px-6 py-2.5 rounded-full
                vermilion-gradient text-white
                font-serif text-sm
                shadow-md hover:shadow-lg
                transition-all duration-300
              "
            >
              去求签
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {monthGroups.map((group, groupIndex) => (
              <div key={group.monthKey}>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-1 h-6 bg-vermilion-500 rounded-full" />
                  <h2 className="font-display text-lg text-ink-700 dark:text-ink-950">
                    {group.monthLabel}
                  </h2>
                  <span className="text-ink-400 dark:text-ink-400 text-sm">
                    ({group.items.length} 支)
                  </span>
                </div>
                <div className="space-y-3">
                  {group.items.map((item, index) => (
                    <HistoryItem
                      key={item.id}
                      item={item}
                      onClick={() => handleItemClick(item)}
                      index={groupIndex * 10 + index}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {drawHistory.length > 0 && (
          <div className="py-8 text-center">
            <p className="text-ink-400 dark:text-ink-400 text-sm font-serif">
              —— 签筒到底了 ——
            </p>
          </div>
        )}
      </div>

      <FortuneDetailModal
        item={selectedItem}
        isOpen={showDetail}
        onClose={() => setShowDetail(false)}
      />
    </div>
  );
}
