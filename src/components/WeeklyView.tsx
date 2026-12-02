import { useState } from 'react';
import {
  CalendarRange,
  ChevronDown,
  ExternalLink,
  Eye,
  EyeOff,
  Sparkles,
  Trophy,
} from 'lucide-react';
import type { WeeklyRecap, WeeklyTopStory } from '../types/news';
import { extractDomain, formatThaiDateShort } from '../utils/dateFormat';

interface WeeklyTopStoryCardProps {
  story: WeeklyTopStory;
}

function WeeklyTopStoryCard({ story }: WeeklyTopStoryCardProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-4 transition-all hover:bg-[var(--bg-surface-hover)]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-accent)] text-lg">
            {story.emoji}
          </span>
          <div>
            <h4 className="font-display text-sm font-bold text-[var(--text-primary)] sm:text-base">
              {story.title}
            </h4>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              {story.whyItMatters}
            </p>
          </div>
        </div>
        <span className="shrink-0 rounded-full bg-[var(--pill-bg)] px-2.5 py-1 text-[11px] font-semibold text-[var(--pill-text)]">
          {formatThaiDateShort(story.date)}
        </span>
      </div>

      <div className="mt-3">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--pill-bg)] px-3 py-1 text-[11px] font-semibold text-[var(--pill-text)] transition-opacity hover:opacity-90"
        >
          {open ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
          <span>{open ? 'ซ่อนต้นทาง' : 'แง้มดูลิงก์ต้นทาง'}</span>
          <ChevronDown
            className={`h-3 w-3 transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </button>

        <div className="source-drawer" data-open={open}>
          <div className="source-drawer-inner">
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-soft)] bg-[var(--bg-page)] px-3 py-2 text-xs">
              <span className="font-medium text-[var(--text-secondary)]">
                {story.sourceName} ({extractDomain(story.sourceUrl)})
              </span>
              <a
                href={story.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[var(--text-accent)] hover:underline"
              >
                <span>เปิดอ่านต้นทาง</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface WeeklyViewProps {
  recap: WeeklyRecap;
}

export function WeeklyView({ recap }: WeeklyViewProps) {
  return (
    <div className="space-y-6">
      {/* Weekly Header Banner */}
      <section
        className="rounded-3xl border-2 border-[var(--border-soft)] p-5 shadow-[0_8px_24px_-12px_rgba(92,70,54,0.14)] sm:p-6"
        style={{
          background:
            'linear-gradient(135deg, var(--bg-banner-from), var(--bg-banner-via), var(--bg-banner-to))',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--bg-surface)] text-lg shadow-2xs">
              <CalendarRange className="h-5 w-5 text-[var(--text-accent)]" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
                  สรุปข่าว AI ประจำสัปดาห์
                </h2>
                <span className="rounded-full bg-[var(--bg-accent)] px-2.5 py-0.5 text-xs font-semibold text-[var(--text-accent)]">
                  {recap.dateRangeLabel}
                </span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {recap.overview}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Key Trends Grid */}
      <section>
        <div className="mb-3 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[var(--text-accent)]" />
          <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
            เทรนด์หลักประจำสัปดาห์ ({recap.trends.length} ประเด็น)
          </h3>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {recap.trends.map((trend, idx) => (
            <div
              key={idx}
              className={`card-${trend.colorTheme} rounded-3xl border-2 p-5 shadow-xs`}
            >
              <div className="mb-2 flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[var(--bg-surface)] text-lg">
                  {trend.emoji}
                </span>
                <h4 className="font-display text-base font-bold text-[var(--text-primary)]">
                  {trend.title}
                </h4>
              </div>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {trend.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Top Stories of the Week */}
      {recap.topStories.length > 0 && (
        <section>
          <div className="mb-3 flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-500" />
            <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
              ข่าวเด่นแห่งสัปดาห์
            </h3>
          </div>
          <div className="space-y-3">
            {recap.topStories.map((story, idx) => (
              <WeeklyTopStoryCard key={idx} story={story} />
            ))}
          </div>
        </section>
      )}

      {/* Watch Next Week */}
      {recap.watchNextWeek && (
        <section className="rounded-3xl border-2 border-[var(--border-soft)] bg-[var(--bg-surface)] p-5">
          <h3 className="font-display mb-1.5 text-sm font-bold text-[var(--text-primary)]">
            🔮 จับตาต่อสัปดาห์หน้า
          </h3>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            {recap.watchNextWeek}
          </p>
        </section>
      )}
    </div>
  );
}
