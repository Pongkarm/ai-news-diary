import { useState } from 'react';
import { ChevronDown, ExternalLink, Eye, EyeOff, Globe } from 'lucide-react';
import type { NewsItem } from '../types/news';
import {
  CATEGORY_META,
  extractDomain,
  formatPublishedTime,
} from '../utils/dateFormat';

interface NewsCardProps {
  item: NewsItem;
}

export function NewsCard({ item }: NewsCardProps) {
  const [isSourceOpen, setIsSourceOpen] = useState(false);

  const catMeta = CATEGORY_META[item.category] ?? {
    label: item.category,
    emoji: '✨',
  };
  const domain = extractDomain(item.sourceUrl);
  const timeText = formatPublishedTime(item.publishedAt);

  return (
    <article
      className={`card-${item.colorTheme} flex h-full flex-col justify-between rounded-3xl border-2 p-5 shadow-[0_6px_20px_-8px_rgba(92,70,54,0.12)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_12px_26px_-10px_rgba(92,70,54,0.18)]`}
    >
      <div>
        {/* Top Row: Emoji Sticker + Category Pill */}
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <span
            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/85 text-xl shadow-2xs"
            aria-hidden="true"
          >
            {item.emoji}
          </span>
          <span className="badge-pastel inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold">
            <span>{catMeta.emoji}</span>
            <span>{catMeta.label}</span>
          </span>
        </div>

        {/* Headline */}
        <h2 className="font-display mb-2.5 text-[17px] leading-snug font-bold text-[#3a312c]">
          {item.title}
        </h2>

        {/* Summary */}
        <p className="mb-4 text-sm leading-relaxed text-[#574d47]">
          {item.summary}
        </p>
      </div>

      <div>
        {/* Key Takeaway Pill */}
        {item.keyTakeaway && (
          <div className="takeaway-pastel mb-4 rounded-2xl border px-3.5 py-2.5 text-xs leading-relaxed text-[#4f453f]">
            <span className="font-semibold">💡 สรุปสั้น: </span>
            <span>{item.keyTakeaway}</span>
          </div>
        )}

        {/* Hidden Source Link Toggle Button */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setIsSourceOpen((prev) => !prev)}
            aria-expanded={isSourceOpen}
            className="flex w-full items-center justify-between rounded-2xl border border-black/8 bg-white/75 px-3.5 py-2 text-xs font-semibold text-[#665951] transition-colors hover:bg-white"
          >
            <span className="inline-flex items-center gap-1.5">
              {isSourceOpen ? (
                <EyeOff className="h-3.5 w-3.5 text-[#8a7b71]" />
              ) : (
                <Eye className="h-3.5 w-3.5 text-[#8a7b71]" />
              )}
              <span>
                {isSourceOpen ? 'ซ่อนลิงก์ต้นทาง' : 'แง้มดูลิงก์ต้นทาง'}
              </span>
            </span>
            <ChevronDown
              className={`h-4 w-4 text-[#8a7b71] transition-transform duration-200 ${
                isSourceOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Expandable Source Drawer (Hidden by default) */}
          <div className="source-drawer" data-open={isSourceOpen}>
            <div className="source-drawer-inner">
              <div className="mt-2.5 rounded-2xl border border-[#eadfce] bg-white/90 p-3 text-xs text-[#594e47]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5 font-semibold text-[#3f3631]">
                    <Globe className="h-3.5 w-3.5 shrink-0 text-[#8b7b70]" />
                    <span className="truncate">{item.sourceName}</span>
                  </div>
                  {timeText && (
                    <span className="shrink-0 text-[11px] text-[#8d7f76]">
                      {timeText}
                    </span>
                  )}
                </div>

                <p className="mt-1 truncate text-[11px] text-[#8a7d74]">
                  {domain}
                </p>

                <a
                  href={item.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#ffe5d7] px-3 py-2 text-xs font-semibold text-[#7b3a22] transition-colors hover:bg-[#ffd8c4]"
                >
                  <span>เปิดอ่านข่าวต้นทาง</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
