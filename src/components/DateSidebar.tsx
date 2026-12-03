import { BookOpen, CalendarDays, CalendarRange, Clock, X } from 'lucide-react';
import type {
  AppTheme,
  DiaryIndexEntry,
  WeeklyIndexEntry,
} from '../types/news';
import {
  formatThaiDateShort,
  getRelativeDayLabel,
  getThaiWeekday,
} from '../utils/dateFormat';
import { ThemeSwitcher } from './ThemeSwitcher';

export type ViewMode = 'daily' | 'weekly';

interface DateSidebarProps {
  viewMode: ViewMode;
  onChangeViewMode: (mode: ViewMode) => void;
  dates: DiaryIndexEntry[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
  weeks: WeeklyIndexEntry[];
  selectedWeek: string;
  onSelectWeek: (weekId: string) => void;
  theme: AppTheme;
  onChangeTheme: (theme: AppTheme) => void;
  isOpen: boolean;
  onClose: () => void;
}

export function DateSidebar({
  viewMode,
  onChangeViewMode,
  dates,
  selectedDate,
  onSelectDate,
  weeks,
  selectedWeek,
  onSelectWeek,
  theme,
  onChangeTheme,
  isOpen,
  onClose,
}: DateSidebarProps) {
  const handlePickDate = (date: string) => {
    onChangeViewMode('daily');
    onSelectDate(date);
    onClose();
  };

  const handlePickWeek = (weekId: string) => {
    onChangeViewMode('weekly');
    onSelectWeek(weekId);
    onClose();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/30 backdrop-blur-[2px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-[var(--border-soft)] bg-[var(--bg-sidebar)] backdrop-blur-md transition-transform duration-300 ease-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="เมนูเลือกวันที่และโทนสี"
      >
        {/* Cozy Diary Header */}
        <div className="flex items-start justify-between border-b border-[var(--border-soft)] px-5 pt-6 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[var(--bg-accent)] text-lg shadow-xs">
                ☕
              </span>
              <div>
                <h1 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)]">
                  AI News Diary
                </h1>
                <p className="text-xs text-[var(--text-muted)]">
                  สมุดสรุปข่าว AI ยามเช้า
                </p>
              </div>
            </div>

            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[var(--border-accent)] bg-[var(--bg-accent)] px-3 py-1 text-[11px] font-medium text-[var(--text-accent)]">
              <Clock className="h-3 w-3" />
              <span>อัปเดตทุกเช้า 06:17 น.</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-surface)] lg:hidden"
            aria-label="ปิดเมนู"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mode Switcher: Daily vs Weekly */}
        <div className="px-4 pt-3.5">
          <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-1">
            <button
              type="button"
              onClick={() => onChangeViewMode('daily')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-all ${
                viewMode === 'daily'
                  ? 'bg-[var(--bg-accent)] text-[var(--text-accent)] shadow-2xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <CalendarDays className="h-3.5 w-3.5" />
              <span>รายวัน</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeViewMode('weekly')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-all ${
                viewMode === 'weekly'
                  ? 'bg-[var(--bg-accent)] text-[var(--text-accent)] shadow-2xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <CalendarRange className="h-3.5 w-3.5" />
              <span>รายสัปดาห์</span>
            </button>
          </div>
        </div>

        {/* List Section Header */}
        <div className="flex items-center gap-2 px-5 pt-4 pb-2 text-xs font-semibold tracking-wide text-[var(--text-muted)]">
          <BookOpen className="h-3.5 w-3.5" />
          <span>
            {viewMode === 'daily'
              ? `เลือกอ่านตามวัน (${dates.length} วัน)`
              : `สรุปทุกวันอาทิตย์ (${weeks.length} สัปดาห์)`}
          </span>
        </div>

        {/* Scrollable Date or Week List */}
        <nav className="diary-scroll flex-1 space-y-2 overflow-y-auto px-3.5 pb-4">
          {viewMode === 'daily'
            ? dates.map((entry, idx) => {
                const isActive = entry.date === selectedDate;
                const relative = getRelativeDayLabel(entry.date);
                const weekday = getThaiWeekday(entry.date);
                const shortDate = formatThaiDateShort(entry.date);

                return (
                  <button
                    key={entry.date}
                    type="button"
                    onClick={() => handlePickDate(entry.date)}
                    className={`group relative flex w-full items-center justify-between rounded-2xl border px-3.5 py-3 text-left transition-all duration-200 ${
                      isActive
                        ? 'border-[var(--border-accent)] bg-[var(--bg-accent)] shadow-xs'
                        : 'border-transparent bg-[var(--bg-surface)] hover:border-[var(--border-soft)] hover:bg-[var(--bg-surface-hover)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`font-display text-sm font-semibold ${
                            isActive
                              ? 'text-[var(--text-accent)]'
                              : 'text-[var(--text-primary)]'
                          }`}
                        >
                          {shortDate}
                        </span>
                        {relative ? (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              isActive
                                ? 'bg-[var(--bg-surface)] text-[var(--text-accent)]'
                                : 'bg-[var(--pill-bg)] text-[var(--pill-text)]'
                            }`}
                          >
                            {relative}
                          </span>
                        ) : (
                          idx === 0 && (
                            <span className="rounded-full bg-[var(--pill-bg)] px-2 py-0.5 text-[10px] font-semibold text-[var(--pill-text)]">
                              ล่าสุด
                            </span>
                          )
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                        {weekday}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                        isActive
                          ? 'bg-[var(--bg-surface)] text-[var(--text-accent)]'
                          : 'bg-[var(--pill-bg)] text-[var(--pill-text)]'
                      }`}
                    >
                      {entry.count} ข่าว
                    </span>
                  </button>
                );
              })
            : weeks.map((week, idx) => {
                const isActive = week.weekId === selectedWeek;
                return (
                  <button
                    key={week.weekId}
                    type="button"
                    onClick={() => handlePickWeek(week.weekId)}
                    className={`flex w-full items-center justify-between rounded-2xl border px-3.5 py-3 text-left transition-all duration-200 ${
                      isActive
                        ? 'border-[var(--border-accent)] bg-[var(--bg-accent)] shadow-xs'
                        : 'border-transparent bg-[var(--bg-surface)] hover:border-[var(--border-soft)] hover:bg-[var(--bg-surface-hover)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`font-display text-sm font-semibold ${
                            isActive
                              ? 'text-[var(--text-accent)]'
                              : 'text-[var(--text-primary)]'
                          }`}
                        >
                          {week.weekId}
                        </span>
                        {idx === 0 && (
                          <span className="rounded-full bg-[var(--pill-bg)] px-2 py-0.5 text-[10px] font-semibold text-[var(--pill-text)]">
                            ล่าสุด
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                        {week.dateRangeLabel}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                        isActive
                          ? 'bg-[var(--bg-surface)] text-[var(--text-accent)]'
                          : 'bg-[var(--pill-bg)] text-[var(--pill-text)]'
                      }`}
                    >
                      {week.trendCount} เทรนด์
                    </span>
                  </button>
                );
              })}
        </nav>

        {/* Theme Switcher & Footer */}
        <div className="space-y-3 border-t border-[var(--border-soft)] px-4 py-3.5">
          <div>
            <p className="mb-1.5 text-[11px] font-semibold text-[var(--text-muted)]">
              🎨 โทนสีสมุดไดอารี่
            </p>
            <ThemeSwitcher theme={theme} onChange={onChangeTheme} />
          </div>
          <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
            💡 กดปุ่ม{' '}
            <span className="font-semibold text-[var(--text-secondary)]">
              แง้มดูลิงก์ต้นทาง
            </span>{' '}
            ใต้การ์ดเมื่ออยากเปิดอ่านบทความฉบับเต็ม
          </p>
        </div>
      </aside>
    </>
  );
}
