import { Search, X } from 'lucide-react';
import type { NewsCategory } from '../types/news';
import { CATEGORY_META } from '../utils/dateFormat';

interface CategoryFilterProps {
  selectedCategory: NewsCategory | 'ALL';
  onSelectCategory: (category: NewsCategory | 'ALL') => void;
  counts: Record<NewsCategory | 'ALL', number>;
  searchQuery: string;
  onSearchChange: (value: string) => void;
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
}: CategoryFilterProps) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {/* Category Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onSelectCategory('ALL')}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
            selectedCategory === 'ALL'
              ? 'border-[#e7b59a] bg-[#ffe7da] text-[#7a3b24] shadow-2xs'
              : 'border-[#eadfce] bg-white/80 text-[#685c54] hover:bg-white'
          }`}
        >
          <span>✨ ทั้งหมด</span>
          <span className="rounded-full bg-white/75 px-1.5 py-0.5 text-[11px]">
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
                  ? 'border-[#e7b59a] bg-[#ffe7da] text-[#7a3b24] shadow-2xs'
                  : 'border-[#eadfce] bg-white/80 text-[#685c54] hover:bg-white'
              }`}
            >
              <span>
                {meta.emoji} {meta.label}
              </span>
              <span className="rounded-full bg-white/75 px-1.5 py-0.5 text-[11px]">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Cute Rounded Search Bar */}
      <div className="relative w-full sm:w-64">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9b8d83]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="ค้นหาหัวข้อข่าว..."
          className="w-full rounded-full border border-[#eadfce] bg-white/85 py-2 pr-9 pl-10 text-xs text-[#3f3834] placeholder-[#a5978d] transition-colors focus:border-[#e7b59a] focus:bg-white focus:outline-none"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-[#8d7f75] hover:bg-[#f4ece1]"
            aria-label="ล้างคำค้นหา"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
