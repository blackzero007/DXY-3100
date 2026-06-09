import { useEffect, useState } from 'react';
import useFortuneStore from '../stores/useFortuneStore';
import { Users, TrendingUp, RefreshCw } from 'lucide-react';
import type { DistributionItem } from '../../shared/types';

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

export default function Stats() {
  const { stats, fetchStats } = useFortuneStore();
  const [isLoading, setIsLoading] = useState(true);

  const loadStats = async () => {
    setIsLoading(true);
    await fetchStats();
    setIsLoading(false);
  };

  useEffect(() => {
    loadStats();
  }, []);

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
