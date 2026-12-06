'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import {
  INITIAL_PROGRESS,
  clampLessonId,
  clampScrollDepth,
  depthToLayerIndex,
  evaluateAnswer,
  layerIndexToDepth,
  parseSavedProgress,
} from '@/lib/egyptology/gameLogic';
import { getLessonById } from '@/lib/egyptology/lessons';
import type {
  ActivePanel,
  CameraPreset,
  GameProgressState,
  GameShellState,
} from '@/lib/egyptology/types';
import { PharaonicAudioEngine } from '@/lib/audio/pharaonicAudio';
import {
  createTempleScene,
  type TempleSceneHandle,
} from '@/lib/three/templeScene';
import LessonAtlasModal from './LessonAtlasModal';
import MindTrialModal from './MindTrialModal';
import StatusModals from './StatusModals';
import TempleHUD from './TempleHUD';
import TitleOverlay from './TitleOverlay';

const STORAGE_KEY = 'temple_of_wisdom_egyptology_v1';

export default function TempleExperience() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<TempleSceneHandle | null>(null);
  const audioRef = useRef<PharaonicAudioEngine | null>(null);

  const [shellState, setShellState] = useState<GameShellState>('title');
  const [progress, setProgress] = useState<GameProgressState>(INITIAL_PROGRESS);
  const [scrollDepth, setScrollDepth] = useState<number>(0.5);
  const [activeLayerIndex, setActiveLayerIndex] = useState<number>(2);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('cinematic');
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [activePanel, setActivePanel] = useState<ActivePanel>('none');
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [voiceStatus, setVoiceStatus] = useState<
    'idle' | 'loading' | 'playing' | 'fallback' | 'error'
  >('idle');
  const [completedEraIndex, setCompletedEraIndex] = useState<number | null>(null);
  const [hydrated, setHydrated] = useState<boolean>(false);

  const activeLesson = getLessonById(progress.currentLessonId);

  // Sync shell state to document.body.dataset.state immediately
  useEffect(() => {
    document.body.dataset.state = shellState;
  }, [shellState]);

  // Load saved progress and honor ?autostart=1 once on mount via scheduled microtask
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const auto = params.get('autostart') === '1';
    document.body.dataset.state = auto ? 'playing' : 'title';

    const timer = window.setTimeout(() => {
      const saved = parseSavedProgress(window.localStorage.getItem(STORAGE_KEY));
      const initialLesson = getLessonById(saved.currentLessonId);
      const startDepth = layerIndexToDepth(initialLesson.layerIndex);
      setProgress(saved);
      setScrollDepth(startDepth);
      setActiveLayerIndex(initialLesson.layerIndex);
      if (auto) {
        setShellState('playing');
        sceneRef.current?.setTargetDepth(startDepth, true);
        sceneRef.current?.setShellState('playing', true);
      }
      setHydrated(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  // Persist progress changes cleanly
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota issues
    }
  }, [progress, hydrated]);

  // Mount Three.js WebGL scene & Pharaonic Audio engine ONCE (isolated sibling container)
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const audio = new PharaonicAudioEngine();
    audioRef.current = audio;

    const scene = createTempleScene({
      container: mount,
      getAudioEnergy: () => audio.getVoiceEnergy(),
      onDepthChange: (depth, layerIdx) => {
        setScrollDepth(depth);
        setActiveLayerIndex(layerIdx);
      },
    });
    sceneRef.current = scene;

    // Apply initial autostart if already active
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      scene.setTargetDepth(0.5, true);
      scene.setShellState('playing', true);
    }

    return () => {
      scene.dispose();
      sceneRef.current = null;
      audio.dispose();
      audioRef.current = null;
    };
  }, []);

  // Push shellState changes to 3D scene after hydration
  useEffect(() => {
    if (!hydrated) return;
    sceneRef.current?.setShellState(shellState);
    if (shellState !== 'playing') {
      audioRef.current?.stopNarration();
      sceneRef.current?.setSpeaking(false);
    }
  }, [shellState, hydrated]);

  // Push active lesson Era, 4D Character, and Morphing Artifact to 3D scene
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    scene.setEraIndex(activeLesson.eraIndex);
    scene.setCharacter(activeLesson.characterId);
    scene.setArtifact(activeLesson.artifactShape);
  }, [activeLesson.eraIndex, activeLesson.characterId, activeLesson.artifactShape]);

  const handleStart = useCallback(() => {
    document.body.dataset.state = 'playing';
    setShellState('playing');
    setActivePanel('none');
    const targetLayerDepth = layerIndexToDepth(activeLesson.layerIndex);
    setScrollDepth(targetLayerDepth);
    setActiveLayerIndex(activeLesson.layerIndex);
    sceneRef.current?.triggerGateOpening();
    sceneRef.current?.setShellState('playing');
    sceneRef.current?.setTargetDepth(targetLayerDepth);

    audioRef.current?.startAmbientTemple();
    audioRef.current?.playGateOpen();
  }, [activeLesson.layerIndex]);

  const handleSelectLayer = useCallback((layerIndex: number) => {
    const depth = layerIndexToDepth(layerIndex);
    setActiveLayerIndex(layerIndex);
    setScrollDepth(depth);
    setCameraPreset('cinematic');
    sceneRef.current?.setTargetDepth(depth);
    audioRef.current?.playLayerTransition();
  }, []);

  const handleChangeDepthSlider = useCallback((depth: number) => {
    const clamped = clampScrollDepth(depth);
    setScrollDepth(clamped);
    setActiveLayerIndex(depthToLayerIndex(clamped));
    setCameraPreset('cinematic');
    sceneRef.current?.setTargetDepth(clamped);
  }, []);

  const handleSelectCameraPreset = useCallback((preset: CameraPreset) => {
    setCameraPreset(preset);
    sceneRef.current?.setCameraPreset(preset);
    audioRef.current?.playLayerTransition();
  }, []);

  const handleToggleVoice = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.startAmbientTemple();

    if (
      voiceStatus === 'playing' ||
      voiceStatus === 'fallback' ||
      voiceStatus === 'loading'
    ) {
      audio.stopNarration();
      sceneRef.current?.setSpeaking(false);
      setVoiceStatus('idle');
      return;
    }

    const script = `${activeLesson.title}. ${activeLesson.narration}`;
    void audio.speakLesson(
      `lesson_${activeLesson.id}_${activeLesson.characterId}`,
      script,
      activeLesson.characterId,
      {
        onStart: () => {
          sceneRef.current?.setSpeaking(true);
        },
        onEnd: () => {
          sceneRef.current?.setSpeaking(false);
        },
        onStatus: (s) => {
          setVoiceStatus(s);
          if (s === 'idle' || s === 'error') {
            sceneRef.current?.setSpeaking(false);
          }
        },
      }
    );
  }, [activeLesson, voiceStatus]);

  const handleSelectLesson = useCallback((lessonId: number) => {
    const nextId = clampLessonId(lessonId);
    const nextLesson = getLessonById(nextId);

    audioRef.current?.stopNarration();
    sceneRef.current?.setSpeaking(false);
    setVoiceStatus('idle');

    setProgress((prev) => ({
      ...prev,
      currentLessonId: nextId,
    }));

    const depth = layerIndexToDepth(nextLesson.layerIndex);
    setScrollDepth(depth);
    setActiveLayerIndex(nextLesson.layerIndex);
    setCameraPreset('cinematic');
    sceneRef.current?.setTargetDepth(depth);
    audioRef.current?.playArtifactMorph();
    setActivePanel('none');
  }, []);

  const handleStepLesson = useCallback(
    (delta: number) => {
      handleSelectLesson(progress.currentLessonId + delta);
    },
    [progress.currentLessonId, handleSelectLesson]
  );

  const handleSubmitAnswer = useCallback(
    (selectedIndex: number) => {
      const outcome = evaluateAnswer(
        progress,
        activeLesson.id,
        selectedIndex,
        activeLesson.challenge.correctIndex
      );
      setProgress(outcome.nextState);

      if (outcome.isCorrect) {
        sceneRef.current?.triggerCelebration();
        audioRef.current?.playCorrectChime();
        if (outcome.eraJustCompleted) {
          setCompletedEraIndex(activeLesson.eraIndex);
          window.setTimeout(() => {
            setActivePanel('none');
            document.body.dataset.state = 'gameover';
            setShellState('gameover');
          }, 850);
        }
      } else {
        audioRef.current?.playWrongTone();
      }

      return {
        isCorrect: outcome.isCorrect,
        pointsEarned: outcome.pointsEarned,
      };
    },
    [progress, activeLesson]
  );

  const handleToggleMute = useCallback(() => {
    const next = !isMuted;
    setIsMuted(next);
    audioRef.current?.setMuted(next);
    if (next) {
      sceneRef.current?.setSpeaking(false);
      setVoiceStatus('idle');
    }
  }, [isMuted]);

  const handlePause = useCallback(() => {
    audioRef.current?.stopNarration();
    setVoiceStatus('idle');
    document.body.dataset.state = 'paused';
    setShellState('paused');
  }, []);

  const handleResume = useCallback(() => {
    document.body.dataset.state = 'playing';
    setShellState('playing');
  }, []);

  const handleReturnTitle = useCallback(() => {
    audioRef.current?.stopNarration();
    setVoiceStatus('idle');
    setActivePanel('none');
    document.body.dataset.state = 'title';
    setShellState('title');
  }, []);

  const handleRestartProgress = useCallback(() => {
    setProgress(INITIAL_PROGRESS);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    const first = getLessonById(1);
    const depth = layerIndexToDepth(first.layerIndex);
    setScrollDepth(depth);
    setActiveLayerIndex(first.layerIndex);
    sceneRef.current?.setTargetDepth(depth);
    setActivePanel('none');
    document.body.dataset.state = 'playing';
    setShellState('playing');
  }, []);

  const handleContinueNextEra = useCallback(() => {
    const nextId = clampLessonId(activeLesson.id + 1);
    setProgress((prev) => ({ ...prev, currentLessonId: nextId }));
    setCompletedEraIndex(null);
    document.body.dataset.state = 'playing';
    setShellState('playing');
  }, [activeLesson.id]);

  // Global keyboard shortcuts (Enter/Space on Title, P/Escape pause, M mute, H Zen Mode)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        if (e.code === 'Escape' && activePanel !== 'none') {
          setActivePanel('none');
        }
        return;
      }

      if (shellState === 'title') {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          handleStart();
        }
        return;
      }

      if (e.code === 'Escape') {
        if (activePanel !== 'none') {
          setActivePanel('none');
        } else if (shellState === 'playing') {
          handlePause();
        } else if (shellState === 'paused') {
          handleResume();
        }
        return;
      }

      if (e.code === 'KeyP') {
        if (shellState === 'playing') handlePause();
        else if (shellState === 'paused') handleResume();
        return;
      }

      if (shellState === 'playing') {
        if (e.code === 'KeyM') {
          handleToggleMute();
        } else if (e.code === 'KeyH') {
          setDockCollapsed((v) => !v);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    shellState,
    activePanel,
    handleStart,
    handlePause,
    handleResume,
    handleToggleMute,
  ]);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#0b0806]">
      {/* Isolated Full-Bleed WebGL Canvas Container (never torn down by React HUD updates) */}
      <div
        ref={canvasMountRef}
        data-testid="temple-webgl-canvas"
        className="fixed inset-0 w-full h-full z-0"
      />

      {/* Title Screen Overlay */}
      <AnimatePresence>
        {shellState === 'title' && (
          <TitleOverlay
            completedCount={progress.completedLessons.length}
            currentLessonId={progress.currentLessonId}
            onStart={handleStart}
          />
        )}
      </AnimatePresence>

      {/* Active Playing HUD + Collapsible Bottom Dock */}
      {shellState === 'playing' && (
        <TempleHUD
          lesson={activeLesson}
          progress={progress}
          activeLayerIndex={activeLayerIndex}
          scrollDepth={scrollDepth}
          cameraPreset={cameraPreset}
          dockCollapsed={dockCollapsed}
          isMuted={isMuted}
          voiceStatus={voiceStatus}
          activePanel={activePanel}
          onToggleDock={() => setDockCollapsed((v) => !v)}
          onSelectLayer={handleSelectLayer}
          onChangeDepthSlider={handleChangeDepthSlider}
          onSelectCameraPreset={handleSelectCameraPreset}
          onToggleVoice={handleToggleVoice}
          onToggleMute={handleToggleMute}
          onPause={handlePause}
          onOpenPanel={setActivePanel}
          onStepLesson={handleStepLesson}
        />
      )}

      {/* Mind Game Trial / Lesson Story Modal */}
      {shellState === 'playing' &&
        (activePanel === 'trial' || activePanel === 'story') && (
          <MindTrialModal
            key={activeLesson.id}
            lesson={activeLesson}
            mode={activePanel}
            isCompleted={progress.completedLessons.includes(activeLesson.id)}
            voiceStatus={voiceStatus}
            onSubmitAnswer={handleSubmitAnswer}
            onToggleVoice={handleToggleVoice}
            onNextLesson={() => handleSelectLesson(activeLesson.id + 1)}
            onSwitchMode={(m) => setActivePanel(m)}
            onClose={() => setActivePanel('none')}
          />
        )}

      {/* 100-Lesson Interactive Atlas Drawer */}
      {shellState === 'playing' && activePanel === 'atlas' && (
        <LessonAtlasModal
          progress={progress}
          onSelectLesson={handleSelectLesson}
          onClose={() => setActivePanel('none')}
        />
      )}

      {/* Pause & Era Mastery Status Modals */}
      <StatusModals
        shellState={shellState}
        progress={progress}
        completedEraIndex={completedEraIndex}
        onResume={handleResume}
        onRestartProgress={handleRestartProgress}
        onReturnTitle={handleReturnTitle}
        onContinueNextEra={handleContinueNextEra}
      />
    </main>
  );
}
