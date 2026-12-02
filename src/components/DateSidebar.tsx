import { BookOpen, Clock, X } from 'lucide-react';
import type { DiaryIndexEntry } from '../types/news';
import {
  formatThaiDateShort,
  getRelativeDayLabel,
  getThaiWeekday,
} from '../utils/dateFormat';

interface DateSidebarProps {
  dates: DiaryIndexEntry[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

export function DateSidebar({
  dates,
  selectedDate,
  onSelectDate,
  isOpen,
  onClose,
}: DateSidebarProps) {
  const handlePick = (date: string) => {
    onSelectDate(date);
    onClose();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#3f3834]/25 backdrop-blur-[2px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-[#ece1d2] bg-[#fffaf2]/95 backdrop-blur-md transition-transform duration-300 ease-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="เลือกวันที่ข่าว"
      >
        {/* Cozy Diary Header */}
        <div className="flex items-start justify-between border-b border-[#efe5d7] px-5 pt-6 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#ffe7da] text-lg shadow-xs">
                ☕
              </span>
              <div>
                <h1 className="font-display text-xl font-bold tracking-tight text-[#3d332e]">
                  AI News Diary
                </h1>
                <p className="text-xs text-[#8a7c73]">สมุดสรุปข่าว AI ยามเช้า</p>
              </div>
            </div>

            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#f2d6c6] bg-[#fff3ec] px-3 py-1 text-[11px] font-medium text-[#8b4f39]">
              <Clock className="h-3 w-3" />
              <span>อัปเดตทุกเช้า 05:30 น.</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-[#7c6f67] hover:bg-[#f4eadc] lg:hidden"
            aria-label="ปิดเมนูวันที่"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Date List Section */}
        <div className="flex items-center gap-2 px-5 pt-4 pb-2 text-xs font-semibold tracking-wide text-[#8c7e74]">
          <BookOpen className="h-3.5 w-3.5" />
          <span>เลือกอ่านตามวัน ({dates.length} วัน)</span>
        </div>

        <nav className="diary-scroll flex-1 space-y-2 overflow-y-auto px-3.5 pb-6">
          {dates.map((entry, idx) => {
            const isActive = entry.date === selectedDate;
            const relative = getRelativeDayLabel(entry.date);
            const weekday = getThaiWeekday(entry.date);
            const shortDate = formatThaiDateShort(entry.date);

            return (
              <button
                key={entry.date}
                type="button"
                onClick={() => handlePick(entry.date)}
                className={`group relative flex w-full items-center justify-between rounded-2xl border px-3.5 py-3 text-left transition-all duration-200 ${
                  isActive
                    ? 'border-[#efb89c] bg-[#ffeae0] shadow-xs'
                    : 'border-transparent bg-white/65 hover:border-[#eadbc9] hover:bg-white'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`font-display text-sm font-semibold ${
                        isActive ? 'text-[#7b3a22]' : 'text-[#433a35]'
                      }`}
                    >
                      {shortDate}
                    </span>
                    {relative ? (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          isActive
                            ? 'bg-[#f6cbb5] text-[#6d311b]'
                            : 'bg-[#e8f5ec] text-[#2d6a49]'
                        }`}
                      >
                        {relative}
                      </span>
                    ) : (
                      idx === 0 && (
                        <span className="rounded-full bg-[#e8f5ec] px-2 py-0.5 text-[10px] font-semibold text-[#2d6a49]">
                          ล่าสุด
                        </span>
                      )
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[#8a7d74]">{weekday}</p>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                    isActive
                      ? 'bg-white/85 text-[#87432a]'
                      : 'bg-[#f4ece1] text-[#6f635b] group-hover:bg-[#efe4d6]'
                  }`}
                >
                  {entry.count} ข่าว
                </span>
              </button>
            );
          })}
        </nav>

        {/* Footer note */}
        <div className="border-t border-[#efe5d7] px-5 py-3.5 text-[11px] leading-relaxed text-[#8d7f75]">
          💡 กดปุ่ม <span className="font-semibold text-[#6b5c52]">แง้มดูต้นทาง</span>{' '}
          ใต้การ์ดแต่ละใบเมื่ออยากเปิดอ่านบทความฉบับเต็ม
        </div>
      </aside>
    </>
  );
}
