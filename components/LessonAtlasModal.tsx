'use client';

import React, { useMemo, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import { ERA_THEMES, getWisdomRank } from '@/lib/egyptology/gameLogic';
import { searchLessons } from '@/lib/egyptology/lessons';
import type { GameProgressState } from '@/lib/egyptology/types';

interface LessonAtlasModalProps {
  progress: GameProgressState;
  onSelectLesson: (lessonId: number) => void;
  onClose: () => void;
}

export default function LessonAtlasModal({
  progress,
  onSelectLesson,
  onClose,
}: LessonAtlasModalProps) {
  const [eraFilter, setEraFilter] = useState<number | 'all'>('all');
  const [query, setQuery] = useState('');

  const completedSet = useMemo(
    () => new Set(progress.completedLessons),
    [progress.completedLessons]
  );

  const filteredLessons = useMemo(
    () => searchLessons(query, eraFilter),
    [query, eraFilter]
  );

  const rank = getWisdomRank(progress.completedLessons.length);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="أطلس المائة درس في علم المصريات"
      className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#080504]/76"
    >
      <div className="w-full max-w-5xl h-[86vh] flex flex-col rounded-xl bg-[#130e0a] border border-[#d4a853]/45 shadow-[0_24px_64px_rgba(0,0,0,0.88)] overflow-hidden text-[#f5e8cf]">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 border-b border-[#d4a853]/25">
          <div>
            <h3 className="font-serif text-2xl font-bold text-[#fbf0da]">
              أطلس المعبد — ١٠٠ درس في التراث وعلم المصريات
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#c5ab82] tabular-nums">
              <span>المكتمل: {progress.completedLessons.length} / 100</span>
              <span aria-hidden="true">·</span>
              <span>الرتبة: {rank.title}</span>
              <span aria-hidden="true">·</span>
              <span>نقاط الحكمة: {progress.wisdomPoints}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-[#a9916a] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث عن ملك أو معبد أو رقم..."
                aria-label="ابحث في الدروس المئة"
                className="h-10 w-56 sm:w-64 pr-9 pl-3 rounded-lg bg-[#1d150f] border border-[#d4a853]/30 text-sm text-[#f7ecd7] placeholder:text-[#8f7b5c] focus:outline-none focus:border-[#e8bd65]"
              />
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق أطلس الدروس"
              className="w-10 h-10 rounded-lg bg-[#1d150f] border border-[#d4a853]/30 hover:border-[#e8bd65] text-[#f0dec0] flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 10 Historical Eras Filter Bar */}
        <div className="px-5 py-3 border-b border-[#d4a853]/20 bg-[#17110c] flex items-center gap-1.5 overflow-x-auto temple-scroll">
          <button
            type="button"
            onClick={() => setEraFilter('all')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              eraFilter === 'all'
                ? 'bg-[#d4a246] text-[#140e08]'
                : 'bg-[#211811] text-[#cdb793] hover:text-[#fff1d4]'
            }`}
          >
            كل الحقب (100)
          </button>
          {ERA_THEMES.map((era) => (
            <button
              key={era.index}
              type="button"
              onClick={() => setEraFilter(era.index)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                eraFilter === era.index
                  ? 'bg-[#d4a246] text-[#140e08]'
                  : 'bg-[#211811] text-[#cdb793] hover:text-[#fff1d4]'
              }`}
            >
              {era.index + 1}. {era.name}
            </button>
          ))}
        </div>

        {/* Lessons Grid */}
        <div className="flex-1 overflow-y-auto temple-scroll p-5">
          {filteredLessons.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 text-[#b8a280]">
              <p className="text-base font-semibold">لا توجد دروس مطابقة لبحثك</p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setEraFilter('all');
                }}
                className="mt-3 px-4 py-2 rounded-lg bg-[#251b13] border border-[#d4a853]/35 text-xs font-semibold text-[#f0cc7a] cursor-pointer"
              >
                عرض جميع الدروس المئة
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredLessons.map((item) => {
                const done = completedSet.has(item.id);
                const active = progress.currentLessonId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectLesson(item.id)}
                    className={`text-right p-3.5 rounded-lg border transition-colors cursor-pointer flex flex-col justify-between gap-2 ${
                      active
                        ? 'bg-[#271d12] border-[#e8bc62]'
                        : done
                          ? 'bg-[#13221f] border-[#5ec2b7]/40 hover:border-[#5ec2b7]'
                          : 'bg-[#1a130d] border-[#d4a853]/22 hover:border-[#d4a853]/65'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#baa27c] tabular-nums">
                      <span>
                        درس {item.id} · {item.yearLabel}
                      </span>
                      {done ? (
                        <span className="inline-flex items-center gap-1 text-[#5ec2b7] font-semibold">
                          <Check className="w-3.5 h-3.5" />
                          مكتمل
                        </span>
                      ) : active ? (
                        <span className="text-[#f0c264] font-semibold">الحالي</span>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className="text-xl text-[#e8bc62] shrink-0"
                        aria-hidden="true"
                      >
                        {item.hieroglyph}
                      </span>
                      <span className="font-serif text-base font-bold text-[#f7ecd7] leading-snug">
                        {item.title}
                      </span>
                    </div>
                    <span className="text-[11px] text-[#a58e6d] truncate">
                      {ERA_THEMES[item.eraIndex]?.name}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
