export type NewsCategory = 'Model' | 'Tools' | 'Research' | 'Business' | 'Policy';

export type PastelTheme = 'peach' | 'mint' | 'lavender' | 'sky' | 'butter';

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  keyTakeaway: string;
  category: NewsCategory;
  emoji: string;
  sourceName: string;
  sourceUrl: string;
  publishedAt: string;
  colorTheme: PastelTheme;
}

export interface DailyDigest {
  date: string;
  generatedAt: string;
  moodNote: string;
  items: NewsItem[];
}

export interface DiaryIndexEntry {
  date: string;
  count: number;
  moodNote?: string;
}

export interface DiaryIndex {
  updatedAt: string;
  dates: DiaryIndexEntry[];
}
