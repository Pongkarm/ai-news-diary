import { BookOpenText, Search, X, Zap } from 'lucide-react';
import type { NewsCategory, ReadingMode } from '../types/news';
import { CATEGORY_META } from '../utils/dateFormat';

interface CategoryFilterProps {
  selectedCategory: NewsCategory | 'ALL';
  onSelectCategory: (category: NewsCategory | 'ALL') => void;
  counts: Record<NewsCategory | 'ALL', number>;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  readingMode: ReadingMode;
  onChangeReadingMode: (mode: ReadingMode) => void;
}

const CATEGORIES: NewsCategory[] = [
  'Model',
  'Tools',
  'Research',
  'Business',
  'Policy',
];

export function CategoryFilter({
  selectedCategory,
  onSelectCategory,
  counts,
  searchQuery,
  onSearchChange,
  readingMode,
  onChangeReadingMode,
}: CategoryFilterProps) {
  return (
    <div className="mb-6 space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onSelectCategory('ALL')}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
              selectedCategory === 'ALL'
                ? 'border-[var(--border-accent)] bg-[var(--bg-accent)] text-[var(--text-accent)] shadow-2xs'
                : 'border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]'
            }`}
          >
            <span>✨ ทั้งหมด</span>
            <span className="rounded-full bg-[var(--pill-bg)] px-1.5 py-0.5 text-[11px] text-[var(--pill-text)]">
              {counts.ALL}
            </span>
          </button>

          {CATEGORIES.map((cat) => {
            const meta = CATEGORY_META[cat];
            const count = counts[cat] || 0;
            if (count === 0) return null;
            const isActive = selectedCategory === cat;

            return (
              <button
                key={cat}
                type="button"
                onClick={() => onSelectCategory(cat)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  isActive
                    ? 'border-[var(--border-accent)] bg-[var(--bg-accent)] text-[var(--text-accent)] shadow-2xs'
                    : 'border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)]'
                }`}
              >
                <span>
                  {meta.emoji} {meta.label}
                </span>
                <span className="rounded-full bg-[var(--pill-bg)] px-1.5 py-0.5 text-[11px] text-[var(--pill-text)]">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Global Reading Mode Toggle + Search */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] p-1">
            <button
              type="button"
              onClick={() => onChangeReadingMode('quick')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                readingMode === 'quick'
                  ? 'bg-[var(--bg-accent)] text-[var(--text-accent)] shadow-2xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Zap className="h-3 w-3" />
              <span>สรุป 10 วิ</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeReadingMode('deep')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                readingMode === 'deep'
                  ? 'bg-[var(--bg-accent)] text-[var(--text-accent)] shadow-2xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <BookOpenText className="h-3 w-3" />
              <span>เจาะลึก</span>
            </button>
          </div>

          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="ค้นหาหัวข้อข่าว..."
              className="w-full rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] py-2 pr-9 pl-10 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] transition-colors focus:border-[var(--border-accent)] focus:bg-[var(--bg-surface-hover)] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-[var(--text-muted)] hover:bg-[var(--pill-bg)]"
                aria-label="ล้างคำค้นหา"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
