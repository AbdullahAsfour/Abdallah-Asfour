'use client';

import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';

interface TitleOverlayProps {
  completedCount: number;
  currentLessonId: number;
  onStart: () => void;
}

export default function TitleOverlay({
  completedCount,
  currentLessonId,
  onStart,
}: TitleOverlayProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
      className="fixed inset-0 z-20 flex flex-col items-center justify-between px-6 py-10 pointer-events-none"
      style={{
        background:
          'linear-gradient(to bottom, rgba(10, 7, 5, 0.78) 0%, rgba(10, 7, 5, 0.08) 32%, rgba(10, 7, 5, 0.05) 68%, rgba(10, 7, 5, 0.84) 100%)',
      }}
    >
      {/* Upper calm negative-space bespoke SVG Pharaonic Emblem & Monumental Title Lockup */}
      <div className="flex flex-col items-center text-center mt-2 max-w-2xl">
        <svg
          viewBox="0 0 360 72"
          className="w-64 sm:w-80 h-auto mb-3 drop-shadow-[0_4px_18px_rgba(212,168,83,0.45)]"
          aria-hidden="true"
        >
          {/* Left Winged Sun Feathers */}
          <path
            d="M150 36 C115 26 70 16 14 14 C36 27 64 34 102 38 C64 41 38 45 20 51 C66 50 112 46 150 42 Z"
            fill="#d9a84e"
            fillOpacity="0.92"
          />
          <path
            d="M148 39 C116 34 78 29 36 28 C64 36 98 40 148 42 Z"
            fill="#1f4678"
            fillOpacity="0.88"
          />
          {/* Right Winged Sun Feathers */}
          <path
            d="M210 36 C245 26 290 16 346 14 C324 27 296 34 258 38 C296 41 322 45 340 51 C294 50 248 46 210 42 Z"
            fill="#d9a84e"
            fillOpacity="0.92"
          />
          <path
            d="M212 39 C244 34 282 29 324 28 C296 36 262 40 212 42 Z"
            fill="#1f4678"
            fillOpacity="0.88"
          />
          {/* Twin Uraeus Cobras flanking Solar Disk */}
          <path
            d="M158 36 C152 24 144 22 142 30 C140 38 148 44 156 44"
            fill="none"
            stroke="#f0c76e"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M202 36 C208 24 216 22 218 30 C220 38 212 44 204 44"
            fill="none"
            stroke="#f0c76e"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* Central Radiant Solar Disk & Engraved Ankh */}
          <circle
            cx="180"
            cy="36"
            r="22"
            fill="#1a120b"
            stroke="#e8bc62"
            strokeWidth="2.8"
          />
          <circle cx="180" cy="36" r="16" fill="#d9a03d" />
          <path
            d="M180 24 C176 24 174 28 174 31 C174 34 176.5 36.5 180 38 C183.5 36.5 186 34 186 31 C186 28 184 24 180 24 Z M172 39 L188 39 M180 38 L180 51"
            fill="none"
            stroke="#16100a"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <h1
          className="font-serif text-4xl sm:text-6xl font-bold tracking-wide text-[#f6e7c8] [text-wrap:balance]"
          style={{
            textShadow: '0 4px 28px rgba(0, 0, 0, 0.92), 0 1px 0 rgba(212, 168, 83, 0.45)',
          }}
        >
          معبد الحكمة
        </h1>
        <p
          className="mt-2 text-base sm:text-xl font-semibold text-[#dfb970]"
          style={{ textShadow: '0 2px 14px rgba(0, 0, 0, 0.95)' }}
        >
          أسرار المصريات في ١٠٠ درس عبر طبقات الزمن
        </p>
      </div>

      {/* Lower primary CTA + flat inline control hints leaving center 3D pylon unobstructed */}
      <div className="flex flex-col items-center gap-5 mb-2 pointer-events-auto">
        <button
          type="button"
          data-start="true"
          onClick={(e) => {
            e.currentTarget.blur();
            onStart();
          }}
          className="group inline-flex items-center gap-3 px-9 py-4 rounded-lg bg-[#d4a246] hover:bg-[#e5b557] active:scale-[0.98] text-[#140e08] font-bold text-lg shadow-[0_10px_34px_rgba(212,162,70,0.42)] border border-[#f8df9c]/70 transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f5d07a] whitespace-nowrap"
        >
          <span>
            {completedCount > 0
              ? `متابعة الرحلة · الدرس ${currentLessonId}`
              : 'ابدأ الرحلة عبر الزمن'}
          </span>
          <ArrowLeft className="w-5 h-5 transition-transform duration-150 group-hover:-translate-x-1" />
        </button>

        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#d6c5a7]/90">
          <span>التمرير أو W / S : الغوص في طبقات المعبد</span>
          <span aria-hidden="true">·</span>
          <span>السحب : تدوير الكاميرا السينمائية</span>
          <span aria-hidden="true">·</span>
          <span>Enter : دخول المعبد</span>
        </div>
      </div>
    </motion.div>
  );
}
