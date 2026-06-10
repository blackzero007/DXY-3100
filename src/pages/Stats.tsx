import { useEffect, useState, useCallback } from 'react';
import useFortuneStore from '../stores/useFortuneStore';
import useThemeStore from '../stores/useThemeStore';
import { Users, TrendingUp, RefreshCw, Trophy, Medal } from 'lucide-react';
import type { DistributionItem, DailyStatsItem, HotFortuneItem } from '../../shared/types';

const levelColors: Record<string, { fill: string; text: string; bg: string }> = {
  '上上签': { fill: '#F59E0B', text: 'text-amber-600 dark:text-amber-300', bg: 'bg-amber-100 dark:bg-amber-900/30' },
  '上签': { fill: '#F43F5E', text: 'text-rose-600 dark:text-rose-300', bg: 'bg-rose-100 dark:bg-rose-900/30' },
  '中签': { fill: '#10B981', text: 'text-emerald-600 dark:text-emerald-300', bg: 'bg-emerald-100 dark:bg-emerald-900/30' },
  '下签': { fill: '#6B7280', text: 'text-gray-600 dark:text-gray-300', bg: 'bg-gray-100 dark:bg-gray-800/30' },
};

function PieChart({ distribution }: { distribution: DistributionItem[] }) {
  const isDark = useThemeStore(state => state.isDark);
  const theme = useThemeStore(state => state.theme);
  const size = 200;
  const center = size / 2;
  const radius = 80;
  const innerRadius = 50;

  let currentAngle = -Math.PI / 2;

  const paths = distribution.map((item) => {
    const colors = levelColors[item.level] || levelColors['中签'];
    const angle = (item.percentage / 100) * 2 * Math.PI;
    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;
    currentAngle = endAngle;

    const x1 = center + radius * Math.cos(startAngle);
    const y1 = center + radius * Math.sin(startAngle);
    const x2 = center + radius * Math.cos(endAngle);
    const y2 = center + radius * Math.sin(endAngle);

    const x3 = center + innerRadius * Math.cos(endAngle);
    const y3 = center + innerRadius * Math.sin(endAngle);
    const x4 = center + innerRadius * Math.cos(startAngle);
    const y4 = center + innerRadius * Math.sin(startAngle);

    const largeArc = angle > Math.PI ? 1 : 0;

    const pathData = `
      M ${x1} ${y1}
      A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}
      L ${x3} ${y3}
      A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${x4} ${y4}
      Z
    `;

    return {
      level: item.level,
      path: pathData,
      color: colors.fill,
      percentage: item.percentage,
    };
  });

  const strokeColor = isDark ? '#2a2218' : '#ffffff';
  const titleColor = isDark ? '#e8dcc8' : '#1A1A1A';
  const subtitleColor = isDark ? '#a39480' : '#6B7280';
  const filterId = `pie-shadow-${theme}`;

  return (
    <div className="relative">
      <svg key={theme} width={size} height={size} className="mx-auto">
        <defs>
          <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="4" floodOpacity={isDark ? "0.4" : "0.1"} />
          </filter>
        </defs>
        {paths.map((p, i) => (
          <path
            key={`${theme}-${i}`}
            d={p.path}
            fill={p.color}
            stroke={strokeColor}
            strokeWidth="2"
            filter={`url(#${filterId})`}
          />
        ))}
        <text
          x={center}
          y={center - 5}
          textAnchor="middle"
          className="font-display"
          fontSize="20"
          fill={titleColor}
        >
          今日
        </text>
        <text
          x={center}
          y={center + 18}
          textAnchor="middle"
          fontSize="12"
          fill={subtitleColor}
        >
          运势分布
        </text>
      </svg>
    </div>
  );
}

