'use client';

import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { CHARACTERS, ERA_THEMES } from '@/lib/egyptology/gameLogic';
import type { EgyptologyLesson } from '@/lib/egyptology/types';

interface MindTrialModalProps {
  lesson: EgyptologyLesson;
  mode: 'trial' | 'story';
  isCompleted: boolean;
  voiceStatus: 'idle' | 'loading' | 'playing' | 'fallback' | 'error';
  onSubmitAnswer: (selectedIndex: number) => {
    isCorrect: boolean;
    pointsEarned: number;
  };
  onToggleVoice: () => void;
  onNextLesson: () => void;
  onSwitchMode: (mode: 'trial' | 'story') => void;
  onClose: () => void;
}

const CHALLENGE_LABELS: Record<EgyptologyLesson['challenge']['type'], string> = {
  riddle: 'لغز الحكمة',
  hieroglyph: 'فك شفرة الهيروغليفية',
  chronology: 'بوصلة الزمن التاريخي',
  logic: 'استنتاج أثري',
};

export default function MindTrialModal({
  lesson,
  mode,
  isCompleted,
  voiceStatus,
  onSubmitAnswer,
  onToggleVoice,
  onNextLesson,
  onSwitchMode,
  onClose,
}: MindTrialModalProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [result, setResult] = useState<{
    isCorrect: boolean;
    pointsEarned: number;
  } | null>(null);
  const [showClue, setShowClue] = useState(false);

  const character = CHARACTERS[lesson.characterId];
  const era = ERA_THEMES[lesson.eraIndex] ?? ERA_THEMES[0];

  const handleChoose = (idx: number) => {
    if (result?.isCorrect) return;
    setSelectedIndex(idx);
    const evalRes = onSubmitAnswer(idx);
    setResult(evalRes);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'trial' ? `تحدي العقل للدرس ${lesson.id}` : `شرح الدرس ${lesson.id}`}
      className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#080504]/70"
    >
      <div className="w-full max-w-2xl max-h-[86vh] overflow-y-auto temple-scroll rounded-xl bg-[#140f0b] border border-[#d4a853]/45 shadow-[0_24px_64px_rgba(0,0,0,0.85)] p-5 sm:p-6 text-[#f5e8cf]">
        {/* Header Row */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#d4a853]/20">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#cca96a]">
              <span className="font-bold tabular-nums">الدرس {lesson.id} من ١٠٠</span>
              <span aria-hidden="true">·</span>
              <span>{era.name}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{lesson.yearLabel}</span>
            </div>
            <h3 className="mt-1 font-serif text-2xl font-bold text-[#fbf0da] flex items-center gap-2.5">
              <span className="text-3xl text-[#f0be5b]" aria-hidden="true">
                {lesson.hieroglyph}
              </span>
              <span>{lesson.title}</span>
            </h3>
            <p className="mt-0.5 text-xs text-[#b79f7d]">
              الرمز المقدس: {lesson.hieroglyphMeaning}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق النافذة"
            className="w-10 h-10 rounded-lg bg-[#1f1711] border border-[#d4a853]/30 hover:border-[#e8bd65] text-[#e8d5b3] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Segmented Switcher (Story vs Mind Game Challenge) */}
        <div className="mt-4 flex items-center justify-between gap-2">
          <div className="inline-flex p-1 rounded-lg bg-[#1d150f] border border-[#d4a853]/25">
            <button
              type="button"
              onClick={() => onSwitchMode('story')}
              className={`px-4 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                mode === 'story'
                  ? 'bg-[#d4a246] text-[#140e08]'
                  : 'text-[#cbb591] hover:text-[#f8ebcf]'
              }`}
            >
              حكاية المعبد ({character.name})
            </button>
            <button
              type="button"
              onClick={() => onSwitchMode('trial')}
              className={`px-4 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                mode === 'trial'
                  ? 'bg-[#d4a246] text-[#140e08]'
                  : 'text-[#cbb591] hover:text-[#f8ebcf]'
              }`}
            >
              {CHALLENGE_LABELS[lesson.challenge.type]}
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleVoice}
            className="h-9 px-3.5 rounded-lg bg-[#1d150f] border border-[#d4a853]/35 hover:border-[#e8bd65] text-xs font-semibold text-[#f3dfb8] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Volume2 className="w-4 h-4 text-[#e8bd65]" />
            <span>
              {voiceStatus === 'loading'
                ? 'جاري التحميل...'
                : voiceStatus === 'playing' || voiceStatus === 'fallback'
                  ? 'إيقاف الراوي'
                  : 'استماع بصوت عميق'}
            </span>
          </button>
        </div>

        {/* STORY MODE */}
        {mode === 'story' ? (
          <div className="mt-5 space-y-5">
            <div className="rounded-lg bg-[#1b140e] border border-[#d4a853]/22 p-5">
              <div className="text-xs font-semibold text-[#e6ba63] mb-2">
                {character.name} — {character.title}
              </div>
              <p className="font-serif text-lg sm:text-xl leading-relaxed text-[#f7ecd7]">
                «{lesson.narration}»
              </p>
            </div>

            <div className="rounded-lg bg-[#17120d] border border-[#d4a853]/18 p-4">
              <div className="text-xs font-semibold text-[#5ec2b7] mb-1">
                حقيقة أثرية موثقة
              </div>
              <p className="text-sm leading-relaxed text-[#d9c7a8]">
                {lesson.secretFact}
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => onSwitchMode('trial')}
                className="px-6 py-2.5 rounded-lg bg-[#d4a246] hover:bg-[#e5b557] text-[#140e08] font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>ابدأ تحدي العقل لهذا الدرس</span>
              </button>
            </div>
          </div>
        ) : (
          /* MIND GAME TRIAL MODE */
          <div className="mt-5 space-y-4">
            <div className="rounded-lg bg-[#1b140e] border border-[#d4a853]/25 p-4">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-semibold text-[#e6ba63]">
                  {CHALLENGE_LABELS[lesson.challenge.type]} · {character.name} يسألك
                </span>
                <button
                  type="button"
                  onClick={() => setShowClue((v) => !v)}
                  className="text-xs text-[#5ec2b7] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>{showClue ? 'إخفاء التلميح' : 'تلميح الحكيم'}</span>
                </button>
              </div>
              <p className="font-serif text-xl font-bold text-[#fbf0da] leading-snug">
                {lesson.challenge.question}
              </p>
              {showClue && (
                <p className="mt-2.5 text-xs text-[#9eddd5] bg-[#122625] border border-[#5ec2b7]/30 rounded-md px-3 py-2">
                  تلميح: {lesson.challenge.clue}
                </p>
              )}
            </div>

            {/* 4 Interactive Choice Buttons */}
            <div className="grid grid-cols-1 gap-2.5">
              {lesson.challenge.options.map((opt, idx) => {
                const isSelected = selectedIndex === idx;
                const isRightOption = idx === lesson.challenge.correctIndex;
                let styleClass =
                  'bg-[#1c150f] border-[#d4a853]/28 hover:border-[#e6ba63] text-[#f1e1c4]';

                if (result) {
                  if (result.isCorrect && isRightOption) {
                    styleClass =
                      'bg-[#13312c] border-[#5ec2b7] text-[#e4fdf9]';
                  } else if (!result.isCorrect && isSelected) {
                    styleClass =
                      'bg-[#381917] border-[#d97768] text-[#fde4df]';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleChoose(idx)}
                    disabled={Boolean(result?.isCorrect)}
                    className={`w-full min-h-[48px] text-right px-4 py-3 rounded-lg border transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${styleClass}`}
                  >
                    <span className="text-sm sm:text-base font-medium leading-snug">
                      {opt}
                    </span>
                    <span className="text-xs font-bold tabular-nums text-[#caa96b] shrink-0">
                      {idx + 1}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Instant Feedback & Unlocked Archaeological Secret */}
            {result && (
              <div
                className={`rounded-lg p-4 border ${
                  result.isCorrect
                    ? 'bg-[#122926] border-[#5ec2b7]/55 text-[#e6faf6]'
                    : 'bg-[#2c1513] border-[#d97768]/55 text-[#fae3df]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2 font-bold text-sm">
                    {result.isCorrect ? (
                      <>
                        <CheckCircle2 className="w-5 h-5 text-[#5ec2b7]" />
                        <span>إجابة حكيمة! فتحت سر هذا الدرس</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-5 h-5 text-[#e68473]" />
                        <span>حاول مرة أخرى — تأمل نص الدرس أو استخدم التلميح</span>
                      </>
                    )}
                  </div>
                  {result.isCorrect && (
                    <span className="text-xs font-bold tabular-nums text-[#f2c86b]">
                      +{result.pointsEarned} نقطة حكمة
                    </span>
                  )}
                </div>

                {result.isCorrect && (
                  <>
                    <p className="text-sm leading-relaxed text-[#d4ede9]">
                      {lesson.challenge.explanation}
                    </p>
                    <p className="mt-2 pt-2 border-t border-[#5ec2b7]/20 text-xs text-[#a5dcd5]">
                      سر أثري مكتشف: {lesson.secretFact}
                    </p>
                  </>
                )}
              </div>
            )}

            {/* Footer Action Row */}
            <div className="flex items-center justify-between gap-3 pt-2">
              <span className="text-xs text-[#a89270]">
                {isCompleted
                  ? 'تم توثيق هذا الدرس في سجل الحكمة الخاص بك'
                  : 'أجب إجابة صحيحة لفتح السر الأثري وتنشيط التحول الذهبي'}
              </span>

              {(result?.isCorrect || isCompleted) && lesson.id < 100 && (
                <button
                  type="button"
                  onClick={onNextLesson}
                  className="px-5 py-2.5 rounded-lg bg-[#d4a246] hover:bg-[#e5b557] text-[#140e08] font-bold text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <span>الدرس التالي ({lesson.id + 1})</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
