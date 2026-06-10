import express, { type Request, type Response } from 'express';
import { getRandomFortune, recordDraw, getStats, compareFortunes } from '../services/fortuneService.js';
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

export default router;
