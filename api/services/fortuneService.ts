import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type { Fortune, FortuneLevel, StatsResponse, StatsHistoryResponse, DailyStatsItem, FortuneCategory, CompareFortunesResponse, HotFortunesResponse, HotFortuneItem } from '../../shared/types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataPath = path.join(__dirname, '../data/fortunes.json');

let fortunes: Fortune[] = [];
let dailyStats: {
  date: string;
  totalDraws: number;
  distribution: Record<string, number>;
  fortuneDrawCounts: Record<number, number>;
} = {
  date: getTodayString(),
  totalDraws: 0,
  distribution: {
    '上上签': 0,
    '上签': 0,
    '中签': 0,
    '下签': 0,
  },
  fortuneDrawCounts: {},
};

let historyStats: DailyStatsItem[] = [];

function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getTodayString(): string {
  return getLocalDateString();
}

function checkAndResetDaily() {
  const today = getTodayString();
  if (dailyStats.date !== today) {
    historyStats.push({
      date: dailyStats.date,
      totalDraws: dailyStats.totalDraws,
    });
    if (historyStats.length > 7) {
      historyStats.shift();
    }
    dailyStats = {
      date: today,
      totalDraws: 0,
      distribution: {
        '上上签': 0,
        '上签': 0,
        '中签': 0,
        '下签': 0,
      },
      fortuneDrawCounts: {},
    };
  }
}

function getDateStringDaysAgo(daysAgo: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return getLocalDateString(date);
}

function getStatsHistory(): StatsHistoryResponse {
  checkAndResetDaily();
  
  const result: DailyStatsItem[] = [];
  for (let i = 6; i >= 0; i--) {
    const date = getDateStringDaysAgo(i);
    if (i === 0) {
      result.push({
        date,
        totalDraws: dailyStats.totalDraws,
      });
    } else {
      const historyItem = historyStats.find(item => item.date === date);
      result.push({
        date,
        totalDraws: historyItem ? historyItem.totalDraws : 0,
      });
    }
  }
  
  return {
    dailyStats: result,
  };
}

function loadFortunes() {
  try {
    const data = fs.readFileSync(dataPath, 'utf-8');
    fortunes = JSON.parse(data) as Fortune[];
  } catch (error) {
    console.error('Failed to load fortunes:', error);
    fortunes = [];
  }
}

loadFortunes();

function getRandomFortune(): Fortune {
  if (fortunes.length === 0) {
    throw new Error('No fortunes available');
  }
  const randomIndex = Math.floor(Math.random() * fortunes.length);
  return fortunes[randomIndex];
}

function getRandomFortuneByCategory(category: FortuneCategory): Fortune {
  const filteredFortunes = fortunes.filter(f => f.category === category);
  if (filteredFortunes.length === 0) {
    throw new Error(`No fortunes available for category: ${category}`);
  }
  const randomIndex = Math.floor(Math.random() * filteredFortunes.length);
  return filteredFortunes[randomIndex];
}

function compareFortunes(): CompareFortunesResponse {
  const careerFortune = getRandomFortuneByCategory('career');
  const relationshipFortune = getRandomFortuneByCategory('relationship');
  
  recordDraw(careerFortune.level as FortuneLevel, careerFortune.id);
  recordDraw(relationshipFortune.level as FortuneLevel, relationshipFortune.id);
  
  return {
    career: careerFortune,
    relationship: relationshipFortune,
  };
}

function recordDraw(level: FortuneLevel, fortuneId?: number) {
  checkAndResetDaily();
  dailyStats.totalDraws++;
  if (dailyStats.distribution[level] !== undefined) {
    dailyStats.distribution[level]++;
  }
  if (fortuneId !== undefined) {
    dailyStats.fortuneDrawCounts[fortuneId] = (dailyStats.fortuneDrawCounts[fortuneId] || 0) + 1;
  }
}

