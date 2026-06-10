import { useState, useEffect, useCallback } from 'react';
import { X, Download, Share2, Image as ImageIcon, Check } from 'lucide-react';
import type { Fortune } from '../../shared/types';
import { generatePoster, downloadImage, copyShareLink } from '../utils/generatePoster';

interface PosterModalProps {
  fortune: Fortune;
  isOpen: boolean;
  onClose: () => void;
}

export default function PosterModal({ fortune, isOpen, onClose }: PosterModalProps) {
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generatePosterImage = useCallback(async () => {
    setIsGenerating(true);
    setError(null);
    try {
      const url = await generatePoster(fortune);
      setPosterUrl(url);
    } catch (err) {
      setError('海报生成失败，请重试');
      console.error('Poster generation failed:', err);
    } finally {
      setIsGenerating(false);
    }
  }, [fortune]);

  useEffect(() => {
    if (isOpen) {
      generatePosterImage();
    } else {
      setPosterUrl(null);
      setError(null);
      setCopied(false);
    }
  }, [isOpen, generatePosterImage]);

  const handleDownload = () => {
    if (!posterUrl) return;
    const filename = `幸运签_${fortune.level}_${Date.now()}.png`;
    downloadImage(posterUrl, filename);
  };

  const handleShare = async () => {
    const success = await copyShareLink(fortune);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      <div className="relative w-full max-w-sm bg-transparent animate-fade-in">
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

        <div className="paper-texture gold-border rounded-2xl overflow-hidden scroll-shadow">
          <div className="p-4 border-b border-gold-200 dark:border-gold-800">
            <h3 className="font-display text-xl text-center text-vermilion-600 dark:text-vermilion-400">
              分享海报
            </h3>
          </div>

          <div className="p-4">
            <div className="relative aspect-[5/8] bg-paper-100 dark:bg-paper-700 rounded-lg overflow-hidden border border-gold-200 dark:border-gold-700">
              {isGenerating ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="animate-spin w-10 h-10 border-4 border-gold-300 border-t-vermilion-500 rounded-full mb-3" />
                  <p className="text-ink-500 dark:text-ink-300 text-sm font-serif">正在生成海报...</p>
                </div>
              ) : error ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
                  <ImageIcon className="w-12 h-12 text-ink-300 mb-3" />
                  <p className="text-ink-500 dark:text-ink-300 text-sm text-center mb-3">{error}</p>
                  <button
                    onClick={generatePosterImage}
                    className="
                      px-4 py-2 text-sm font-serif
                      bg-vermilion-500 text-white rounded-full
                      hover:bg-vermilion-600 transition-colors
                    "
                  >
                    重新生成
                  </button>
                </div>
              ) : posterUrl ? (
                <img
                  src={posterUrl}
                  alt="幸运签海报"
                  className="w-full h-full object-contain"
                />
              ) : null}
            </div>
          </div>

          <div className="p-4 pt-0 space-y-3">
            <button
              onClick={handleDownload}
              disabled={!posterUrl || isGenerating}
              className="
                w-full flex items-center justify-center gap-2
                py-3 px-6 rounded-full
                bg-gradient-to-r from-vermilion-500 to-vermilion-600
                text-white font-serif
                shadow-md hover:shadow-lg
                transition-all duration-300
                hover:scale-[1.02] active:scale-[0.98]
                disabled:opacity-50 disabled:cursor-not-allowed
                disabled:hover:scale-100
              "
            >
              <Download className="w-5 h-5" />
              保存到本地
            </button>

            <button
              onClick={handleShare}
              disabled={isGenerating}
              className="
                w-full flex items-center justify-center gap-2
                py-3 px-6 rounded-full
                bg-white border-2 border-gold-400
                text-gold-600 font-serif
                hover:bg-gold-50 hover:border-gold-500
                dark:bg-paper-600 dark:border-gold-600 dark:text-gold-300 dark:hover:bg-paper-500 dark:hover:border-gold-500
                transition-all duration-300
                hover:scale-[1.02] active:scale-[0.98]
                disabled:opacity-50 disabled:cursor-not-allowed
                disabled:hover:scale-100
              "
            >
              {copied ? (
                <>
                  <Check className="w-5 h-5" />
                  已复制
                </>
              ) : (
                <>
                  <Share2 className="w-5 h-5" />
                  复制分享
                </>
              )}
            </button>
          </div>

          <div className="px-4 pb-4">
            <p className="text-center text-ink-400 dark:text-ink-400 text-xs">
              长按图片可保存或分享给好友
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
