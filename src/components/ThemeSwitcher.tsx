import type { AppTheme } from '../types/news';

interface ThemeOption {
  id: AppTheme;
  label: string;
  emoji: string;
  swatch: string;
  metaColor: string;
}

export const THEME_OPTIONS: ThemeOption[] = [
  { id: 'cream', label: 'ครีม', emoji: '☕', swatch: '#FFFBF5', metaColor: '#FFFBF5' },
  { id: 'sakura', label: 'ซากุระ', emoji: '🌸', swatch: '#FFE3EE', metaColor: '#FFF7FA' },
  { id: 'matcha', label: 'มัทฉะ', emoji: '🍵', swatch: '#DDF3E4', metaColor: '#F6FBF7' },
  { id: 'night', label: 'กลางคืน', emoji: '🌙', swatch: '#262336', metaColor: '#181722' },
];

export const THEME_STORAGE_KEY = 'ai-news-diary-theme';

export function applyAppTheme(theme: AppTheme) {
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  const option = THEME_OPTIONS.find((t) => t.id === theme);
  if (meta && option) {
    meta.setAttribute('content', option.metaColor);
  }
}

interface ThemeSwitcherProps {
  theme: AppTheme;
  onChange: (theme: AppTheme) => void;
  compact?: boolean;
}

export function ThemeSwitcher({ theme, onChange, compact = false }: ThemeSwitcherProps) {
  if (compact) {
    return (
      <div className="flex items-center gap-1 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] p-1">
        {THEME_OPTIONS.map((opt) => {
          const isActive = opt.id === theme;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChange(opt.id)}
              title={`โทนสี: ${opt.label}`}
              aria-label={`เปลี่ยนเป็นโทนสี${opt.label}`}
              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs transition-all ${
                isActive
                  ? 'bg-[var(--bg-accent)] ring-1 ring-[var(--border-accent)] scale-105'
                  : 'opacity-75 hover:opacity-100'
              }`}
            >
              {opt.emoji}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-4 gap-1.5 rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-1.5">
      {THEME_OPTIONS.map((opt) => {
        const isActive = opt.id === theme;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={`flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-medium transition-all ${
              isActive
                ? 'bg-[var(--bg-accent)] text-[var(--text-accent)] ring-1 ring-[var(--border-accent)] shadow-2xs'
                : 'text-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]'
            }`}
          >
            <span className="text-sm">{opt.emoji}</span>
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
