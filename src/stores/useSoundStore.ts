import { create } from 'zustand';
import { soundManager } from '../utils/soundManager';
import type { FortuneLevel } from '../../shared/types';

const SOUND_ENABLED_KEY = 'fortune_sound_enabled';

interface SoundState {
  enabled: boolean;
  initSound: () => void;
  toggleSound: () => void;
  playShake: () => void;
  stopShake: () => void;
  playStickDraw: () => void;
  playFortuneResult: (level: FortuneLevel) => void;
  playClick: () => void;
}

const useSoundStore = create<SoundState>((set, get) => ({
  enabled: true,

  initSound: () => {
    try {
      const stored = localStorage.getItem(SOUND_ENABLED_KEY);
      if (stored !== null) {
        set({ enabled: stored === 'true' });
      }
    } catch (e) {
      console.warn('Failed to load sound setting:', e);
    }
  },

  toggleSound: () => {
    const { enabled } = get();
    const newEnabled = !enabled;
    set({ enabled: newEnabled });
    try {
      localStorage.setItem(SOUND_ENABLED_KEY, String(newEnabled));
    } catch (e) {
      console.warn('Failed to save sound setting:', e);
    }
    if (newEnabled) {
      soundManager.playClick();
    }
  },

  playShake: () => {
    if (get().enabled) {
      soundManager.startShakeLoop();
    }
  },

  stopShake: () => {
    soundManager.stopShakeLoop();
  },

  playStickDraw: () => {
    if (get().enabled) {
      soundManager.playStickDraw();
    }
  },

  playFortuneResult: (level: FortuneLevel) => {
    if (get().enabled) {
      soundManager.playFortuneResult(level);
    }
  },

  playClick: () => {
    if (get().enabled) {
      soundManager.playClick();
    }
  },
}));

export default useSoundStore;
