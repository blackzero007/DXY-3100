import express, { type Request, type Response } from 'express';
import { submitWish, getWishes, addBlessing, getStats } from '../services/wishingPoolService.js';
import type { SubmitWishRequest } from '../../shared/types.js';

const router = express.Router();

router.post('/wish', (req: Request, res: Response) => {
  try {
    const { content, coinAmount, fortuneLevel, color } = req.body as SubmitWishRequest;
    const wish = submitWish({ content, coinAmount, fortuneLevel, color });
    res.json({
      success: true,
      data: wish,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to submit wish',
    });
  }
});

router.get('/wishes', (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = parseInt(req.query.offset as string) || 0;
    const wishes = getWishes(limit, offset);
    res.json({
      success: true,
      data: wishes,
    });
  } catch {
    res.status(500).json({
      success: false,
      error: 'Failed to get wishes',
    });
  }
});

router.post('/wish/:id/blessing', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const wish = addBlessing(id);
    res.json({
      success: true,
      data: wish,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to add blessing',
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
  } catch {
    res.status(500).json({
      success: false,
      error: 'Failed to get stats',
    });
  }
});

export default router;
