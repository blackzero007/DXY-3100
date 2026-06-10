import type { FortuneComment, SubmitFortuneCommentRequest, FortuneLevel } from '../../shared/types.js';

const comments: FortuneComment[] = [];

const defaultEmojis = ['🙏', '✨', '🌟', '🍀', '🎋', '❤️', '🌸', '😊', '🙌', '💫'];
const defaultNicknames = ['匿名善信', '有缘人', '香客', '求签人', '信众'];

function generateId(): string {
  return `comment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function getRandomEmoji(): string {
  return defaultEmojis[Math.floor(Math.random() * defaultEmojis.length)];
}

function getRandomNickname(): string {
  return defaultNicknames[Math.floor(Math.random() * defaultNicknames.length)];
}

function submitComment(request: SubmitFortuneCommentRequest): FortuneComment {
  const { fortuneId, nickname, content, emoji } = request;

  if (!fortuneId || isNaN(fortuneId)) {
    throw new Error('签文ID无效');
  }
  if (!content || content.trim().length === 0) {
    throw new Error('留言内容不能为空');
  }
  if (content.length > 200) {
    throw new Error('留言内容不能超过200字');
  }

  const comment: FortuneComment = {
    id: generateId(),
    fortuneId,
    nickname: nickname?.trim() || getRandomNickname(),
    content: content.trim(),
    emoji: emoji || getRandomEmoji(),
    createdAt: new Date().toISOString(),
  };

  comments.unshift(comment);
  return comment;
}

function getCommentsByFortuneId(fortuneId: number, limit: number = 50, offset: number = 0): FortuneComment[] {
  const filtered = comments
    .filter(c => c.fortuneId === fortuneId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return filtered.slice(offset, offset + limit);
}

function getCommentCountByFortuneId(fortuneId: number): number {
  return comments.filter(c => c.fortuneId === fortuneId).length;
}

function simulateInitialComments() {
  const sampleComments: { fortuneId: number; nickname?: string; content: string; emoji?: string; daysAgo: number; hoursAgo: number }[] = [
    { fortuneId: 1, content: '今天抽到这支签，希望真的能心想事成！', emoji: '🙏', daysAgo: 0, hoursAgo: 2 },
    { fortuneId: 1, content: '上个月抽到的，真的应验了，来还愿！', nickname: '小李', emoji: '✨', daysAgo: 5, hoursAgo: 0 },
    { fortuneId: 1, content: '第二次抽到这支签了，缘分啊', emoji: '🌟', daysAgo: 3, hoursAgo: 5 },
    { fortuneId: 2, content: '希望今年事业能有突破', emoji: '💪', daysAgo: 1, hoursAgo: 8 },
    { fortuneId: 2, content: '和男朋友一起来求的，希望我们能长久', nickname: '小美', emoji: '❤️', daysAgo: 2, hoursAgo: 3 },
    { fortuneId: 3, content: '签文说的很准，最近确实有点不顺，希望能转好运', emoji: '🍀', daysAgo: 0, hoursAgo: 6 },
    { fortuneId: 3, content: '给家人求的平安，希望一切都好', nickname: '孝顺女儿', emoji: '🙏', daysAgo: 4, hoursAgo: 10 },
    { fortuneId: 4, content: '上签！开心！今天一定会有好事发生', emoji: '🎉', daysAgo: 0, hoursAgo: 1 },
    { fortuneId: 4, content: '诗写的真好，意境深远', nickname: '诗词爱好者', emoji: '📜', daysAgo: 7, hoursAgo: 0 },
    { fortuneId: 5, content: '希望考试能顺利通过！', emoji: '🎋', daysAgo: 1, hoursAgo: 12 },
    { fortuneId: 5, content: '求姻缘，希望能遇到对的人', emoji: '💕', daysAgo: 2, hoursAgo: 7 },
    { fortuneId: 6, content: '抽到下签有点担心，但我知道要更加努力', nickname: '积极向上', emoji: '💪', daysAgo: 1, hoursAgo: 4 },
    { fortuneId: 6, content: '下签不可怕，心态要好，加油！', emoji: '🌈', daysAgo: 3, hoursAgo: 2 },
    { fortuneId: 7, content: '上上签！太开心了哈哈哈', emoji: '🎊', daysAgo: 0, hoursAgo: 4 },
    { fortuneId: 7, content: '来还愿的，真的灵验了！感谢！', nickname: '还愿人', emoji: '🙏', daysAgo: 10, hoursAgo: 0 },
    { fortuneId: 8, content: '宜静不宜动，最近先稳一稳吧', emoji: '🧘', daysAgo: 2, hoursAgo: 9 },
    { fortuneId: 9, content: '幸运数字和我生日一样！太巧了', emoji: '✨', daysAgo: 1, hoursAgo: 1 },
    { fortuneId: 10, content: '幸运颜色正好是我最喜欢的颜色，开心！', nickname: '色彩控', emoji: '🎨', daysAgo: 0, hoursAgo: 3 },
  ];

  sampleComments.forEach((sample, index) => {
    const date = new Date();
    date.setDate(date.getDate() - sample.daysAgo);
    date.setHours(date.getHours() - sample.hoursAgo, Math.floor(Math.random() * 60), 0, 0);

    const comment: FortuneComment = {
      id: `comment_init_${index}`,
      fortuneId: sample.fortuneId,
      nickname: sample.nickname || getRandomNickname(),
      content: sample.content,
      emoji: sample.emoji || getRandomEmoji(),
      createdAt: date.toISOString(),
    };
    comments.push(comment);
  });

  comments.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

simulateInitialComments();

export {
  submitComment,
  getCommentsByFortuneId,
  getCommentCountByFortuneId,
};
