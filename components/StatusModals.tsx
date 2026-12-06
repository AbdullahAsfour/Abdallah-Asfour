'use client';

import React from 'react';
import { Award, Home, Play, RotateCcw } from 'lucide-react';
import {
  ERA_THEMES,
  getAccuracyPercent,
  getWisdomRank,
} from '@/lib/egyptology/gameLogic';
import type { GameProgressState, GameShellState } from '@/lib/egyptology/types';

interface StatusModalsProps {
  shellState: GameShellState;
  progress: GameProgressState;
  completedEraIndex: number | null;
  onResume: () => void;
  onRestartProgress: () => void;
  onReturnTitle: () => void;
  onContinueNextEra: () => void;
}

export default function StatusModals({
  shellState,
  progress,
  completedEraIndex,
  onResume,
  onRestartProgress,
  onReturnTitle,
  onContinueNextEra,
}: StatusModalsProps) {
  if (shellState !== 'paused' && shellState !== 'gameover') {
    return null;
  }

  const accuracy = getAccuracyPercent(progress);
  const rank = getWisdomRank(progress.completedLessons.length);
  const eraName =
    completedEraIndex !== null
      ? ERA_THEMES[completedEraIndex]?.name ?? 'الحقبة التاريخية'
      : 'رحلة المعبد';

  if (shellState === 'paused') {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="إيقاف مؤقت"
        className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#070503]/80"
      >
        <div className="w-full max-w-md rounded-xl bg-[#140f0b] border border-[#d4a853]/45 p-6 shadow-[0_24px_64px_rgba(0,0,0,0.88)] text-center">
          <h2 className="font-serif text-3xl font-bold text-[#fbf0da]">
            الزمن متوقف مؤقتاً
          </h2>
          <p className="mt-1.5 text-sm text-[#bfa886]">
            {rank.title} · أتممت {progress.completedLessons.length} من ١٠٠ درس
          </p>

          <div className="mt-5 grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-lg bg-[#1d150f] border border-[#d4a853]/22 p-3">
              <div className="text-xl font-bold tabular-nums text-[#f0c264]">
                {progress.wisdomPoints}
              </div>
              <div className="text-[11px] text-[#b49d7a]">نقاط الحكمة</div>
            </div>
            <div className="rounded-lg bg-[#1d150f] border border-[#d4a853]/22 p-3">
              <div className="text-xl font-bold tabular-nums text-[#5ec2b7]">
                {progress.completedLessons.length}/100
              </div>
              <div className="text-[11px] text-[#b49d7a]">الدروس</div>
            </div>
            <div className="rounded-lg bg-[#1d150f] border border-[#d4a853]/22 p-3">
              <div className="text-xl font-bold tabular-nums text-[#f5e7cc]">
                {accuracy}%
              </div>
              <div className="text-[11px] text-[#b49d7a]">الدقة</div>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onResume}
              className="w-full h-11 rounded-lg bg-[#d4a246] hover:bg-[#e5b557] text-[#140e08] font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>استئناف الرحلة</span>
            </button>
            <button
              type="button"
              onClick={onReturnTitle}
              className="w-full h-11 rounded-lg bg-[#1e1610] border border-[#d4a853]/35 hover:border-[#e8bd65] text-[#f2dfb9] font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>العودة إلى بوابة المعبد</span>
            </button>
            <button
              type="button"
              onClick={onRestartProgress}
              className="w-full h-10 rounded-lg bg-transparent hover:bg-[#241613] text-[#cfa092] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة التقدم من الدرس الأول</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Victory / Era Mastery Modal (shellState === 'gameover')
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="إتمام الحقبة التاريخية"
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#070503]/82"
    >
      <div className="w-full max-w-md rounded-xl bg-[#140f0b] border border-[#e6ba63]/60 p-6 shadow-[0_24px_64px_rgba(0,0,0,0.9)] text-center">
        <div className="w-14 h-14 mx-auto rounded-full bg-[#271d10] border border-[#e6ba63] flex items-center justify-center text-[#f2c668]">
          <Award className="w-7 h-7" />
        </div>
        <h2 className="mt-3 font-serif text-3xl font-bold text-[#fbf0da]">
          {progress.completedLessons.length >= 100
            ? 'أتممت المائة درس بنجاح!'
            : 'أتممت حقبة كاملة بنجاح!'}
        </h2>
        <p className="mt-1.5 text-sm text-[#d9b674]">{eraName}</p>

        <div className="mt-5 grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-lg bg-[#1d150f] border border-[#d4a853]/25 p-3">
            <div className="text-xl font-bold tabular-nums text-[#f0c264]">
              {progress.wisdomPoints}
            </div>
            <div className="text-[11px] text-[#b49d7a]">نقاط الحكمة</div>
          </div>
          <div className="rounded-lg bg-[#1d150f] border border-[#d4a853]/25 p-3">
            <div className="text-xl font-bold tabular-nums text-[#5ec2b7]">
              {accuracy}%
            </div>
            <div className="text-[11px] text-[#b49d7a]">دقة الإجابات</div>
          </div>
          <div className="rounded-lg bg-[#1d150f] border border-[#d4a853]/25 p-3">
            <div className="text-xl font-bold tabular-nums text-[#f5e7cc]">
              {progress.bestStreak}
            </div>
            <div className="text-[11px] text-[#b49d7a]">أعلى سلسلة</div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            data-start="true"
            onClick={onContinueNextEra}
            className="w-full h-11 rounded-lg bg-[#d4a246] hover:bg-[#e5b557] text-[#140e08] font-bold text-sm cursor-pointer"
          >
            {progress.completedLessons.length >= 100
              ? 'استعراض المعبد بحرية'
              : 'الانتقال إلى الحقبة التالية'}
          </button>
          <button
            type="button"
            onClick={onReturnTitle}
            className="w-full h-10 rounded-lg bg-[#1e1610] border border-[#d4a853]/30 text-[#e8d5b3] text-xs font-semibold cursor-pointer"
          >
            العودة إلى بوابة المعبد
          </button>
        </div>
      </div>
    </div>
  );
}
