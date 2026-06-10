import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Fortune } from '../../shared/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatLocalDate(year: number, month: number, day: number): string {
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

export function formatFortuneText(fortune: Fortune): string {
  const lines = [
    `【${fortune.level}】${fortune.fortune}`,
    '',
    `宜：${fortune.good}`,
    `忌：${fortune.bad}`,
    '',
    `「${fortune.poem}」`,
    `—— ${fortune.poemAuthor}`,
    '',
    `幸运数字：${fortune.luckyNumber}`,
    `幸运颜色：${fortune.luckyColor}`,
    '',
    `古人箴言：「${fortune.wisdom}」`,
  ];
  return lines.join('\n');
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand('copy');
      return true;
    } finally {
      document.body.removeChild(textArea);
    }
  } catch (err) {
    console.warn('Failed to copy to clipboard:', err);
    return false;
  }
}
