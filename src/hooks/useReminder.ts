import { useState, useEffect, useCallback, useRef } from 'react';

export interface ReminderSettings {
  enabled: boolean;
  time: string;
}

const REMINDER_KEY = 'fortune_daily_reminder';
const REMINDER_SENT_KEY = 'fortune_reminder_sent_date';

const DEFAULT_SETTINGS: ReminderSettings = {
  enabled: false,
  time: '08:00',
};

function loadSettings(): ReminderSettings {
  try {
    const stored = localStorage.getItem(REMINDER_KEY);
    if (stored) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) };
    }
  } catch { /* no stored settings */ }
  return DEFAULT_SETTINGS;
}

function saveSettings(settings: ReminderSettings) {
  localStorage.setItem(REMINDER_KEY, JSON.stringify(settings));
}

function getTodayString(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function hasSentToday(): boolean {
  return localStorage.getItem(REMINDER_SENT_KEY) === getTodayString();
}

function markSentToday() {
  localStorage.setItem(REMINDER_SENT_KEY, getTodayString());
}

function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!('Notification' in window)) {
    return Promise.resolve('denied' as NotificationPermission);
  }
  if (Notification.permission === 'granted') {
    return Promise.resolve('granted');
  }
  if (Notification.permission !== 'denied') {
    return Notification.requestPermission();
  }
  return Promise.resolve(Notification.permission);
}

function sendNotification() {
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  new Notification('每日抽签提醒 🏮', {
    body: '今日签文已备好，快来抽一签，看看今天的运势吧！',
    icon: '/favicon.svg',
    tag: 'fortune-daily-reminder',
  });
}

export function useReminder() {
  const [settings, setSettings] = useState<ReminderSettings>(loadSettings);
  const [permission, setPermission] = useState<NotificationPermission>(
    'Notification' in window ? Notification.permission : 'denied'
  );
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const updateSettings = useCallback((partial: Partial<ReminderSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      saveSettings(next);
      return next;
    });
  }, []);

  const enableReminder = useCallback(async () => {
    const perm = await requestNotificationPermission();
    setPermission(perm);
    if (perm === 'granted') {
      updateSettings({ enabled: true });
    }
  }, [updateSettings]);

  const disableReminder = useCallback(() => {
    updateSettings({ enabled: false });
  }, [updateSettings]);

  const setTime = useCallback((time: string) => {
    updateSettings({ time });
  }, [updateSettings]);

  useEffect(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (!settings.enabled) return;

    timerRef.current = setInterval(() => {
      if (hasSentToday()) return;

      const now = new Date();
      const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

      if (currentTime === settings.time) {
        sendNotification();
        markSentToday();
      }
    }, 30_000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [settings.enabled, settings.time]);

  return {
    enabled: settings.enabled,
    time: settings.time,
    permission,
    enableReminder,
    disableReminder,
    setTime,
  };
}
