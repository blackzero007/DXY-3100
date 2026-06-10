import { useEffect, useState } from 'react';
import { X, Briefcase, Heart, Coins, Activity, Sparkles } from 'lucide-react';
import type { Fortune } from '../../shared/types';
import { getFortuneInterpretation, getInterpretationTitle, type Interpretation } from '../utils/interpretFortune';

interface InterpretationModalProps {
  fortune: Fortune;
  isOpen: boolean;
  onClose: () => void;
}

export default function InterpretationModal({ fortune, isOpen, onClose }: InterpretationModalProps) {
  const [interpretation, setInterpretation] = useState<Interpretation | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      const timer = setTimeout(() => {
        const result = getFortuneInterpretation(fortune);
        setInterpretation(result);
        setIsLoading(false);
      }, 800);
      return () => clearTimeout(timer);
    } else {
      setInterpretation(null);
    }
  }, [isOpen, fortune]);

  if (!isOpen) return null;

  const items = [
    { key: 'career', label: '事业', icon: Briefcase, color: 'text-blue-600' },
    { key: 'love', label: '感情', icon: Heart, color: 'text-rose-500' },
    { key: 'wealth', label: '财运', icon: Coins, color: 'text-amber-600' },
    { key: 'health', label: '健康', icon: Activity, color: 'text-emerald-600' },
  ] as const;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative w-full max-w-md bg-transparent animate-fade-in">
        <button
          onClick={onClose}
          className="
            absolute -top-2 -right-2 z-10
            w-10 h-10 rounded-full bg-white dark:bg-paper-700 shadow-lg
            flex items-center justify-center
            text-ink-600 dark:text-ink-300 hover:text-vermilion-500
            transition-all duration-200 hover:scale-110
          "
        >
          <X className="w-5 h-5" />
        </button>

        <div className="paper-texture gold-border rounded-2xl overflow-hidden scroll-shadow max-h-[80vh] flex flex-col">
          <div className="p-4 border-b border-gold-200 dark:border-gold-800 flex-shrink-0">
            <h3 className="font-display text-xl text-center text-vermilion-600 dark:text-vermilion-400 flex items-center justify-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500 dark:text-amber-400" />
              AI 解签
              <Sparkles className="w-5 h-5 text-amber-500 dark:text-amber-400" />
            </h3>
            <p className="text-center text-ink-500 dark:text-ink-300 text-sm mt-1 font-serif">
              {getInterpretationTitle(fortune)}
            </p>
          </div>

          <div className="p-4 overflow-y-auto flex-1 scrollbar-hide">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="relative">
                  <div className="w-16 h-16 border-4 border-gold-300 dark:border-gold-700 border-t-vermilion-500 dark:border-t-vermilion-400 rounded-full animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="font-display text-lg text-vermilion-600 dark:text-vermilion-400">解</span>
                  </div>
                </div>
                <p className="text-ink-500 dark:text-ink-300 text-sm font-serif mt-4">正在解读签文...</p>
              </div>
            ) : interpretation ? (
              <div className="space-y-4">
                {items.map(({ key, label, icon: Icon, color }) => (
                  <div
                    key={key}
                    className="
                      bg-white/60 dark:bg-paper-600/60 rounded-xl p-4
                      border border-gold-200/50 dark:border-gold-700/50
                      shadow-sm
                    "
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div className={`p-1.5 rounded-lg bg-white dark:bg-paper-500 shadow-sm ${color}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="font-display text-base text-ink-800 dark:text-ink-950">{label}</span>
                    </div>
                    <p className="text-ink-600 dark:text-ink-300 font-serif text-sm leading-relaxed pl-8">
                      {interpretation[key]}
                    </p>
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <div className="p-4 pt-0 border-t border-gold-100 dark:border-gold-800 flex-shrink-0">
            <p className="text-center text-ink-400 dark:text-ink-400 text-xs font-serif">
              解签仅供娱乐参考，命运掌握在自己手中
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
