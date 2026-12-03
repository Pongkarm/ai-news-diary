import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, Menu, Sparkles } from 'lucide-react';
import { CategoryFilter } from './components/CategoryFilter';
import { DateSidebar, type ViewMode } from './components/DateSidebar';
import { NewsCard } from './components/NewsCard';
import {
  THEME_STORAGE_KEY,
  ThemeSwitcher,
  applyAppTheme,
} from './components/ThemeSwitcher';
import { WeeklyView } from './components/WeeklyView';
import type {
  AppTheme,
  DailyDigest,
  DiaryIndex,
  NewsCategory,
  ReadingMode,
  WeeklyIndex,
  WeeklyRecap,
} from './types/news';
import { formatThaiDateLong, getRelativeDayLabel } from './utils/dateFormat';

function readDateFromHash(): string | null {
  const hash = window.location.hash;
  const match = hash.match(/date=(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : null;
}

function getInitialTheme(): AppTheme {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (
      saved === 'cream' ||
      saved === 'sakura' ||
      saved === 'matcha' ||
      saved === 'night'
    ) {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'cream';
}

export function App() {
  const [theme, setTheme] = useState<AppTheme>(getInitialTheme);
  const [viewMode, setViewMode] = useState<ViewMode>('daily');
  const [readingMode, setReadingMode] = useState<ReadingMode>('quick');

  const [indexData, setIndexData] = useState<DiaryIndex | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [digest, setDigest] = useState<DailyDigest | null>(null);

  const [weeklyIndex, setWeeklyIndex] = useState<WeeklyIndex | null>(null);
  const [selectedWeek, setSelectedWeek] = useState<string>('');
  const [weeklyRecap, setWeeklyRecap] = useState<WeeklyRecap | null>(null);

  const [isLoadingIndex, setIsLoadingIndex] = useState(true);
  const [isLoadingDigest, setIsLoadingDigest] = useState(false);
  const [isLoadingWeekly, setIsLoadingWeekly] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<NewsCategory | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const dailyCacheRef = useRef<Map<string, DailyDigest>>(new Map());
  const weeklyCacheRef = useRef<Map<string, WeeklyRecap>>(new Map());

  // Apply and persist theme
  useEffect(() => {
    applyAppTheme(theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  // Load daily & weekly index on mount
  useEffect(() => {
    let cancelled = false;

    async function loadIndexes() {
      setIsLoadingIndex(true);
      setErrorMsg(null);
      try {
        const [dailyRes, weeklyRes] = await Promise.all([
          fetch('./data/index.json', { cache: 'no-store' }),
          fetch('./data/weekly/index.json', { cache: 'no-store' }).catch(() => null),
        ]);

        if (!dailyRes.ok) {
          throw new Error(`ไม่สามารถโหลดดัชนีข่าวได้ (${dailyRes.status})`);
        }
        const dailyData = (await dailyRes.json()) as DiaryIndex;
        if (cancelled) return;

        setIndexData(dailyData);
        const hashDate = readDateFromHash();
        const available = dailyData.dates.map((d) => d.date);
        const initialDate =
          hashDate && available.includes(hashDate)
            ? hashDate
            : available[0] ?? '';
        setSelectedDate(initialDate);

        if (weeklyRes && weeklyRes.ok) {
          const wData = (await weeklyRes.json()) as WeeklyIndex;
          if (!cancelled) {
            setWeeklyIndex(wData);
            setSelectedWeek(wData.weeks[0]?.weekId ?? '');
          }
        }
      } catch (err) {
        if (!cancelled) {
          setErrorMsg(
            err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการโหลดข้อมูล'
          );
        }
      } finally {
        if (!cancelled) setIsLoadingIndex(false);
      }
    }

    loadIndexes();
    return () => {
      cancelled = true;
    };
  }, []);

  // Sync when user navigates via #date=YYYY-MM-DD link
  useEffect(() => {
    const onHashChange = () => {
      const hashDate = readDateFromHash();
      if (hashDate && indexData?.dates.some((d) => d.date === hashDate)) {
        setViewMode('daily');
        setSelectedDate(hashDate);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [indexData]);

  // Load selected date's digest
  useEffect(() => {
    if (!selectedDate) return;
    let cancelled = false;

    if (viewMode === 'daily') {
      const latestDate = indexData?.dates[0]?.date;
      if (latestDate && selectedDate === latestDate) {
        if (window.location.hash) {
          window.history.replaceState(
            null,
            '',
            window.location.pathname + window.location.search
          );
        }
      } else {
        window.location.hash = `date=${selectedDate}`;
      }
    }
    setSelectedCategory('ALL');
    setSearchQuery('');

    const cached = dailyCacheRef.current.get(selectedDate);
    if (cached) {
      setDigest(cached);
      setErrorMsg(null);
      return;
    }

    async function loadDigest() {
      setIsLoadingDigest(true);
      setErrorMsg(null);
      try {
        const res = await fetch(`./data/${selectedDate}.json`, { cache: 'no-store' });
        if (!res.ok) {
          throw new Error(`ไม่พบข้อมูลข่าวของวันที่ ${selectedDate}`);
        }
        const data = (await res.json()) as DailyDigest;
        if (cancelled) return;
        dailyCacheRef.current.set(selectedDate, data);
        setDigest(data);
      } catch (err) {
        if (!cancelled) {
          setErrorMsg(
            err instanceof Error ? err.message : 'ไม่สามารถโหลดข่าวประจำวันได้'
          );
        }
      } finally {
        if (!cancelled) setIsLoadingDigest(false);
      }
    }

    loadDigest();
    return () => {
      cancelled = true;
    };
  }, [selectedDate, viewMode, indexData]);

  // Load selected weekly recap
  useEffect(() => {
    if (viewMode !== 'weekly' || !selectedWeek) return;
    let cancelled = false;

    const cached = weeklyCacheRef.current.get(selectedWeek);
    if (cached) {
      setWeeklyRecap(cached);
      setErrorMsg(null);
      return;
    }

    async function loadWeekly() {
      setIsLoadingWeekly(true);
      setErrorMsg(null);
      try {
        const res = await fetch(`./data/weekly/${selectedWeek}.json`, {
          cache: 'no-store',
        });
        if (!res.ok) {
          throw new Error(`ไม่พบสรุปรายสัปดาห์ ${selectedWeek}`);
        }
        const data = (await res.json()) as WeeklyRecap;
        if (cancelled) return;
        weeklyCacheRef.current.set(selectedWeek, data);
        setWeeklyRecap(data);
      } catch (err) {
        if (!cancelled) {
          setErrorMsg(
            err instanceof Error ? err.message : 'ไม่สามารถโหลดสรุปรายสัปดาห์ได้'
          );
        }
      } finally {
        if (!cancelled) setIsLoadingWeekly(false);
      }
    }

    loadWeekly();
    return () => {
      cancelled = true;
    };
  }, [viewMode, selectedWeek]);

  // Category counts for current digest
  const categoryCounts = useMemo(() => {
    const counts: Record<NewsCategory | 'ALL', number> = {
      ALL: digest?.items.length ?? 0,
      Model: 0,
      Tools: 0,
      Research: 0,
      Business: 0,
      Policy: 0,
    };
    if (!digest) return counts;
    for (const item of digest.items) {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    }
    return counts;
  }, [digest]);

  // Filtered and priority-sorted news items (Must-Read cards first)
  const filteredItems = useMemo(() => {
    if (!digest) return [];
    const q = searchQuery.trim().toLowerCase();
    const filtered = digest.items.filter((item) => {
      const matchCategory =
        selectedCategory === 'ALL' || item.category === selectedCategory;
      if (!matchCategory) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.keyTakeaway.toLowerCase().includes(q) ||
        (item.deepDive && item.deepDive.toLowerCase().includes(q))
      );
    });

    return [...filtered].sort(
      (a, b) => Number(Boolean(b.isMustRead)) - Number(Boolean(a.isMustRead))
    );
  }, [digest, selectedCategory, searchQuery]);

  const relativeLabel = selectedDate ? getRelativeDayLabel(selectedDate) : null;

  return (
    <div className="flex min-h-screen">
      {/* Left Diary Sidebar */}
      <DateSidebar
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
        dates={indexData?.dates ?? []}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
        weeks={weeklyIndex?.weeks ?? []}
        selectedWeek={selectedWeek}
        onSelectWeek={setSelectedWeek}
        theme={theme}
        onChangeTheme={setTheme}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[var(--border-soft)] bg-[var(--bg-sidebar)] px-3.5 py-2.5 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => setIsSidebarOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] shadow-2xs"
          >
            <Menu className="h-4 w-4" />
            <span>{viewMode === 'daily' ? 'เลือกวัน' : 'รายสัปดาห์'}</span>
          </button>

          <div className="font-display flex items-center gap-1.5 text-sm font-bold text-[var(--text-primary)]">
            <span>☕</span>
            <span>AI News Diary</span>
          </div>

          <ThemeSwitcher theme={theme} onChange={setTheme} compact />
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          {/* Error State */}
          {errorMsg && (
            <div className="mb-6 rounded-3xl border-2 border-rose-300 bg-rose-50/90 p-5 text-sm text-rose-900">
              <p className="font-semibold">อุ๊ย! โหลดข้อมูลไม่สำเร็จ</p>
              <p className="mt-1 text-xs">{errorMsg}</p>
            </div>
          )}

          {viewMode === 'weekly' ? (
            isLoadingWeekly || !weeklyRecap ? (
              <div className="space-y-4">
                <div className="h-36 animate-pulse rounded-3xl border-2 border-[var(--border-soft)] bg-[var(--bg-surface)]" />
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="h-32 animate-pulse rounded-3xl border-2 border-[var(--border-soft)] bg-[var(--bg-surface)]" />
                  <div className="h-32 animate-pulse rounded-3xl border-2 border-[var(--border-soft)] bg-[var(--bg-surface)]" />
                </div>
              </div>
            ) : (
              <WeeklyView recap={weeklyRecap} />
            )
          ) : (
            <>
              {/* Daily Greeting Banner */}
              {selectedDate && (
                <section
                  className="mb-6 rounded-3xl border-2 border-[var(--border-soft)] p-5 shadow-[0_8px_24px_-12px_rgba(92,70,54,0.14)] sm:p-6"
                  style={{
                    background:
                      'linear-gradient(135deg, var(--bg-banner-from), var(--bg-banner-via), var(--bg-banner-to))',
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--bg-surface)] text-lg shadow-2xs">
                        <Calendar className="h-5 w-5 text-[var(--text-accent)]" />
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-display text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
                            {formatThaiDateLong(selectedDate)}
                          </h2>
                          {relativeLabel && (
                            <span className="rounded-full bg-[var(--bg-accent)] px-2.5 py-0.5 text-xs font-semibold text-[var(--text-accent)]">
                              {relativeLabel}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-sm text-[var(--text-secondary)]">
                          {digest?.moodNote ??
                            'สรุปข่าว AI คัดพิเศษประจำเช้านี้ อ่านเพลินๆ ในการ์ดใบเล็ก ☕'}
                        </p>
                      </div>
                    </div>

                    {digest && (
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                        <Sparkles className="h-3.5 w-3.5 text-[var(--text-accent)]" />
                        <span>วันนี้มี {digest.items.length} ข่าว</span>
                      </div>
                    )}
                  </div>
                </section>
              )}

              {/* Filter Bar */}
              {digest && !isLoadingDigest && (
                <CategoryFilter
                  selectedCategory={selectedCategory}
                  onSelectCategory={setSelectedCategory}
                  counts={categoryCounts}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  readingMode={readingMode}
                  onChangeReadingMode={setReadingMode}
                />
              )}

              {/* Loading Skeleton */}
              {(isLoadingIndex || isLoadingDigest) && (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-64 animate-pulse rounded-3xl border-2 border-[var(--border-soft)] bg-[var(--bg-surface)] p-5"
                    />
                  ))}
                </div>
              )}

              {/* News Cards Grid */}
              {!isLoadingIndex && !isLoadingDigest && digest && (
                <>
                  {filteredItems.length === 0 ? (
                    <div className="rounded-3xl border-2 border-dashed border-[var(--border-soft)] bg-[var(--bg-surface)] px-6 py-14 text-center">
                      <p className="text-2xl">🫧</p>
                      <p className="font-display mt-2 text-base font-semibold text-[var(--text-primary)]">
                        ไม่พบข่าวที่ตรงกับคำค้นหาหรือหมวดหมู่นี้
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCategory('ALL');
                          setSearchQuery('');
                        }}
                        className="mt-3 rounded-full bg-[var(--bg-accent)] px-4 py-1.5 text-xs font-semibold text-[var(--text-accent)] hover:opacity-90"
                      >
                        แสดงข่าวทั้งหมดของวันนี้
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                      {filteredItems.map((item) => (
                        <NewsCard
                          key={item.id}
                          item={item}
                          globalReadingMode={readingMode}
                        />
                      ))}
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
