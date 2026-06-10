import { useEffect, useState, useCallback } from 'react';
import useFortuneStore from '../stores/useFortuneStore';
import { Users, TrendingUp, RefreshCw } from 'lucide-react';
import type { DistributionItem, DailyStatsItem } from '../../shared/types';

const levelColors: Record<string, { fill: string; text: string; bg: string }> = {
  '上上签': { fill: '#F59E0B', text: 'text-amber-600', bg: 'bg-amber-100' },
  '上签': { fill: '#F43F5E', text: 'text-rose-600', bg: 'bg-rose-100' },
  '中签': { fill: '#10B981', text: 'text-emerald-600', bg: 'bg-emerald-100' },
  '下签': { fill: '#6B7280', text: 'text-gray-600', bg: 'bg-gray-100' },
};

function PieChart({ distribution }: { distribution: DistributionItem[] }) {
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

  return (
    <div className="relative">
      <svg width={size} height={size} className="mx-auto">
        <defs>
          <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="4" floodOpacity="0.1" />
          </filter>
        </defs>
        {paths.map((p, i) => (
          <path
            key={i}
            d={p.path}
            fill={p.color}
            stroke="white"
            strokeWidth="2"
            filter="url(#shadow)"
            style={{
              opacity: 0,
              animation: `fadeIn 0.5s ease-out ${i * 0.1 + 0.2}s forwards`,
            }}
          />
        ))}
        <text
          x={center}
          y={center - 5}
          textAnchor="middle"
          className="font-display"
          fontSize="20"
          fill="#1A1A1A"
        >
          今日
        </text>
        <text
          x={center}
          y={center + 18}
          textAnchor="middle"
          fontSize="12"
          fill="#6B7280"
        >
          运势分布
        </text>
      </svg>
    </div>
  );
}

function LineChart({ data }: { data: DailyStatsItem[] }) {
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

  return (
    <div className="relative">
      <svg width={width} height={height} className="mx-auto">
        <defs>
          <linearGradient id="lineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#DC2626" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#DC2626" stopOpacity="0.05" />
          </linearGradient>
        </defs>

        {yTickValues.map((value, i) => {
          const y = padding.top + chartHeight - ((value - minValue) / valueRange) * chartHeight;
          return (
            <g key={i}>
              <line
                x1={padding.left}
                y1={y}
                x2={width - padding.right}
                y2={y}
                stroke="#E5E7EB"
                strokeWidth="1"
                strokeDasharray="4,4"
              />
              <text
                x={padding.left - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="10"
                fill="#9CA3AF"
              >
                {Math.round(value)}
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill="url(#lineGradient)" />

        <path
          d={pathData}
          fill="none"
          stroke="#DC2626"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {points.map((point, i) => (
          <g key={i}>
            <circle cx={point.x} cy={point.y} r="5" fill="white" stroke="#DC2626" strokeWidth="2" />
            <circle cx={point.x} cy={point.y} r="2" fill="#DC2626" />
            <text
              x={point.x}
              y={height - padding.bottom + 18}
              textAnchor="middle"
              fontSize="11"
              fill="#6B7280"
            >
              {formatDate(point.date)}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function Stats() {
  const { stats, statsHistory, fetchStats, fetchStatsHistory, markStatsVisited } = useFortuneStore();
  const [isLoading, setIsLoading] = useState(true);

  const loadStats = useCallback(async () => {
    setIsLoading(true);
    await Promise.all([fetchStats(), fetchStatsHistory()]);
    setIsLoading(false);
  }, [fetchStats, fetchStatsHistory]);

  useEffect(() => {
    loadStats();
    markStatsVisited();
  }, [loadStats, markStatsVisited]);

  return (
    <div className="min-h-screen pb-20 px-4 py-6">
      <div className="max-w-md mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-display text-3xl text-vermilion-600">
            今日运势统计
          </h1>
          <button
            onClick={loadStats}
            disabled={isLoading}
            className="
              p-2 rounded-full text-ink-400 hover:text-vermilion-500
              hover:bg-vermilion-50 transition-all duration-200
              disabled:opacity-50
            "
          >
            <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {isLoading ? (
          <div className="text-center py-20">
            <div className="animate-spin w-10 h-10 border-4 border-gold-300 border-t-vermilion-500 rounded-full mx-auto mb-4" />
            <p className="text-ink-500 font-serif">加载中...</p>
          </div>
        ) : stats ? (
          <div className="space-y-6 animate-fade-in">
            <div className="paper-texture gold-border rounded-lg p-6 text-center">
              <div className="flex items-center justify-center gap-2 text-ink-500 mb-2">
                <Users className="w-5 h-5" />
                <span className="font-serif">今日抽签总人数</span>
              </div>
              <div className="font-display text-4xl text-vermilion-600">
                {stats.totalDraws.toLocaleString()}
              </div>
              <p className="text-ink-400 text-sm mt-1">来自世界各地的求签者</p>
            </div>

            <div className="paper-texture gold-border rounded-lg p-6">
              <h2 className="font-display text-xl text-center text-ink-800 mb-6">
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
                      <span className="font-display text-ink-700 flex-1">
                        {item.level}
                      </span>
                      <span className="text-ink-500 text-sm">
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
                <h2 className="font-display text-xl text-center text-ink-800 mb-4">
                  近7天抽签趋势
                </h2>
                <p className="text-center text-ink-500 text-sm mb-4">
                  每日抽签总人数变化
                </p>
                <LineChart data={statsHistory.dailyStats} />
              </div>
            )}

            <div className="paper-texture rounded-lg border border-gold-200 p-4">
              <div className="flex items-center gap-2 text-gold-600 mb-2">
                <TrendingUp className="w-4 h-4" />
                <span className="font-display text-sm">小贴士</span>
              </div>
              <p className="text-ink-600 text-sm leading-relaxed">
                签文只是趣味参考，命运掌握在自己手中。保持积极的心态，每一天都会是好日子！
              </p>
            </div>
          </div>
        ) : (
          <div className="text-center py-20 text-ink-500">
            暂无统计数据
          </div>
        )}
      </div>
    </div>
  );
}
