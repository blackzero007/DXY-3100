export type FortuneLevel = '上上签' | '上签' | '中签' | '下签';

export type FortuneCategory = 'career' | 'relationship' | 'general';

export interface Fortune {
  id: number;
  level: FortuneLevel;
  fortune: string;
  good: string;
  bad: string;
  poem: string;
  poemAuthor: string;
  luckyNumber: number;
  luckyColor: string;
  luckyColorHex: string;
  category: FortuneCategory;
  wisdom: string;
}

export interface CompareFortunesResponse {
  career: Fortune;
  relationship: Fortune;
}

export interface Favorite {
  id: string;
  fortune: Fortune;
  date: string;
}

export interface DrawHistoryItem {
  id: string;
  fortune: Fortune;
  date: string;
  drawnAt?: string;
}

export interface DistributionItem {
  level: FortuneLevel;
  count: number;
  percentage: number;
}

export interface StatsResponse {
  totalDraws: number;
  distribution: DistributionItem[];
}

export interface DailyStatsItem {
  date: string;
  totalDraws: number;
}

export interface StatsHistoryResponse {
  dailyStats: DailyStatsItem[];
}

export interface HotFortuneItem {
  rank: number;
  fortune: Fortune;
  drawCount: number;
}

export interface HotFortunesResponse {
  list: HotFortuneItem[];
  date: string;
}

export interface Wish {
  id: string;
  content: string;
  fortuneLevel?: FortuneLevel;
  coinAmount: number;
  blessings: number;
  createdAt: string;
  color: string;
}

export interface WishingPoolStats {
  totalWishes: number;
  totalCoins: number;
  totalBlessings: number;
  todayWishes: number;
}

export interface SubmitWishRequest {
  content: string;
  coinAmount: number;
  fortuneLevel?: FortuneLevel;
  color?: string;
}

export interface FortuneComment {
  id: string;
  fortuneId: number;
  nickname: string;
  content: string;
  emoji: string;
  createdAt: string;
}

export interface SubmitFortuneCommentRequest {
  fortuneId: number;
  nickname?: string;
  content: string;
  emoji?: string;
}
