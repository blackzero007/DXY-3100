import type { FortuneLevel } from '../../shared/types';

class SoundManager {
  private audioContext: AudioContext | null = null;
  private shakeInterval: number | null = null;
  private shakeTimeout: number | null = null;

  private getContext(): AudioContext {
    if (!this.audioContext) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioContext = new AC();
    }
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
    return this.audioContext;
  }

  private playTone(
    frequency: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume: number = 0.3,
    startDelay: number = 0
  ): void {
    try {
      const ctx = this.getContext();
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, ctx.currentTime + startDelay);

      gainNode.gain.setValueAtTime(0, ctx.currentTime + startDelay);
      gainNode.gain.linearRampToValueAtTime(volume, ctx.currentTime + startDelay + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startDelay + duration);

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.start(ctx.currentTime + startDelay);
      oscillator.stop(ctx.currentTime + startDelay + duration);
    } catch (e) {
      console.warn('Audio playback failed:', e);
    }
  }

  private playNoise(
    duration: number,
    volume: number = 0.2,
    startDelay: number = 0,
    filterFreq: number = 2000
  ): void {
    try {
      const ctx = this.getContext();
      const bufferSize = ctx.sampleRate * duration;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);

      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = filterFreq;
      filter.Q.value = 1;

      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(volume, ctx.currentTime + startDelay);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startDelay + duration);

      source.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(ctx.destination);

      source.start(ctx.currentTime + startDelay);
    } catch (e) {
      console.warn('Noise playback failed:', e);
    }
  }

  playShakeCollision(): void {
    const baseFreq = 800 + Math.random() * 400;
    this.playNoise(0.08, 0.15, 0, baseFreq);
    this.playTone(baseFreq, 0.06, 'triangle', 0.08, 0);
    this.playTone(baseFreq * 1.5, 0.04, 'sine', 0.05, 0.01);
  }

  startShakeLoop(): void {
    this.stopShakeLoop();
    this.playShakeCollision();
    this.shakeInterval = window.setInterval(() => {
      this.playShakeCollision();
    }, 150 + Math.random() * 100);
  }

  stopShakeLoop(): void {
    if (this.shakeInterval !== null) {
      clearInterval(this.shakeInterval);
      this.shakeInterval = null;
    }
    if (this.shakeTimeout !== null) {
      clearTimeout(this.shakeTimeout);
      this.shakeTimeout = null;
    }
  }

  playStickDraw(): void {
    this.playTone(600, 0.1, 'sine', 0.2, 0);
    this.playTone(900, 0.15, 'sine', 0.15, 0.05);
    this.playNoise(0.15, 0.1, 0, 1500);
  }

  playFortuneResult(level: FortuneLevel): void {
    switch (level) {
      case '上上签':
        this.playBestFortune();
        break;
      case '上签':
        this.playGoodFortune();
        break;
      case '中签':
        this.playMediumFortune();
        break;
      case '下签':
        this.playBadFortune();
        break;
    }
  }

  private playPentatonicSequence(
    frequencies: number[],
    noteDuration: number,
    baseVolume: number
  ): void {
    frequencies.forEach((freq, index) => {
      this.playTone(freq, noteDuration * 1.5, 'sine', baseVolume, index * noteDuration);
      this.playTone(freq / 2, noteDuration * 1.5, 'triangle', baseVolume * 0.3, index * noteDuration);
    });
  }

  private playBestFortune(): void {
    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50];
    this.playPentatonicSequence(pentatonic, 0.18, 0.25);
    setTimeout(() => {
      this.playTone(1046.50, 0.5, 'sine', 0.3, 0);
      this.playTone(1318.51, 0.6, 'sine', 0.2, 0.1);
      this.playTone(1567.98, 0.8, 'sine', 0.15, 0.2);
    }, pentatonic.length * 180);
  }

  private playGoodFortune(): void {
    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.00];
    this.playPentatonicSequence(pentatonic, 0.2, 0.22);
    setTimeout(() => {
      this.playTone(880.00, 0.4, 'sine', 0.25, 0);
      this.playTone(1046.50, 0.5, 'sine', 0.2, 0.15);
    }, pentatonic.length * 200);
  }

  private playMediumFortune(): void {
    const pentatonic = [440.00, 523.25, 587.33, 659.25];
    this.playPentatonicSequence(pentatonic, 0.22, 0.2);
    setTimeout(() => {
      this.playTone(659.25, 0.4, 'sine', 0.22, 0);
      this.playTone(783.99, 0.45, 'sine', 0.18, 0.12);
    }, pentatonic.length * 220);
  }

  private playBadFortune(): void {
    const lowNotes = [392.00, 349.23, 329.63, 293.66];
    lowNotes.forEach((freq, index) => {
      this.playTone(freq, 0.35, 'sine', 0.18, index * 0.25);
      this.playTone(freq * 0.5, 0.35, 'triangle', 0.12, index * 0.25);
    });
  }

  playClick(): void {
    this.playTone(800, 0.05, 'sine', 0.1, 0);
  }

  destroy(): void {
    this.stopShakeLoop();
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}

export const soundManager = new SoundManager();
