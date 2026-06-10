import express, { type Request, type Response } from 'express';
import { getRandomFortune, recordDraw, getStats, compareFortunes, getAllFortunes, getFortuneById, searchFortunes } from '../services/fortuneService.js';
import type { FortuneLevel } from '../../shared/types.js';

const router = express.Router();

router.get('/draw', (_req: Request, res: Response) => {
  try {
    const fortune = getRandomFortune();
    recordDraw(fortune.level as FortuneLevel);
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

export default router;
