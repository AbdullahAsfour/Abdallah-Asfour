'use client';

import React from 'react';
import {
  BookOpen,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  Library,
  Pause,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CHARACTERS,
  ERA_THEMES,
  TEMPLE_LAYERS,
  getWisdomRank,
  layerIndexToDepth,
} from '@/lib/egyptology/gameLogic';
import type {
  ActivePanel,
  CameraPreset,
  EgyptologyLesson,
  GameProgressState,
} from '@/lib/egyptology/types';

interface TempleHUDProps {
  lesson: EgyptologyLesson;
  progress: GameProgressState;
  activeLayerIndex: number;
  scrollDepth: number;
  cameraPreset: CameraPreset;
  dockCollapsed: boolean;
  isMuted: boolean;
  voiceStatus: 'idle' | 'loading' | 'playing' | 'fallback' | 'error';
  activePanel: ActivePanel;
  onToggleDock: () => void;
  onSelectLayer: (layerIndex: number) => void;
  onChangeDepthSlider: (depth: number) => void;
  onSelectCameraPreset: (preset: CameraPreset) => void;
  onToggleVoice: () => void;
  onToggleMute: () => void;
  onPause: () => void;
  onOpenPanel: (panel: ActivePanel) => void;
  onStepLesson: (delta: number) => void;
}

const CAMERA_OPTIONS: { id: CameraPreset; label: string }[] = [
  { id: 'cinematic', label: 'سينمائي' },
  { id: 'character', label: 'الشخصية' },
  { id: 'artifact', label: 'التحول' },
  { id: 'aerial', label: 'علوي' },
];

