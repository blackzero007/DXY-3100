import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { DrawHistoryItem, FortuneLevel } from '../../shared/types';
import { getLocalDateString, formatLocalDate } from '../lib/utils';

interface DailyFortuneCalendarProps {
  drawHistory: DrawHistoryItem[];
  onSelectDate?: (item: DrawHistoryItem | null, date: string) => void;
}

const levelColors: Record<FortuneLevel, { bg: string; text: string; ring: string; glow: string }> = {
  '上上签': { bg: 'bg-gradient-to-br from-yellow-300 to-amber-500', text: 'text-amber-900', ring: 'ring-amber-400', glow: 'shadow-amber-400/50' },
  '上签': { bg: 'bg-gradient-to-br from-rose-300 to-pink-500', text: 'text-rose-900', ring: 'ring-rose-400', glow: 'shadow-rose-400/50' },
  '中签': { bg: 'bg-gradient-to-br from-emerald-300 to-green-500', text: 'text-emerald-900', ring: 'ring-emerald-400', glow: 'shadow-emerald-400/50' },
  '下签': { bg: 'bg-gradient-to-br from-slate-300 to-gray-500', text: 'text-slate-900', ring: 'ring-slate-400', glow: 'shadow-slate-400/50' },
};

const levelIntensity: Record<FortuneLevel, number> = {
  '上上签': 100,
  '上签': 75,
  '中签': 50,
  '下签': 25,
};

const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

export default function DailyFortuneCalendar({ drawHistory, onSelectDate }: DailyFortuneCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const daysInMonth = lastDayOfMonth.getDate();
  const startDayOfWeek = firstDayOfMonth.getDay();

  const today = new Date();
  const todayStr = getLocalDateString(today);

  const fortuneMap = useMemo(() => {
    const map = new Map<string, DrawHistoryItem>();
    drawHistory.forEach((item) => {
      if (!map.has(item.date)) {
        map.set(item.date, item);
      }
    });
    return map;
  }, [drawHistory]);

  const monthStats = useMemo(() => {
    let total = 0;
    const levelCounts: Record<FortuneLevel, number> = {
      '上上签': 0,
      '上签': 0,
      '中签': 0,
      '下签': 0,
    };
    const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;
    fortuneMap.forEach((item) => {
      if (item.date.startsWith(monthPrefix)) {
        total++;
        levelCounts[item.fortune.level]++;
      }
    });
    return { total, levelCounts };
  }, [fortuneMap, year, month]);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleDateClick = (day: number) => {
    const dateStr = formatLocalDate(year, month, day);
    const item = fortuneMap.get(dateStr) || null;
    onSelectDate?.(item, dateStr);
  };

  const renderCalendarDays = () => {
    const days = [];

    for (let i = 0; i < startDayOfWeek; i++) {
      days.push(<div key={`empty-${i}`} className="aspect-square" />);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = formatLocalDate(year, month, day);
      const fortuneItem = fortuneMap.get(dateStr);
      const isToday = dateStr === todayStr;
      const isFuture = dateStr > todayStr;

      if (fortuneItem) {
        const colors = levelColors[fortuneItem.fortune.level];
        const intensity = levelIntensity[fortuneItem.fortune.level];

        days.push(
          <button
            key={day}
            onClick={() => handleDateClick(day)}
            className={`
              relative aspect-square rounded-lg
              flex items-center justify-center
              font-serif text-sm
              transition-all duration-300
              hover:scale-110 hover:z-10
              active:scale-95
              ${colors.bg} ${colors.text}
              shadow-md hover:shadow-lg ${colors.glow}
              ring-2 ${colors.ring} ring-offset-2 ring-offset-paper-50 dark:ring-offset-paper-700
              ${isToday ? 'ring-vermilion-500 ring-offset-2' : ''}
            `}
            style={{ opacity: 0.5 + (intensity / 200) }}
            title={`${fortuneItem.fortune.level} - ${fortuneItem.fortune.fortune}`}
          >
            <span className="relative z-10 font-bold">{day}</span>
            {isToday && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-vermilion-500" />
            )}
          </button>
        );
      } else {
        days.push(
          <button
            key={day}
            onClick={() => handleDateClick(day)}
            disabled={isFuture}
            className={`
              relative aspect-square rounded-lg
              flex items-center justify-center
              font-serif text-sm
              transition-all duration-300
              ${isFuture ? 'text-ink-200 dark:text-ink-600 cursor-default' : 'text-ink-500 dark:text-ink-300 hover:bg-paper-100 dark:hover:bg-paper-600 hover:text-ink-700 dark:hover:text-ink-950 cursor-pointer'}
              ${isToday ? 'bg-vermilion-50 dark:bg-vermilion-900/30 text-vermilion-600 dark:text-vermilion-400 font-bold ring-2 ring-vermilion-300 dark:ring-vermilion-700' : ''}
            `}
          >
            {day}
            {isToday && (
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-vermilion-500" />
            )}
          </button>
        );
      }
    }

    return days;
  };

  const formatMonth = () => {
    return `${year}年${month + 1}月`;
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="paper-texture gold-border rounded-xl scroll-shadow overflow-hidden">
        <div className="gold-gradient h-2" />

        <div className="p-4 md:p-6">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={handlePrevMonth}
              className="
                p-2 rounded-full
                text-ink-500 dark:text-ink-300 hover:text-vermilion-600 dark:hover:text-gold-400 hover:bg-paper-100 dark:hover:bg-paper-600
                transition-all duration-300
                active:scale-95
              "
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="text-center">
              <h3 className="font-display text-2xl text-vermilion-600">
                {formatMonth()}
              </h3>
              <p className="text-xs text-ink-400 dark:text-ink-400 mt-0.5">
                本月已抽 {monthStats.total} 签
              </p>
            </div>

            <button
              onClick={handleNextMonth}
              className="
                p-2 rounded-full
                text-ink-500 dark:text-ink-300 hover:text-vermilion-600 dark:hover:text-gold-400 hover:bg-paper-100 dark:hover:bg-paper-600
                transition-all duration-300
                active:scale-95
              "
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-2">
            {weekDays.map((day, index) => (
              <div
                key={day}
                className={`
                  text-center py-2 text-sm font-serif
                  ${index === 0 || index === 6 ? 'text-vermilion-400 dark:text-vermilion-500' : 'text-ink-400 dark:text-ink-400'}
                `}
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {renderCalendarDays()}
          </div>

          <div className="mt-5 pt-4 border-t border-gold-200 dark:border-gold-800 border-dashed">
            <p className="text-xs text-ink-400 text-center mb-3">运势等级</p>
            <div className="flex justify-center gap-4">
              {(['上上签', '上签', '中签', '下签'] as FortuneLevel[]).map((level) => {
                const colors = levelColors[level];
                return (
                  <div key={level} className="flex items-center gap-1.5">
                    <div className={`w-3 h-3 rounded-full ${colors.bg} shadow-sm`} />
                    <span className="text-xs text-ink-500 dark:text-ink-300">{level}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="gold-gradient h-2" />
      </div>
    </div>
  );
}