function LineChart({ data }: { data: DailyStatsItem[] }) {
  const isDark = useThemeStore(state => state.isDark);
  const theme = useThemeStore(state => state.theme);
  const width = 320;
  const height = 180;
  const padding = { top: 20, right: 20, bottom: 30, left: 40 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  if (data.length === 0) return null;

  const maxValue = Math.max(...data.map((d) => d.totalDraws));
  const minValue = Math.min(...data.map((d) => d.totalDraws));
  const valueRange = maxValue - minValue || 1;

  const points = data.map((item, index) => {
    const x = padding.left + (index / (data.length - 1)) * chartWidth;
    const y = padding.top + chartHeight - ((item.totalDraws - minValue) / valueRange) * chartHeight;
    return { x, y, ...item };
  });

  const pathData = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
    .join(' ');

  const areaPath = `${pathData} L ${points[points.length - 1].x} ${padding.top + chartHeight} L ${points[0].x} ${padding.top + chartHeight} Z`;

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getMonth() + 1}/${date.getDate()}`;
  };

  const yTicks = 4;
  const yTickValues = [];
  for (let i = 0; i <= yTicks; i++) {
    yTickValues.push(minValue + (valueRange * i) / yTicks);
  }

  const gridColor = isDark ? '#3a2e20' : '#E5E7EB';
  const textColor = isDark ? '#a39480' : '#9CA3AF';
  const axisColor = isDark ? '#B8962F' : '#DC2626';
  const circleFill = isDark ? '#2a2218' : '#ffffff';
  const gradientId = `line-gradient-${theme}`;

  return (
    <div className="relative">
      <svg key={theme} width={width} height={height} className="mx-auto">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={axisColor} stopOpacity={isDark ? "0.35" : "0.3"} />
            <stop offset="100%" stopColor={axisColor} stopOpacity={isDark ? "0.1" : "0.05"} />
          </linearGradient>
        </defs>

        {yTickValues.map((value, i) => {
          const y = padding.top + chartHeight - ((value - minValue) / valueRange) * chartHeight;
          return (
            <g key={`${theme}-tick-${i}`}>
              <line
                x1={padding.left}
                y1={y}
                x2={width - padding.right}
                y2={y}
                stroke={gridColor}
                strokeWidth="1"
                strokeDasharray="4,4"
              />
              <text
                x={padding.left - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="10"
                fill={textColor}
              >
                {Math.round(value)}
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill={`url(#${gradientId})`} />

        <path
          d={pathData}
          fill="none"
          stroke={axisColor}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {points.map((point, i) => (
          <g key={`${theme}-point-${i}`}>
            <circle cx={point.x} cy={point.y} r="5" fill={circleFill} stroke={axisColor} strokeWidth="2" />
            <circle cx={point.x} cy={point.y} r="2" fill={axisColor} />
            <text
              x={point.x}
              y={height - padding.bottom + 18}
              textAnchor="middle"
              fontSize="11"
              fill={textColor}
            >
              {formatDate(point.date)}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

const rankStyles: Record<number, { bg: string; border: string; iconBg: string; iconColor: string; rankBadge: string }> = {
  1: {
    bg: 'bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-900/30 dark:to-yellow-900/30',
    border: 'border-amber-300 dark:border-amber-700',
    iconBg: 'bg-gradient-to-br from-amber-400 to-yellow-500 dark:from-amber-600 dark:to-yellow-700',
    iconColor: 'text-white',
    rankBadge: 'bg-amber-500 dark:bg-amber-700 text-white',
  },
  2: {
    bg: 'bg-gradient-to-br from-slate-50 to-gray-100 dark:from-slate-800/30 dark:to-gray-800/30',
    border: 'border-slate-300 dark:border-slate-600',
    iconBg: 'bg-gradient-to-br from-slate-400 to-gray-500 dark:from-slate-500 dark:to-gray-600',
    iconColor: 'text-white',
    rankBadge: 'bg-slate-500 dark:bg-slate-600 text-white',
  },
  3: {
    bg: 'bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-900/30 dark:to-amber-900/30',
    border: 'border-orange-300 dark:border-orange-700',
    iconBg: 'bg-gradient-to-br from-orange-400 to-amber-600 dark:from-orange-600 dark:to-amber-700',
    iconColor: 'text-white',
    rankBadge: 'bg-orange-500 dark:bg-orange-700 text-white',
  },
};

function HotFortuneRank({ item }: { item: HotFortuneItem }) {
  const isTop3 = item.rank <= 3;
  const style = rankStyles[item.rank] || {
    bg: 'bg-white dark:bg-paper-600',
    border: 'border-gray-200 dark:border-ink-600',
    iconBg: 'bg-gray-200',
    iconColor: 'text-gray-600',
    rankBadge: 'bg-gray-400 text-white',
  };
  const colors = levelColors[item.fortune.level] || levelColors['中签'];

  if (isTop3) {
    return (
      <div
        className={`relative p-4 rounded-lg border-2 ${style.bg} ${style.border} animate-slide-up`}
        style={{ animationDelay: `${(item.rank - 1) * 0.1}s`, opacity: 0 }}
      >
        <div className="flex items-start gap-3">
          <div className={`w-12 h-12 rounded-full ${style.iconBg} flex items-center justify-center shadow-md flex-shrink-0`}>
            {item.rank === 1 ? (
              <Trophy className={`w-6 h-6 ${style.iconColor}`} />
            ) : (
              <Medal className={`w-6 h-6 ${style.iconColor}`} />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className={`px-2 py-0.5 rounded-full text-xs font-display ${style.rankBadge}`}>
                No.{item.rank}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-xs font-display ${colors.bg} ${colors.text}`}
              >
                {item.fortune.level}
              </span>
            </div>
            <h3 className="font-display text-lg text-ink-800 dark:text-ink-950 truncate">
              {item.fortune.fortune}
            </h3>
            <p className="text-xs text-ink-500 dark:text-ink-300 mt-1 line-clamp-1">
              {item.fortune.poem}
            </p>
          </div>
        </div>
        <div className="mt-3 pt-3 border-t border-black/5 dark:border-white/5 flex items-center justify-between">
          <span className="text-xs text-ink-500 dark:text-ink-300">今日被抽中</span>
          <span className="font-display text-xl text-vermilion-600 dark:text-vermilion-400">
            {item.drawCount.toLocaleString()}
            <span className="text-sm text-ink-500 dark:text-ink-300 ml-1">次</span>
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative p-3 rounded-lg border ${style.bg} ${style.border} flex items-center gap-3 animate-slide-up`}
      style={{ animationDelay: `${(item.rank - 1) * 0.1}s`, opacity: 0 }}
    >
      <div className={`w-8 h-8 rounded-full ${style.rankBadge} flex items-center justify-center flex-shrink-0 font-display text-sm`}>
        {item.rank}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span
            className={`px-1.5 py-0.5 rounded text-xs ${colors.bg} ${colors.text}`}
          >
            {item.fortune.level}
          </span>
          <span className="font-display text-ink-800 dark:text-ink-950 truncate">
            {item.fortune.fortune}
          </span>
        </div>
      </div>
      <div className="text-right flex-shrink-0">
        <span className="font-display text-vermilion-600 dark:text-vermilion-400">
          {item.drawCount.toLocaleString()}
        </span>
        <span className="text-xs text-ink-500 dark:text-ink-300 ml-0.5">次</span>
      </div>
    </div>
  );
}

function HotFortunesBoard({ list }: { list: HotFortuneItem[] }) {
  if (!list || list.length === 0) return null;

  const top3 = list.filter(item => item.rank <= 3);
  const rest = list.filter(item => item.rank > 3);

  return (
    <div className="space-y-3">
      {top3.map(item => (
        <HotFortuneRank key={item.fortune.id} item={item} />
      ))}
      {rest.length > 0 && (
        <div className="space-y-2 mt-4 pt-4 border-t border-gold-200 dark:border-gold-800">
          {rest.map(item => (
            <HotFortuneRank key={item.fortune.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function Stats() {
  const { stats, statsHistory, hotFortunes, fetchStats, fetchStatsHistory, fetchHotFortunes, markStatsVisited } = useFortuneStore();
  const [isLoading, setIsLoading] = useState(true);

  const loadStats = useCallback(async () => {
    setIsLoading(true);
    await Promise.all([fetchStats(), fetchStatsHistory(), fetchHotFortunes()]);
    setIsLoading(false);
  }, [fetchStats, fetchStatsHistory, fetchHotFortunes]);

  useEffect(() => {
    loadStats();
    markStatsVisited();
  }, [loadStats, markStatsVisited]);

  return (
    <div className="min-h-screen pb-20 px-4 py-6">
      <div className="max-w-md mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-display text-3xl text-vermilion-600 dark:text-vermilion-400">
            今日运势统计
          </h1>
          <button
            onClick={loadStats}
            disabled={isLoading}
            className="
              p-2 rounded-full text-ink-400 dark:text-ink-400 hover:text-vermilion-500 dark:hover:text-gold-400
              hover:bg-vermilion-50 dark:hover:bg-gold-900/30 transition-all duration-200
              disabled:opacity-50
            "
          >
            <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {isLoading ? (
          <div className="text-center py-20">
            <div className="animate-spin w-10 h-10 border-4 border-gold-300 border-t-vermilion-500 rounded-full mx-auto mb-4" />
            <p className="text-ink-500 dark:text-ink-300 font-serif">加载中...</p>
          </div>
        ) : stats ? (
          <div className="space-y-6 animate-fade-in">
            <div className="paper-texture gold-border rounded-lg p-6 text-center">
              <div className="flex items-center justify-center gap-2 text-ink-500 dark:text-ink-300 mb-2">
                <Users className="w-5 h-5" />
                <span className="font-serif">今日抽签总人数</span>
              </div>
              <div className="font-display text-4xl text-vermilion-600 dark:text-vermilion-400">
                {stats.totalDraws.toLocaleString()}
              </div>
              <p className="text-ink-400 dark:text-ink-400 text-sm mt-1">来自世界各地的求签者</p>
            </div>

            <div className="paper-texture gold-border rounded-lg p-6">
              <h2 className="font-display text-xl text-center text-ink-800 dark:text-ink-950 mb-6">
                运势分布
              </h2>

              <PieChart distribution={stats.distribution} />

              <div className="mt-6 space-y-3">
                {stats.distribution.map((item, index) => {
                  const colors = levelColors[item.level] || levelColors['中签'];
                  return (
                    <div
                      key={item.level}
                      className="flex items-center gap-3 animate-slide-up"
                      style={{ animationDelay: `${index * 0.1 + 0.3}s`, opacity: 0 }}
                    >
                      <div
                        className={`w-3 h-3 rounded-full ${colors.bg}`}
                        style={{ backgroundColor: colors.fill }}
                      />
                      <span className="font-display text-ink-700 dark:text-ink-950 flex-1">
                        {item.level}
                      </span>
                      <span className="text-ink-500 dark:text-ink-300 text-sm">
                        {item.count} 人
                      </span>
                      <span className={`font-display ${colors.text} w-12 text-right`}>
                        {item.percentage}%
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {statsHistory && statsHistory.dailyStats.length > 0 && (
              <div className="paper-texture gold-border rounded-lg p-6">
                <h2 className="font-display text-xl text-center text-ink-800 dark:text-ink-950 mb-4">
                  近7天抽签趋势
                </h2>
                <p className="text-center text-ink-500 dark:text-ink-300 text-sm mb-4">
                  每日抽签总人数变化
                </p>
                <LineChart data={statsHistory.dailyStats} />
              </div>
            )}

            {hotFortunes && hotFortunes.list.length > 0 && (
              <div className="paper-texture gold-border rounded-lg p-6">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Trophy className="w-5 h-5 text-amber-500" />
                  <h2 className="font-display text-xl text-center text-ink-800 dark:text-ink-950">
                    热门签文 Top 5
                  </h2>
                </div>
                <p className="text-center text-ink-500 dark:text-ink-300 text-sm mb-6">
                  今日被抽中次数最多的签文
                </p>
                <HotFortunesBoard list={hotFortunes.list} />
              </div>
            )}

            <div className="paper-texture rounded-lg border border-gold-200 dark:border-gold-800 p-4">
              <div className="flex items-center gap-2 text-gold-600 dark:text-gold-400 mb-2">
                <TrendingUp className="w-4 h-4" />
                <span className="font-display text-sm">小贴士</span>
              </div>
              <p className="text-ink-600 dark:text-ink-300 text-sm leading-relaxed">
                签文只是趣味参考，命运掌握在自己手中。保持积极的心态，每一天都会是好日子！
              </p>
            </div>
          </div>
        ) : (
          <div className="text-center py-20 text-ink-500 dark:text-ink-300">
            暂无统计数据
          </div>
        )}
      </div>
    </div>
  );
}
