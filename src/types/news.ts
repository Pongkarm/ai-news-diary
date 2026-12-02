export type NewsCategory = 'Model' | 'Tools' | 'Research' | 'Business' | 'Policy';

export type PastelTheme = 'peach' | 'mint' | 'lavender' | 'sky' | 'butter';

export type AppTheme = 'cream' | 'sakura' | 'matcha' | 'night';

export type ReadingMode = 'quick' | 'deep';

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  deepDive?: string;
  keyTakeaway: string;
  category: NewsCategory;
  emoji: string;
  sourceName: string;
  sourceUrl: string;
  publishedAt: string;
  colorTheme: PastelTheme;
  isMustRead?: boolean;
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

export interface WeeklyTrend {
  title: string;
  description: string;
  emoji: string;
  colorTheme: PastelTheme;
}

export interface WeeklyTopStory {
  title: string;
  whyItMatters: string;
  sourceName: string;
  sourceUrl: string;
  date: string;
  emoji: string;
}

export interface WeeklyRecap {
  weekId: string;
  dateRangeLabel: string;
  generatedAt: string;
  overview: string;
  trends: WeeklyTrend[];
  topStories: WeeklyTopStory[];
  watchNextWeek: string;
}

export interface WeeklyIndexEntry {
  weekId: string;
  dateRangeLabel: string;
  trendCount: number;
}

export interface WeeklyIndex {
  updatedAt: string;
  weeks: WeeklyIndexEntry[];
}
