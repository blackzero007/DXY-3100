import express, { type Request, type Response } from 'express';
import { getRandomFortune, recordDraw, getStats, getStatsHistory, getHotFortunes, compareFortunes, getAllFortunes, getFortuneById, searchFortunes } from '../services/fortuneService.js';
import { submitComment, getCommentsByFortuneId, getCommentCountByFortuneId } from '../services/fortuneCommentService.js';
import type { FortuneLevel, SubmitFortuneCommentRequest } from '../../shared/types.js';

const router = express.Router();

router.get('/draw', (_req: Request, res: Response) => {
  try {
    const fortune = getRandomFortune();
    recordDraw(fortune.level as FortuneLevel, fortune.id);
    res.json({
      success: true,
      data: fortune,
    });
  } catch (_error) {
    res.status(500).json({
      success: false,
      error: 'Failed to draw fortune',
    });
  }
});

router.post('/draw', (req: Request, res: Response) => {
  try {
    const { level } = req.body;
    if (level) {
      recordDraw(level as FortuneLevel);
    }
    res.json({ success: true });
  } catch (_error) {
    res.status(500).json({
      success: false,
      error: 'Failed to record draw',
    });
  }
});

router.get('/compare', (_req: Request, res: Response) => {
  try {
    const result = compareFortunes();
    res.json({
      success: true,
      data: result,
    });
  } catch {
    res.status(500).json({
      success: false,
      error: 'Failed to compare fortunes',
    });
  }
});

router.get('/stats', (_req: Request, res: Response) => {
  try {
    const stats = getStats();
    res.json({
      success: true,
      data: stats,
    });
  } catch (_error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get stats',
    });
  }
});

router.get('/stats/history', (_req: Request, res: Response) => {
  try {
    const history = getStatsHistory();
    res.json({
      success: true,
      data: history,
    });
  } catch (_error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get stats history',
    });
  }
});

router.get('/stats/hot', (_req: Request, res: Response) => {
  try {
    const hot = getHotFortunes(5);
    res.json({
      success: true,
      data: hot,
    });
  } catch (_error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get hot fortunes',
    });
  }
});

router.get('/list', (req: Request, res: Response) => {
  try {
    const { keyword, level } = req.query;
    const validLevels: FortuneLevel[] = ['上上签', '上签', '中签', '下签'];
    const parsedLevel = validLevels.includes(level as FortuneLevel) ? (level as FortuneLevel) : undefined;
    const fortunes = searchFortunes(keyword as string, parsedLevel);
    res.json({
      success: true,
      data: fortunes,
    });
  } catch (_error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get fortunes list',
    });
  }
});

router.get('/:id', (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({
        success: false,
        error: 'Invalid fortune id',
      });
      return;
    }
    const fortune = getFortuneById(id);
    if (!fortune) {
      res.status(404).json({
        success: false,
        error: 'Fortune not found',
      });
      return;
    }
    res.json({
      success: true,
      data: fortune,
    });
  } catch (_error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get fortune',
    });
  }
});

router.post('/:id/comment', (req: Request, res: Response) => {
  try {
    const fortuneId = parseInt(req.params.id, 10);
    if (isNaN(fortuneId)) {
      res.status(400).json({
        success: false,
        error: '签文ID无效',
      });
      return;
    }
    const fortune = getFortuneById(fortuneId);
    if (!fortune) {
      res.status(404).json({
        success: false,
        error: '签文不存在',
      });
      return;
    }
    const { nickname, content, emoji } = req.body as Omit<SubmitFortuneCommentRequest, 'fortuneId'>;
    const comment = submitComment({ fortuneId, nickname, content, emoji });
    res.json({
      success: true,
      data: comment,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : '发布留言失败',
    });
  }
});

router.get('/:id/comments', (req: Request, res: Response) => {
  try {
    const fortuneId = parseInt(req.params.id, 10);
    if (isNaN(fortuneId)) {
      res.status(400).json({
        success: false,
        error: '签文ID无效',
      });
      return;
    }
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;
    const comments = getCommentsByFortuneId(fortuneId, limit, offset);
    const totalCount = getCommentCountByFortuneId(fortuneId);
    res.json({
      success: true,
      data: {
        list: comments,
        totalCount,
      },
    });
  } catch (_error) {
    res.status(500).json({
      success: false,
      error: '获取留言失败',
    });
  }
});

export default router;
