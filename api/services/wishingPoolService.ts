import type { Wish, WishingPoolStats, FortuneLevel, SubmitWishRequest } from '../../shared/types.js';

const wishes: Wish[] = [];
let totalCoins = 0;
let totalBlessings = 0;

const lanternColors = [
  '#FF6B6B',
  '#FFD93D',
  '#6BCB77',
  '#4D96FF',
  '#FF8B94',
  '#C41E3A',
  '#D4AF37',
  '#FF9F43',
];

function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getTodayString(): string {
  return getLocalDateString();
}

function generateId(): string {
  return `wish_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function getRandomColor(): string {
  return lanternColors[Math.floor(Math.random() * lanternColors.length)];
}

function submitWish(request: SubmitWishRequest): Wish {
  const { content, coinAmount, fortuneLevel, color } = request;
  
  if (!content || content.trim().length === 0) {
    throw new Error('心愿内容不能为空');
  }
  if (content.length > 100) {
    throw new Error('心愿内容不能超过100字');
  }
  if (coinAmount < 1 || coinAmount > 999) {
    throw new Error('投币数量需在1-999之间');
  }

  const wish: Wish = {
    id: generateId(),
    content: content.trim(),
    fortuneLevel,
    coinAmount,
    blessings: 0,
    createdAt: new Date().toISOString(),
    color: color || getRandomColor(),
  };

  wishes.unshift(wish);
  totalCoins += coinAmount;

  return wish;
}

function getWishes(limit: number = 20, offset: number = 0): Wish[] {
  return wishes.slice(offset, offset + limit);
}

function addBlessing(wishId: string): Wish {
  const wish = wishes.find(w => w.id === wishId);
  if (!wish) {
    throw new Error('心愿不存在');
  }
  wish.blessings++;
  totalBlessings++;
  return wish;
}

function getStats(): WishingPoolStats {
  const today = getTodayString();
  const todayWishes = wishes.filter(w => getLocalDateString(new Date(w.createdAt)) === today).length;

  return {
    totalWishes: wishes.length,
    totalCoins,
    totalBlessings,
    todayWishes,
  };
}

function simulateInitialWishes() {
  const sampleWishes: { content: string; fortuneLevel?: FortuneLevel; coinAmount: number; blessings: number; daysAgo: number }[] = [
    { content: '愿家人身体健康，平安喜乐', fortuneLevel: '上上签', coinAmount: 10, blessings: 28, daysAgo: 0 },
    { content: '希望今年能顺利通过考试', fortuneLevel: '上签', coinAmount: 5, blessings: 15, daysAgo: 0 },
    { content: '愿工作顺利，升职加薪', fortuneLevel: '上签', coinAmount: 8, blessings: 22, daysAgo: 1 },
    { content: '祈求缘分早日到来', fortuneLevel: '中签', coinAmount: 6, blessings: 18, daysAgo: 1 },
    { content: '愿孩子学业进步，茁壮成长', fortuneLevel: '上上签', coinAmount: 12, blessings: 35, daysAgo: 2 },
    { content: '希望生意兴隆，财源广进', coinAmount: 20, blessings: 42, daysAgo: 2 },
    { content: '愿父母长命百岁', fortuneLevel: '上签', coinAmount: 15, blessings: 31, daysAgo: 3 },
    { content: '希望能遇到心仪的人', fortuneLevel: '中签', coinAmount: 7, blessings: 19, daysAgo: 3 },
    { content: '愿今年一切顺遂，心想事成', fortuneLevel: '上上签', coinAmount: 18, blessings: 45, daysAgo: 4 },
    { content: '祈求平安健康，无灾无难', coinAmount: 3, blessings: 12, daysAgo: 5 },
  ];

  sampleWishes.forEach((sample, index) => {
    const date = new Date();
    date.setDate(date.getDate() - sample.daysAgo);
    date.setHours(Math.floor(Math.random() * 12) + 8, Math.floor(Math.random() * 60), 0, 0);

    const wish: Wish = {
      id: `wish_init_${index}`,
      content: sample.content,
      fortuneLevel: sample.fortuneLevel,
      coinAmount: sample.coinAmount,
      blessings: sample.blessings,
      createdAt: date.toISOString(),
      color: lanternColors[index % lanternColors.length],
    };
    wishes.push(wish);
    totalCoins += sample.coinAmount;
    totalBlessings += sample.blessings;
  });

  wishes.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

simulateInitialWishes();

export {
  submitWish,
  getWishes,
  addBlessing,
  getStats,
};
