import { useEffect, useState } from 'react';
import {
  BookOpenText,
  ChevronDown,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  Zap,
} from 'lucide-react';
import type { NewsItem, ReadingMode } from '../types/news';
import {
  CATEGORY_META,
  extractDomain,
  formatPublishedTime,
} from '../utils/dateFormat';

interface NewsCardProps {
  item: NewsItem;
  globalReadingMode: ReadingMode;
}

export function NewsCard({ item, globalReadingMode }: NewsCardProps) {
  const [isSourceOpen, setIsSourceOpen] = useState(false);
  const [localMode, setLocalMode] = useState<ReadingMode>(globalReadingMode);

  useEffect(() => {
    setLocalMode(globalReadingMode);
  }, [globalReadingMode]);

  const catMeta = CATEGORY_META[item.category] ?? {
    label: item.category,
    emoji: '✨',
  };
  const domain = extractDomain(item.sourceUrl);
  const timeText = formatPublishedTime(item.publishedAt);
  const hasDeepDive = Boolean(item.deepDive && item.deepDive.trim().length > 0);
  const isDeep = localMode === 'deep' && hasDeepDive;

  return (
    <article
      className={`card-${item.colorTheme} flex h-full flex-col justify-between rounded-3xl border-2 p-5 shadow-[0_6px_20px_-8px_rgba(92,70,54,0.14)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_12px_26px_-10px_rgba(92,70,54,0.2)] ${
        item.isMustRead
          ? 'ring-2 ring-amber-400/60 ring-offset-2 ring-offset-[var(--bg-page)]'
          : ''
      }`}
    >
      <div>
        {/* Must-Read Banner Pill */}
        {item.isMustRead && (
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-rose-500 px-3 py-1 text-[11px] font-bold text-white shadow-2xs">
            <span>🔥</span>
            <span>ข่าวใหญ่ห้ามพลาด</span>
          </div>
        )}

        {/* Top Row: Emoji Sticker + Category Pill */}
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <span
            className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--bg-surface)] text-xl shadow-2xs"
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
        <h2 className="font-display mb-2.5 text-[17px] leading-snug font-bold text-[var(--text-primary)]">
          {item.title}
        </h2>

        {/* 10-Second Summary */}
        <p className="mb-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          {item.summary}
        </p>

        {/* Deep Dive Section (2-level reading) */}
        {isDeep && item.deepDive && (
          <div className="mb-3.5 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            <p className="mb-1 font-semibold text-[var(--text-primary)]">
              🔍 เจาะลึกเพิ่มเติม
            </p>
            <p>{item.deepDive}</p>
          </div>
        )}

        {/* Per-card Quick / Deep Dive Toggle */}
        {hasDeepDive && (
          <div className="mb-3.5">
            <button
              type="button"
              onClick={() =>
                setLocalMode((prev) => (prev === 'quick' ? 'deep' : 'quick'))
              }
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3 py-1 text-[11px] font-semibold text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]"
            >
              {isDeep ? (
                <>
                  <Zap className="h-3 w-3 text-amber-500" />
                  <span>ย่อกลับเป็นสรุป 10 วิ</span>
                </>
              ) : (
                <>
                  <BookOpenText className="h-3 w-3 text-indigo-500" />
                  <span>อ่านเจาะลึกเพิ่มเติม</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      <div>
        {/* Key Takeaway Pill */}
        {item.keyTakeaway && (
          <div className="takeaway-pastel mb-4 rounded-2xl border px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text-primary)]">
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
            className="flex w-full items-center justify-between rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface-hover)]"
          >
            <span className="inline-flex items-center gap-1.5">
              {isSourceOpen ? (
                <EyeOff className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              ) : (
                <Eye className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              )}
              <span>
                {isSourceOpen ? 'ซ่อนลิงก์ต้นทาง' : 'แง้มดูลิงก์ต้นทาง'}
              </span>
            </span>
            <ChevronDown
              className={`h-4 w-4 text-[var(--text-muted)] transition-transform duration-200 ${
                isSourceOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Expandable Source Drawer (Hidden by default) */}
          <div className="source-drawer" data-open={isSourceOpen}>
            <div className="source-drawer-inner">
              <div className="mt-2.5 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-3 text-xs text-[var(--text-secondary)]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                    <Globe className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                    <span className="truncate">{item.sourceName}</span>
                  </div>
                  {timeText && (
                    <span className="shrink-0 text-[11px] text-[var(--text-muted)]">
                      {timeText}
                    </span>
                  )}
                </div>

                <p className="mt-1 truncate text-[11px] text-[var(--text-muted)]">
                  {domain}
                </p>

                <a
                  href={item.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--bg-accent)] px-3 py-2 text-xs font-semibold text-[var(--text-accent)] transition-opacity hover:opacity-90"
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