function getStats(): StatsResponse {
  checkAndResetDaily();
  
  const levels: FortuneLevel[] = ['上上签', '上签', '中签', '下签'];
  const distribution = levels.map((level) => {
    const count = dailyStats.distribution[level] || 0;
    const percentage = dailyStats.totalDraws > 0
      ? Math.round((count / dailyStats.totalDraws) * 100)
      : 0;
    return { level, count, percentage };
  });

  return {
    totalDraws: dailyStats.totalDraws,
    distribution,
  };
}

function simulateInitialStats() {
  const baseDraws = Math.floor(Math.random() * 500) + 200;
  
  const weights: Record<FortuneLevel, number> = {
    '上上签': 10,
    '上签': 30,
    '中签': 45,
    '下签': 15,
  };
  
  const levels: FortuneLevel[] = ['上上签', '上签', '中签', '下签'];
  const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);
  
  dailyStats.totalDraws = baseDraws;
  levels.forEach((level) => {
    dailyStats.distribution[level] = Math.floor((weights[level] / totalWeight) * baseDraws);
  });

  dailyStats.fortuneDrawCounts = {};
  const shuffled = [...fortunes].sort(() => Math.random() - 0.5);
  const topCount = Math.min(20, shuffled.length);
  let remaining = baseDraws;
  for (let i = 0; i < topCount; i++) {
    const share = i < topCount - 1 ? Math.floor(remaining * (Math.random() * 0.3 + 0.05)) : remaining;
    dailyStats.fortuneDrawCounts[shuffled[i].id] = share;
    remaining -= share;
  }
  
  historyStats = [];
  for (let i = 6; i >= 1; i--) {
    const date = getDateStringDaysAgo(i);
    const variation = (Math.random() - 0.5) * 0.4;
    const historicalDraws = Math.floor(baseDraws * (1 + variation));
    historyStats.push({
      date,
      totalDraws: Math.max(50, historicalDraws),
    });
  }
}

function getHotFortunes(limit: number = 5): HotFortunesResponse {
  checkAndResetDaily();

  const entries = Object.entries(dailyStats.fortuneDrawCounts)
    .map(([idStr, count]) => ({ id: parseInt(idStr, 10), count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);

  const list: HotFortuneItem[] = entries.map((entry, index) => {
    const fortune = fortunes.find(f => f.id === entry.id);
    return {
      rank: index + 1,
      fortune: fortune!,
      drawCount: entry.count,
    };
  }).filter(item => item.fortune);

  return {
    list,
    date: dailyStats.date,
  };
}

simulateInitialStats();

function getAllFortunes(): Fortune[] {
  return fortunes;
}

function getFortuneById(id: number): Fortune | undefined {
  return fortunes.find(f => f.id === id);
}

function searchFortunes(keyword?: string, level?: FortuneLevel): Fortune[] {
  let result = fortunes;

  if (level) {
    result = result.filter(f => f.level === level);
  }

  if (keyword && keyword.trim()) {
    const query = keyword.trim().toLowerCase();
    result = result.filter(f =>
      f.fortune.toLowerCase().includes(query) ||
      f.poem.toLowerCase().includes(query) ||
      f.poemAuthor.toLowerCase().includes(query) ||
      f.good.toLowerCase().includes(query) ||
      f.bad.toLowerCase().includes(query) ||
      f.luckyColor.toLowerCase().includes(query) ||
      f.id.toString() === query
    );
  }

  const levelOrder: Record<FortuneLevel, number> = {
    '上上签': 0,
    '上签': 1,
    '中签': 2,
    '下签': 3,
  };

  return result.sort((a, b) => levelOrder[a.level] - levelOrder[b.level] || a.id - b.id);
}

export {
  getRandomFortune,
  getRandomFortuneByCategory,
  compareFortunes,
  recordDraw,
  getStats,
  getStatsHistory,
  getHotFortunes,
  getAllFortunes,
  getFortuneById,
  searchFortunes,
};
