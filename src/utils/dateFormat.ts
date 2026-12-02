import type { NewsCategory } from '../types/news';

const THAI_WEEKDAYS = [
  'วันอาทิตย์',
  'วันจันทร์',
  'วันอังคาร',
  'วันพุธ',
  'วันพฤหัสบดี',
  'วันศุกร์',
  'วันเสาร์',
];

const THAI_MONTHS_SHORT = [
  'ม.ค.',
  'ก.พ.',
  'มี.ค.',
  'เม.ย.',
  'พ.ค.',
  'มิ.ย.',
  'ก.ค.',
  'ส.ค.',
  'ก.ย.',
  'ต.ค.',
  'พ.ย.',
  'ธ.ค.',
];

const THAI_MONTHS_LONG = [
  'มกราคม',
  'กุมภาพันธ์',
  'มีนาคม',
  'เมษายน',
  'พฤษภาคม',
  'มิถุนายน',
  'กรกฎาคม',
  'สิงหาคม',
  'กันยายน',
  'ตุลาคม',
  'พฤศจิกายน',
  'ธันวาคม',
];

function parseDateParts(dateStr: string): { year: number; month: number; day: number } {
  const [y, m, d] = dateStr.split('-').map(Number);
  return { year: y, month: m, day: d };
}

function getBangkokTodayString(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Bangkok',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function getBangkokYesterdayString(): string {
  const now = new Date(Date.now() - 24 * 60 * 60 * 1000);
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Bangkok',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function formatThaiDateShort(dateStr: string): string {
  const { year, month, day } = parseDateParts(dateStr);
  const buddhistYear = year + 543;
  return `${day} ${THAI_MONTHS_SHORT[month - 1]} ${buddhistYear}`;
}

export function formatThaiDateLong(dateStr: string): string {
  const { year, month, day } = parseDateParts(dateStr);
  const buddhistYear = year + 543;
  const weekday = getThaiWeekday(dateStr);
  return `${weekday}ที่ ${day} ${THAI_MONTHS_LONG[month - 1]} ${buddhistYear}`;
}

export function getThaiWeekday(dateStr: string): string {
  const { year, month, day } = parseDateParts(dateStr);
  const utcDate = new Date(Date.UTC(year, month - 1, day));
  return THAI_WEEKDAYS[utcDate.getUTCDay()];
}

export function getRelativeDayLabel(dateStr: string): string | null {
  if (dateStr === getBangkokTodayString()) return 'วันนี้';
  if (dateStr === getBangkokYesterdayString()) return 'เมื่อวาน';
  return null;
}

export function formatPublishedTime(isoStr: string): string {
  try {
    const date = new Date(isoStr);
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat('th-TH', {
      timeZone: 'Asia/Bangkok',
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return '';
  }
}

export function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export const CATEGORY_META: Record<
  NewsCategory,
  { label: string; emoji: string }
> = {
  Model: { label: 'โมเดลใหม่', emoji: '🤖' },
  Tools: { label: 'เครื่องมือ AI', emoji: '🛠️' },
  Research: { label: 'งานวิจัย', emoji: '🔬' },
  Business: { label: 'ธุรกิจ', emoji: '💼' },
  Policy: { label: 'นโยบาย', emoji: '⚖️' },
};
