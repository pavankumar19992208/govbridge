import { clsx, type ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]): string {
  return inputs
    .flat()
    .filter(Boolean)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatDate(dateStr: string | undefined): string {
  if (!dateStr) return 'No deadline';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric',
    }).format(new Date(dateStr));
  } catch {
    return dateStr;
  }
}

export function truncate(str: string, maxLen = 80): string {
  if (str.length <= maxLen) return str;
  return str.slice(0, maxLen - 3) + '...';
}

export const languageMap: Record<string, string> = {
  en: 'English',
  hi: 'हिंदी',
};

export function getDaysRemaining(deadlineStr: string | undefined): number | null {
  if (!deadlineStr) return null;
  const deadline = new Date(deadlineStr);
  const today = new Date();
  const diffMs = deadline.getTime() - today.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}
