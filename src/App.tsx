import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, Menu, Sparkles } from 'lucide-react';
import { CategoryFilter } from './components/CategoryFilter';
import { DateSidebar } from './components/DateSidebar';
import { NewsCard } from './components/NewsCard';
import type { DailyDigest, DiaryIndex, NewsCategory } from './types/news';
import { formatThaiDateLong, getRelativeDayLabel } from './utils/dateFormat';

function readDateFromHash(): string | null {
  const hash = window.location.hash;
  const match = hash.match(/date=(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : null;
}

export function App() {
  const [indexData, setIndexData] = useState<DiaryIndex | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [digest, setDigest] = useState<DailyDigest | null>(null);
  const [isLoadingIndex, setIsLoadingIndex] = useState(true);
  const [isLoadingDigest, setIsLoadingDigest] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const cacheRef = useRef<Map<string, DailyDigest>>(new Map());

  // Load index.json on mount
  useEffect(() => {
    let cancelled = false;

    async function loadIndex() {
      setIsLoadingIndex(true);
      setErrorMsg(null);
      try {
        const res = await fetch('./data/index.json');
        if (!res.ok) {
          throw new Error(`ไม่สามารถโหลดดัชนีข่าวได้ (${res.status})`);
        }
        const data = (await res.json()) as DiaryIndex;
        if (cancelled) return;

        setIndexData(data);
        const hashDate = readDateFromHash();
        const available = data.dates.map((d) => d.date);
        const initialDate =
          hashDate && available.includes(hashDate)
            ? hashDate
            : available[0] ?? '';
        setSelectedDate(initialDate);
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

    loadIndex();
    return () => {
      cancelled = true;
    };
  }, []);

  // Load selected date's digest
  useEffect(() => {
    if (!selectedDate) return;
    let cancelled = false;

    window.location.hash = `date=${selectedDate}`;
    setSelectedCategory('ALL');
    setSearchQuery('');

    const cached = cacheRef.current.get(selectedDate);
    if (cached) {
      setDigest(cached);
      setErrorMsg(null);
      return;
    }

    async function loadDigest() {
      setIsLoadingDigest(true);
      setErrorMsg(null);
      try {
        const res = await fetch(`./data/${selectedDate}.json`);
        if (!res.ok) {
          throw new Error(`ไม่พบข้อมูลข่าวของวันที่ ${selectedDate}`);
        }
        const data = (await res.json()) as DailyDigest;
        if (cancelled) return;
        cacheRef.current.set(selectedDate, data);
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
  }, [selectedDate]);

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

  // Filtered news items
  const filteredItems = useMemo(() => {
    if (!digest) return [];
    const q = searchQuery.trim().toLowerCase();
    return digest.items.filter((item) => {
      const matchCategory =
        selectedCategory === 'ALL' || item.category === selectedCategory;
      if (!matchCategory) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.keyTakeaway.toLowerCase().includes(q)
      );
    });
  }, [digest, selectedCategory, searchQuery]);

  const relativeLabel = selectedDate ? getRelativeDayLabel(selectedDate) : null;

  return (
    <div className="flex min-h-screen">
      {/* Left Diary Sidebar */}
      <DateSidebar
        dates={indexData?.dates ?? []}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#efe5d7] bg-[#fffbf5]/90 px-4 py-3 backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => setIsSidebarOpen(true)}
            className="inline-flex items-center gap-2 rounded-2xl border border-[#eadfce] bg-white px-3 py-1.5 text-xs font-semibold text-[#4e433c] shadow-2xs"
          >
            <Menu className="h-4 w-4" />
            <span>เลือกวัน</span>
          </button>

          <div className="font-display flex items-center gap-1.5 text-base font-bold text-[#3d332e]">
            <span>☕</span>
            <span>AI News Diary</span>
          </div>

          <span className="rounded-full bg-[#ffe7da] px-2.5 py-1 text-[11px] font-semibold text-[#87432a]">
            05:30 น.
          </span>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
          {/* Daily Greeting Banner */}
          {selectedDate && (
            <section className="mb-6 rounded-3xl border-2 border-[#f2dfd0] bg-gradient-to-br from-[#fff5ee] via-[#fffaf3] to-[#f4f7ff] p-5 shadow-[0_8px_24px_-12px_rgba(92,70,54,0.14)] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-lg shadow-2xs">
                    <Calendar className="h-5 w-5 text-[#c97453]" />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-xl font-bold text-[#3d332e] sm:text-2xl">
                        {formatThaiDateLong(selectedDate)}
                      </h2>
                      {relativeLabel && (
                        <span className="rounded-full bg-[#dff3e6] px-2.5 py-0.5 text-xs font-semibold text-[#296343]">
                          {relativeLabel}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-[#6b5e56]">
                      {digest?.moodNote ??
                        'สรุปข่าว AI คัดพิเศษประจำเช้านี้ อ่านเพลินๆ ในการ์ดใบเล็ก ☕'}
                    </p>
                  </div>
                </div>

                {digest && (
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-[#ead9c8] bg-white/85 px-3.5 py-1.5 text-xs font-semibold text-[#6a5b52]">
                    <Sparkles className="h-3.5 w-3.5 text-[#d4845f]" />
                    <span>วันนี้มี {digest.items.length} ข่าว</span>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Error State */}
          {errorMsg && (
            <div className="mb-6 rounded-3xl border-2 border-[#f3c6c6] bg-[#fff2f2] p-5 text-sm text-[#8a3b3b]">
              <p className="font-semibold">อุ๊ย! โหลดข้อมูลไม่สำเร็จ</p>
              <p className="mt-1 text-xs">{errorMsg}</p>
            </div>
          )}

          {/* Filter Bar */}
          {digest && !isLoadingDigest && (
            <CategoryFilter
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              counts={categoryCounts}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />
          )}

          {/* Loading Skeleton */}
          {(isLoadingIndex || isLoadingDigest) && (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-64 animate-pulse rounded-3xl border-2 border-[#efe4d6] bg-white/60 p-5"
                >
                  <div className="mb-4 flex justify-between">
                    <div className="h-10 w-10 rounded-2xl bg-[#f3e9dc]" />
                    <div className="h-6 w-24 rounded-full bg-[#f3e9dc]" />
                  </div>
                  <div className="mb-2 h-5 w-4/5 rounded-lg bg-[#f3e9dc]" />
                  <div className="mb-4 h-5 w-3/5 rounded-lg bg-[#f3e9dc]" />
                  <div className="h-16 w-full rounded-xl bg-[#f6efe5]" />
                </div>
              ))}
            </div>
          )}

          {/* News Cards Grid */}
          {!isLoadingIndex && !isLoadingDigest && digest && (
            <>
              {filteredItems.length === 0 ? (
                <div className="rounded-3xl border-2 border-dashed border-[#e6d8c7] bg-white/60 px-6 py-14 text-center">
                  <p className="text-2xl">🫧</p>
                  <p className="font-display mt-2 text-base font-semibold text-[#5a4e47]">
                    ไม่พบข่าวที่ตรงกับคำค้นหาหรือหมวดหมู่นี้
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('ALL');
                      setSearchQuery('');
                    }}
                    className="mt-3 rounded-full bg-[#ffe7da] px-4 py-1.5 text-xs font-semibold text-[#7b3a22] hover:bg-[#ffd9c6]"
                  >
                    แสดงข่าวทั้งหมดของวันนี้
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {filteredItems.map((item) => (
                    <NewsCard key={item.id} item={item} />
                  ))}
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
