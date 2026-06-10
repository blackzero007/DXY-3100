import { useState } from 'react';
import { Bell, BellOff, Clock, X, ChevronDown } from 'lucide-react';
import { useReminder } from '../hooks/useReminder';

const TIME_SLOTS = [
  '06:00', '07:00', '08:00', '09:00',
  '10:00', '11:00', '12:00', '13:00',
  '14:00', '15:00', '16:00', '17:00',
  '18:00', '19:00', '20:00', '21:00',
  '22:00',
];

export default function DailyReminder() {
  const { enabled, time, permission, enableReminder, disableReminder, setTime } = useReminder();
  const [showPanel, setShowPanel] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const handleToggle = () => {
    if (enabled) {
      disableReminder();
    } else {
      enableReminder();
    }
  };

  const formatTimeLabel = (t: string) => {
    const [h] = t.split(':').map(Number);
    if (h < 6) return `凌晨 ${t}`;
    if (h < 12) return `上午 ${t}`;
    if (h === 12) return `中午 ${t}`;
    if (h < 18) return `下午 ${t}`;
    return `晚上 ${t}`;
  };

  return (
    <>
      <button
        onClick={() => setShowPanel(true)}
        className={`
          p-2 rounded-full backdrop-blur-sm
          transition-all duration-300
          shadow-sm hover:shadow
          active:scale-95
          ${enabled
            ? 'bg-gradient-to-br from-gold-400/90 to-gold-500/90 text-white border border-gold-300/50'
            : 'bg-white/60 text-ink-500 hover:text-vermilion-500 hover:bg-white/80 dark:bg-paper-600/60 dark:text-ink-300 dark:hover:text-gold-400 dark:hover:bg-paper-500/80'
          }
        `}
        title="每日抽签提醒"
      >
        {enabled ? (
          <Bell className="w-5 h-5" />
        ) : (
          <BellOff className="w-5 h-5" />
        )}
        {enabled && (
          <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
        )}
      </button>

      {showPanel && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm animate-fade-in" onClick={() => setShowPanel(false)}>
          <div
            className="relative w-full max-w-md animate-slide-up mb-4 mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowPanel(false)}
              className="absolute -top-2 -right-2 z-10 w-8 h-8 flex items-center justify-center bg-white dark:bg-paper-700 rounded-full shadow-md text-ink-500 dark:text-ink-300 hover:text-vermilion-500 transition-all duration-300 hover:scale-110 active:scale-95"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="paper-texture gold-border rounded-xl p-6">
              <div className="text-center mb-6">
                <h2 className="font-display text-2xl text-vermilion-600">每日抽签提醒</h2>
                <p className="text-ink-400 dark:text-ink-400 text-sm mt-1">到点提醒你抽今日签</p>
              </div>

              {permission === 'denied' && (
                <div className="mb-4 p-3 bg-vermilion-50 dark:bg-vermilion-900/30 border border-vermilion-200 dark:border-vermilion-800 rounded-lg text-sm text-vermilion-700 dark:text-vermilion-300">
                  浏览器通知权限已被拒绝，请在浏览器设置中允许通知后重试。
                </div>
              )}

              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 flex items-center justify-center rounded-full ${enabled ? 'bg-gold-100 text-gold-600' : 'bg-ink-100 text-ink-400 dark:bg-ink-700 dark:text-ink-300'}`}>
                    <Bell className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-serif text-ink-700 dark:text-ink-950">开启提醒</p>
                    <p className="text-ink-400 dark:text-ink-400 text-xs">每日定时推送通知</p>
                  </div>
                </div>
                <button
                  onClick={handleToggle}
                  className={`
                    relative w-14 h-8 rounded-full transition-all duration-300
                    ${enabled
                      ? 'bg-gradient-to-r from-gold-400 to-gold-500 shadow-md'
                      : 'bg-ink-200 dark:bg-ink-600'
                    }
                  `}
                >
                  <span
                    className={`
                      absolute top-1 w-6 h-6 bg-white rounded-full shadow-sm
                      transition-all duration-300
                      ${enabled ? 'left-7' : 'left-1'}
                    `}
                  />
                </button>
              </div>

              {enabled && (
                <div className="animate-fade-in">
                  <div className="flex items-center gap-2 mb-3">
                    <Clock className="w-4 h-4 text-gold-500" />
                    <p className="font-serif text-ink-700 dark:text-ink-950 text-sm">提醒时间</p>
                  </div>

                  <button
                    onClick={() => setShowTimePicker(!showTimePicker)}
                    className="
                      w-full flex items-center justify-between
                      px-4 py-3 bg-white dark:bg-paper-600 rounded-lg
                      border-2 border-gold-200 dark:border-gold-700
                      hover:border-gold-400 transition-all duration-300
                      text-left
                    "
                  >
                    <span className="font-serif text-ink-700 dark:text-ink-950">
                      {formatTimeLabel(time)}
                    </span>
                    <ChevronDown className={`w-4 h-4 text-ink-400 dark:text-ink-400 transition-transform duration-300 ${showTimePicker ? 'rotate-180' : ''}`} />
                  </button>

                  {showTimePicker && (
                    <div className="mt-2 bg-white dark:bg-paper-600 rounded-lg border-2 border-gold-200 dark:border-gold-700 overflow-hidden animate-fade-in max-h-48 overflow-y-auto scrollbar-hide">
                      {TIME_SLOTS.map((slot) => (
                        <button
                          key={slot}
                          onClick={() => { setTime(slot); setShowTimePicker(false); }}
                          className={`
                            w-full px-4 py-2.5 text-left font-serif text-sm
                            transition-all duration-200
                            ${slot === time
                              ? 'bg-gold-50 text-gold-600 dark:bg-gold-900/30 dark:text-gold-300 font-bold'
                              : 'text-ink-600 hover:bg-gold-50/50 dark:text-ink-300 dark:hover:bg-gold-900/20'
                            }
                          `}
                        >
                          {formatTimeLabel(slot)}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="mt-4 p-3 bg-gold-50/50 dark:bg-gold-900/20 rounded-lg border border-gold-100 dark:border-gold-800">
                    <p className="text-xs text-ink-400 dark:text-ink-400 leading-relaxed">
                      💡 开启后，每天 {formatTimeLabel(time)} 将通过浏览器通知提醒你抽签。需保持浏览器运行且允许通知权限。
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
