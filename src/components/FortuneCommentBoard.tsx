import { useState, useEffect, useRef } from 'react';
import { MessageCircle, Send, Smile, User, Clock } from 'lucide-react';
import type { Fortune, FortuneComment } from '../../shared/types';
import useSoundStore from '../stores/useSoundStore';

interface FortuneCommentBoardProps {
  fortune: Fortune;
}

const EMOJI_OPTIONS = ['🙏', '✨', '🌟', '🍀', '🎋', '❤️', '🌸', '😊', '🙌', '💫', '🎉', '💕', '💪', '🌈', '🎊', '📜'];

export default function FortuneCommentBoard({ fortune }: FortuneCommentBoardProps) {
  const { playClick } = useSoundStore();
  const [comments, setComments] = useState<FortuneComment[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [nickname, setNickname] = useState('');
  const [content, setContent] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState('🙏');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [error, setError] = useState('');
  const emojiPickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchComments();
  }, [fortune.id]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target as Node)) {
        setShowEmojiPicker(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchComments = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/fortune/${fortune.id}/comments`);
      const result = await response.json();
      if (result.success) {
        setComments(result.data.list);
        setTotalCount(result.data.totalCount);
      }
    } catch (err) {
      console.error('Failed to fetch comments:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    setError('');
    if (!content.trim()) {
      setError('请输入留言内容');
      return;
    }
    if (content.length > 200) {
      setError('留言内容不能超过200字');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`/api/fortune/${fortune.id}/comment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nickname: nickname.trim() || undefined,
          content: content.trim(),
          emoji: selectedEmoji,
        }),
      });
      const result = await response.json();
      if (result.success) {
        setComments(prev => [result.data, ...prev]);
        setTotalCount(prev => prev + 1);
        setContent('');
        setNickname('');
        setSelectedEmoji('🙏');
      } else {
        setError(result.error || '发布失败，请重试');
      }
    } catch (err) {
      setError('网络错误，请重试');
      console.error('Failed to submit comment:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return '刚刚';
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    if (days < 7) return `${days}天前`;
    return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="mt-6 w-full max-w-md mx-auto animate-fade-in">
      <div className="paper-texture rounded-xl border border-gold-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 bg-gradient-to-r from-gold-50 to-amber-50 dark:from-gold-900/30 dark:to-amber-900/30 border-b border-gold-200 dark:border-gold-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-vermilion-500" />
              <h3 className="font-display text-lg text-ink-800 dark:text-ink-950">签文留言板</h3>
            </div>
            <span className="text-ink-500 dark:text-ink-300 text-sm font-serif">
              共 <span className="text-vermilion-600 font-bold">{totalCount}</span> 条感言
            </span>
          </div>
        </div>

        <div className="p-5">
          <div className="mb-5">
            <div className="flex gap-3 mb-3">
              <div className="relative flex-1">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-300" />
                <input
                  type="text"
                  value={nickname}
                  onChange={e => setNickname(e.target.value)}
                  placeholder="昵称（选填，默认匿名）"
                  maxLength={12}
                  className="
                    w-full pl-9 pr-3 py-2
                    bg-white/80 dark:bg-paper-600/80
                    border border-gold-200 dark:border-gold-700 rounded-lg
                    text-ink-700 dark:text-ink-950 text-sm font-serif
                    placeholder:text-ink-300 dark:placeholder:text-ink-400
                    focus:outline-none focus:border-gold-400 dark:focus:border-gold-500 focus:ring-2 focus:ring-gold-100 dark:focus:ring-gold-900
                    transition-all duration-200
                  "
                />
              </div>
              <div className="relative" ref={emojiPickerRef}>
                <button
                  type="button"
                  onClick={() => { playClick(); setShowEmojiPicker(!showEmojiPicker); }}
                  className="
                    h-full px-3 py-2
                    bg-white/80 dark:bg-paper-600/80
                    border border-gold-200 rounded-lg
                    hover:bg-gold-50 dark:hover:bg-gold-900/30 hover:border-gold-300
                    transition-all duration-200
                    flex items-center gap-1.5
                  "
                >
                  <Smile className="w-4 h-4 text-ink-400" />
                  <span className="text-lg">{selectedEmoji}</span>
                </button>
                {showEmojiPicker && (
                  <div className="
                    absolute bottom-full right-0 mb-2
                    bg-white dark:bg-paper-700 border border-gold-200 rounded-xl
                    shadow-lg p-2 z-10
                    animate-slide-up
                  " style={{ width: '180px' }}>
                    <div className="grid grid-cols-4 gap-1">
                      {EMOJI_OPTIONS.map(emoji => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => {
                            playClick();
                            setSelectedEmoji(emoji);
                            setShowEmojiPicker(false);
                          }}
                          className={`
                            w-10 h-10 flex items-center justify-center
                            text-xl rounded-lg
                            transition-all duration-200
                            hover:bg-gold-50 dark:hover:bg-gold-900/30
                            ${selectedEmoji === emoji ? 'bg-gold-100 ring-2 ring-gold-400' : ''}
                          `}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <textarea
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="写下你抽到这支签的感悟吧..."
              maxLength={200}
              rows={3}
              className="
                w-full px-3 py-2.5
                bg-white/80 dark:bg-paper-600/80
                border border-gold-200 dark:border-gold-700 rounded-lg
                text-ink-700 dark:text-ink-950 text-sm font-serif
                placeholder:text-ink-300 dark:placeholder:text-ink-400
                focus:outline-none focus:border-gold-400 dark:focus:border-gold-500 focus:ring-2 focus:ring-gold-100 dark:focus:ring-gold-900
                transition-all duration-200
                resize-none
              "
            />

            <div className="flex items-center justify-between mt-2">
              <span className={`text-xs font-serif ${content.length > 180 ? 'text-vermilion-500' : 'text-ink-400'}`}>
                {content.length}/200
              </span>
              {error && (
                <span className="text-xs text-vermilion-500 font-serif animate-shake">
                  {error}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => { playClick(); handleSubmit(); }}
              disabled={submitting || !content.trim()}
              className="
                mt-3 w-full flex items-center justify-center gap-2
                py-2.5 px-4 rounded-lg
                bg-gradient-to-r from-vermilion-500 to-vermilion-600
                text-white font-serif text-sm
                shadow-sm hover:shadow-md
                transition-all duration-200
                active:scale-[0.98]
                disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100
              "
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  发布中...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  发表感言
                </>
              )}
            </button>
          </div>

          <div className="border-t border-gold-200 dark:border-gold-800 border-dashed pt-4">
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin w-6 h-6 border-2 border-gold-300 border-t-vermilion-500 rounded-full mx-auto mb-3" />
                <p className="text-ink-400 text-sm font-serif">加载留言中...</p>
              </div>
            ) : comments.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-4xl mb-3 opacity-50">📝</div>
                <p className="text-ink-400 text-sm font-serif">还没有人留言</p>
                <p className="text-ink-300 text-xs mt-1">成为第一个分享感悟的人吧</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1 -mr-1 scrollbar-thin">
                {comments.map((comment, index) => (
                  <div
                    key={comment.id}
                    className="
                      p-3 rounded-lg
                      bg-gradient-to-br from-white/60 to-gold-50/40 dark:from-paper-600/60 dark:to-gold-900/20
                      border border-gold-100 dark:border-gold-800/50
                      animate-fade-in
                    "
                    style={{ animationDelay: `${index * 0.03}s` }}
                  >
                    <div className="flex items-start gap-3">
                      <div className="
                        w-9 h-9 rounded-full flex items-center justify-center
                        bg-gradient-to-br from-gold-100 to-amber-100 dark:from-gold-900/50 dark:to-amber-900/50
                        border border-gold-200 dark:border-gold-700
                        flex-shrink-0
                        text-lg
                      ">
                        {comment.emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-display text-sm text-ink-700 truncate">
                            {comment.nickname}
                          </span>
                          <span className="flex items-center gap-1 text-ink-400 dark:text-ink-400 text-xs flex-shrink-0 ml-2">
                            <Clock className="w-3 h-3" />
                            {formatTime(comment.createdAt)}
                          </span>
                        </div>
                        <p className="text-ink-600 dark:text-ink-300 text-sm font-serif leading-relaxed break-words">
                          {comment.content}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
