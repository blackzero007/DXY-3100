import { useState, useEffect, useMemo } from 'react';
import useSoundStore from '../stores/useSoundStore';

interface FortuneTubeProps {
  onDraw: () => void;
  isDrawing: boolean;
  disabled?: boolean;
  isFirstDrawToday?: boolean;
}

interface Particle {
  id: number;
  left: number;
  delay: number;
  duration: number;
  size: number;
  type: 'dot' | 'star';
}

export default function FortuneTube({ onDraw, isDrawing, disabled, isFirstDrawToday }: FortuneTubeProps) {
  const [isHovered, setIsHovered] = useState(false);
  const { playShake, stopShake, playStickDraw, playClick } = useSoundStore();

  const particles = useMemo<Particle[]>(() => {
    if (!isFirstDrawToday || !isDrawing) return [];
    const count = 30;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 2,
      duration: 3 + Math.random() * 4,
      size: 4 + Math.random() * 8,
      type: Math.random() > 0.7 ? 'star' : 'dot',
    }));
  }, [isFirstDrawToday, isDrawing]);

  useEffect(() => {
    if (isDrawing) {
      playShake();
      const drawTimer = setTimeout(() => {
        stopShake();
        playStickDraw();
      }, 1400);
      return () => {
        clearTimeout(drawTimer);
        stopShake();
      };
    } else {
      stopShake();
    }
  }, [isDrawing, playShake, stopShake, playStickDraw]);

  const handleClick = () => {
    if (!isDrawing && !disabled) {
      playClick();
      onDraw();
    }
  };

  return (
    <div className="flex flex-col items-center relative">
      {isFirstDrawToday && isDrawing && (
        <div className="gold-particles-container">
          {particles.map((p) => (
            <div
              key={p.id}
              className={`gold-particle ${p.type === 'star' ? 'star' : ''}`}
              style={{
                left: `${p.left}%`,
                width: `${p.size}px`,
                height: `${p.size}px`,
                animationDelay: `${p.delay}s`,
                animationDuration: `${p.duration}s`,
              }}
            />
          ))}
        </div>
      )}

      <div
        onClick={handleClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`
          relative cursor-pointer select-none
          transition-all duration-300 ease-out
          ${isDrawing ? 'animate-shake' : ''}
          ${isHovered && !isDrawing && !disabled ? 'scale-105' : 'scale-100'}
          ${disabled ? 'opacity-60 cursor-not-allowed' : ''}
        `}
      >
        {isFirstDrawToday && (
          <div className="first-draw-badge">
            <div className="first-draw-glow" />
            <span className="first-draw-text relative z-10">今日首签</span>
          </div>
        )}

        <div className="relative w-48 h-64 md:w-56 md:h-72">
          <div
            className="absolute inset-0 rounded-t-3xl rounded-b-[60%] overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, #C41E3A 0%, #8E1528 50%, #6F101F 100%)',
              boxShadow: `
                inset -8px 0 20px rgba(0, 0, 0, 0.3),
                inset 8px 0 20px rgba(255, 255, 255, 0.1),
                0 10px 30px rgba(196, 30, 58, 0.4)
              `,
            }}
          >
            <div
              className="absolute inset-x-4 top-6 bottom-16 rounded-2xl opacity-30"
              style={{
                background: 'linear-gradient(180deg, #D4AF37 0%, #B8962F 100%)',
              }}
            />
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center">
              <span
                className="font-display text-3xl md:text-4xl"
                style={{ color: '#D4AF37', textShadow: '2px 2px 4px rgba(0,0,0,0.3)' }}
              >
                签
              </span>
            </div>
          </div>

          <div
            className="absolute -top-2 left-1/2 -translate-x-1/2 w-40 h-6 rounded-t-lg"
            style={{
              background: 'linear-gradient(180deg, #D4AF37 0%, #B8962F 100%)',
              boxShadow: '0 -2px 10px rgba(212, 175, 55, 0.5)',
            }}
          />

          <div
            className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-44 h-8 rounded-b-[60%]"
            style={{
              background: 'linear-gradient(180deg, #8E1528 0%, #6F101F 100%)',
              boxShadow: '0 4px 15px rgba(0, 0, 0, 0.3)',
            }}
          />

          <div
            className="absolute top-16 left-1/2 -translate-x-1/2 w-32 h-20 overflow-hidden"
            style={{ opacity: isDrawing ? 1 : 0.8 }}
          >
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="absolute bottom-0 w-3 h-16 rounded-t-sm"
                style={{
                  left: `${i * 25 + 10}%`,
                  background: 'linear-gradient(180deg, #FFFDF8 0%, #F5DEB3 100%)',
                  transform: isDrawing
                    ? `translateY(${Math.sin(i * 0.8) * 8}px)`
                    : `translateY(${i % 2 === 0 ? 0 : -4}px)`,
                  transition: 'transform 0.15s ease-in-out',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                }}
              />
            ))}
          </div>
        </div>

        {isDrawing && (
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-full animate-draw"
          >
            <div
              className="w-10 h-32 rounded-t-sm flex items-center justify-center"
              style={{
                background: 'linear-gradient(180deg, #FFFDF8 0%, #F5DEB3 100%)',
                boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
              }}
            >
              <span className="writing-mode-vertical text-vermilion-500 font-display text-sm">
                今日签
              </span>
            </div>
          </div>
        )}
      </div>

      <p className="mt-6 text-ink-600 dark:text-ink-300 font-display text-lg">
        {disabled ? '今日已抽签' : isDrawing ? '正在求签...' : '点击签筒抽取今日运势'}
      </p>
    </div>
  );
}