export default function TempleHUD({
  lesson,
  progress,
  activeLayerIndex,
  scrollDepth,
  cameraPreset,
  dockCollapsed,
  isMuted,
  voiceStatus,
  activePanel,
  onToggleDock,
  onSelectLayer,
  onChangeDepthSlider,
  onSelectCameraPreset,
  onToggleVoice,
  onToggleMute,
  onPause,
  onOpenPanel,
  onStepLesson,
}: TempleHUDProps) {
  const era = ERA_THEMES[lesson.eraIndex] ?? ERA_THEMES[0];
  const character = CHARACTERS[lesson.characterId];
  const layer = TEMPLE_LAYERS[activeLayerIndex] ?? TEMPLE_LAYERS[2];
  const rank = getWisdomRank(progress.completedLessons.length);
  const isCompleted = progress.completedLessons.includes(lesson.id);

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-3 sm:p-5">
      {/* TOP PERIMETER CLUSTERS (compact, world-matched obsidian/gold, zero backdrop-blur) */}
      <div className="flex items-start justify-between gap-3 w-full">
        {/* Top-Right (RTL Start): Lesson & Active Time Layer Header */}
        <div className="pointer-events-auto max-w-[66vw] sm:max-w-lg rounded-lg bg-[#120d09]/88 border border-[#d4a853]/30 px-4 py-2.5 shadow-[0_8px_24px_rgba(0,0,0,0.55)]">
          <div className="flex items-center gap-2 text-xs text-[#d6b676] whitespace-nowrap overflow-hidden">
            <span className="font-bold tabular-nums">
              الدرس {lesson.id} / 100
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{era.name}</span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span className="hidden sm:inline tabular-nums text-[#b99c6b]">
              {lesson.yearLabel}
            </span>
          </div>
          <div className="mt-0.5 flex items-center gap-2">
            <span
              className="text-lg leading-none text-[#f2c972]"
              aria-hidden="true"
            >
              {lesson.hieroglyph}
            </span>
            <h2 className="font-serif text-base sm:text-lg font-bold text-[#f6ead3] truncate">
              {lesson.title}
            </h2>
            {isCompleted && (
              <span className="text-xs font-semibold text-[#5ec2b7] whitespace-nowrap shrink-0">
                مكتمل
              </span>
            )}
          </div>
          <div className="mt-1 flex items-center gap-2 text-[11px] sm:text-xs text-[#bfa988]">
            <Compass className="w-3.5 h-3.5 text-[#d4a853] shrink-0" />
            <span className="truncate">
              {layer.name} — {layer.timeStamp}
            </span>
          </div>
        </div>

        {/* Top-Left (RTL End): Wisdom Score & Compact Utility Controls */}
        <div className="pointer-events-auto flex items-center gap-2 shrink-0">
          <div className="hidden md:flex flex-col items-end rounded-lg bg-[#120d09]/88 border border-[#d4a853]/30 px-3.5 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.55)]">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold tabular-nums text-[#f0c264]">
                {Math.round(progress.wisdomPoints)}
              </span>
              <span className="text-[11px] text-[#baa27c]">نقطة حكمة</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-[#c8b596] tabular-nums">
              <span>{rank.title}</span>
              <span aria-hidden="true">·</span>
              <span>{progress.completedLessons.length}/100</span>
            </div>
          </div>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenPanel(activePanel === 'atlas' ? 'none' : 'atlas');
            }}
            aria-label="أطلس الدروس المئة"
            title="أطلس الدروس المئة"
            className={`h-11 px-3 rounded-lg border transition-colors flex items-center gap-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
              activePanel === 'atlas'
                ? 'bg-[#d4a246] text-[#140e08] border-[#f6dc9c]'
                : 'bg-[#120d09]/90 text-[#f0dec0] border-[#d4a853]/35 hover:border-[#e6ba63]'
            }`}
          >
            <Library className="w-4 h-4" />
            <span className="hidden sm:inline">١٠٠ درس</span>
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={isMuted ? 'تشغيل الصوت' : 'كتم الصوت'}
            title={isMuted ? 'تشغيل الصوت [M]' : 'كتم الصوت [M]'}
            className="w-11 h-11 rounded-lg bg-[#120d09]/90 border border-[#d4a853]/35 hover:border-[#e6ba63] text-[#f0dec0] flex items-center justify-center transition-colors cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-[#d87c6a]" /> : <Volume2 className="w-4 h-4 text-[#e8bc62]" />}
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            aria-label="إيقاف مؤقت"
            title="إيقاف مؤقت [P]"
            className="w-11 h-11 rounded-lg bg-[#120d09]/90 border border-[#d4a853]/35 hover:border-[#e6ba63] text-[#f0dec0] flex items-center justify-center transition-colors cursor-pointer"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* UNIFIED COLLAPSIBLE BOTTOM CONTROL DOCK (Zero Center Viewport Occlusion) */}
      <div className="w-full flex flex-col items-center">
        {/* Collapse / Expand Cinema Mode Tab */}
        <button
          type="button"
          tabIndex={-1}
          onClick={(e) => {
            e.currentTarget.blur();
            onToggleDock();
          }}
          aria-expanded={!dockCollapsed}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-4 py-1.5 rounded-t-lg bg-[#140e0a]/92 border border-b-0 border-[#d4a853]/35 text-xs font-semibold text-[#e6c98c] hover:text-[#fff1cf] transition-colors cursor-pointer whitespace-nowrap"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              <span>إظهار لوحة المعبد [H]</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              <span>وضع المشاهدة السينمائية [H]</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="pointer-events-auto w-full max-w-[940px] rounded-xl rounded-t-lg bg-[#120d09]/92 border border-[#d4a853]/35 px-3.5 py-3 shadow-[0_14px_38px_rgba(0,0,0,0.72)] flex flex-col gap-2.5">
            {/* Row 1: Primary Lesson Controls, Narrator Voice, Story & Mind Challenge */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              {/* Lesson Stepper + Narrator Info */}
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => onStepLesson(-1)}
                  disabled={lesson.id <= 1}
                  aria-label="الدرس السابق"
                  className="w-9 h-9 rounded-md bg-[#1d150f] border border-[#d4a853]/30 hover:border-[#e8bd65] disabled:opacity-35 text-[#f2dfb9] flex items-center justify-center cursor-pointer transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onStepLesson(1)}
                  disabled={lesson.id >= 100}
                  aria-label="الدرس التالي"
                  className="w-9 h-9 rounded-md bg-[#1d150f] border border-[#d4a853]/30 hover:border-[#e8bd65] disabled:opacity-35 text-[#f2dfb9] flex items-center justify-center cursor-pointer transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <div className="h-6 w-px bg-[#d4a853]/25 hidden sm:block" />

                <button
                  type="button"
                  onClick={onToggleVoice}
                  className={`h-9 px-3.5 rounded-md border text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap ${
                    voiceStatus === 'playing' || voiceStatus === 'fallback'
                      ? 'bg-[#214542] border-[#5ec2b7] text-[#dffaf6]'
                      : 'bg-[#1c140e] border-[#d4a853]/40 hover:border-[#e8bd65] text-[#f3e1be]'
                  }`}
                >
                  <Volume2 className="w-4 h-4 text-[#e8bd65]" />
                  <span>
                    {voiceStatus === 'loading'
                      ? 'جاري استدعاء الصوت...'
                      : voiceStatus === 'playing' || voiceStatus === 'fallback'
                        ? `إيقاف صوت ${character.name}`
                        : `استمع إلى ${character.name}`}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onOpenPanel(activePanel === 'story' ? 'none' : 'story')
                  }
                  className={`h-9 px-3 rounded-md border text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                    activePanel === 'story'
                      ? 'bg-[#2c2116] border-[#e8bd65] text-[#fff1cf]'
                      : 'bg-[#1c140e] border-[#d4a853]/30 hover:border-[#e8bd65] text-[#dcc7a2]'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>نص الدرس</span>
                </button>
              </div>

              {/* Camera Preset Switcher + Primary Mind Game CTA */}
              <div className="flex items-center gap-2">
                <div
                  className="hidden lg:flex items-center gap-1 p-1 rounded-md bg-[#1b130d] border border-[#d4a853]/20"
                  role="group"
                  aria-label="زوايا الكاميرا"
                >
                  <Camera className="w-3.5 h-3.5 text-[#a9926d] mx-1.5" />
                  {CAMERA_OPTIONS.map((cam) => (
                    <button
                      key={cam.id}
                      type="button"
                      onClick={() => onSelectCameraPreset(cam.id)}
                      className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        cameraPreset === cam.id
                          ? 'bg-[#d4a246] text-[#140e08]'
                          : 'text-[#cbb691] hover:text-[#f6e8cc]'
                      }`}
                    >
                      {cam.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onOpenPanel(activePanel === 'trial' ? 'none' : 'trial')
                  }
                  className="h-9 px-4 rounded-md bg-[#d4a246] hover:bg-[#e5b557] text-[#140e08] font-bold text-xs sm:text-sm flex items-center gap-2 shadow-[0_4px_16px_rgba(212,162,70,0.32)] cursor-pointer transition-colors whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>تحدي العقل</span>
                </button>
              </div>
            </div>

            {/* Row 2: 5-Layer Time Depth Navigation & Scroll Scrubber */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2 border-t border-[#d4a853]/20">
              <div
                className="grid grid-cols-5 gap-1 flex-1"
                role="tablist"
                aria-label="طبقات المعبد الزمنية"
              >
                {TEMPLE_LAYERS.map((l) => {
                  const active = activeLayerIndex === l.index;
                  return (
                    <button
                      key={l.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => onSelectLayer(l.index)}
                      className={`px-2 py-1.5 rounded text-[11px] font-semibold transition-colors cursor-pointer truncate text-center ${
                        active
                          ? 'bg-[#2c2014] text-[#f7d484] border border-[#e3b254]/70'
                          : 'bg-[#19120c] text-[#b49e7b] border border-transparent hover:text-[#ebd8b5]'
                      }`}
                      title={`${l.name} — ${l.subtitle}`}
                    >
                      {l.index + 1}. {l.name.split(' ')[0]} {l.name.split(' ')[1] ?? ''}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 sm:w-40 shrink-0">
                <label
                  htmlFor="temple-depth-range"
                  className="text-[11px] text-[#baa27c] whitespace-nowrap"
                >
                  عمق الزمن
                </label>
                <input
                  id="temple-depth-range"
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(scrollDepth * 100)}
                  onChange={(e) => onChangeDepthSlider(Number(e.target.value) / 100)}
                  aria-label="التحكم في عمق طبقات المعبد"
                  className="w-full accent-[#d4a246] cursor-pointer h-1.5"
                />
                <span className="text-[11px] tabular-nums text-[#e8bc62] w-7 text-left">
                  {Math.round(layerIndexToDepth(activeLayerIndex) * 100)}%
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
