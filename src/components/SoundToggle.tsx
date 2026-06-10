import { Volume2, VolumeX } from 'lucide-react';
import useSoundStore from '../stores/useSoundStore';

export default function SoundToggle() {
  const { enabled, toggleSound } = useSoundStore();

  return (
    <button
      onClick={toggleSound}
      className={`
        fixed top-4 right-4 z-50
        w-11 h-11 flex items-center justify-center
        rounded-full backdrop-blur-md
        transition-all duration-300 ease-out
        shadow-lg hover:shadow-xl
        active:scale-95 hover:scale-105
        ${enabled
          ? 'bg-gradient-to-br from-gold-400/90 to-gold-500/90 text-white border border-gold-300/50'
          : 'bg-white/70 text-ink-400 border border-ink-200/50 hover:text-ink-500'
        }
      `}
      title={enabled ? '关闭音效' : '开启音效'}
    >
      {enabled ? (
        <Volume2 className="w-5 h-5 drop-shadow-sm" />
      ) : (
        <VolumeX className="w-5 h-5" />
      )}
      {enabled && (
        <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
      )}
    </button>
  );
}
