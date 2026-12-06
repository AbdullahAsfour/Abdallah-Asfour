import type { CharacterId } from '../egyptology/types';

export interface VoiceNarrationCallbacks {
  onStart?: () => void;
  onEnd?: () => void;
  onStatus?: (status: 'idle' | 'loading' | 'playing' | 'fallback' | 'error') => void;
}

/**
 * Procedural Pharaonic Temple Soundscape + Gemini TTS Deep Voice Player.
 * Zero external audio files — 100% Web Audio API ambient synthesis + server-side Gemini TTS WAV playback.
 */
export class PharaonicAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientRunning = false;
  private muted = false;

  private audioCache = new Map<string, string>();
  private currentAudioEl: HTMLAudioElement | null = null;
  private currentSourceNode: MediaElementAudioSourceNode | null = null;
  private analyser: AnalyserNode | null = null;
  private freqBins: Uint8Array<ArrayBuffer> | null = null;
  private isSpeakingNow = false;
  private speechAbort = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.72;
      this.masterGain.connect(this.ctx.destination);

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.freqBins = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public startAmbientTemple(): void {
    if (this.ambientRunning) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    this.ambientRunning = true;
    const ambGain = ctx.createGain();
    ambGain.gain.setValueAtTime(0.001, ctx.currentTime);
    ambGain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 2.4);
    ambGain.connect(this.masterGain);
    this.ambientGain = ambGain;

    // 1. Deep resonant stone-chamber drone (Egyptian Hijaz harmonic triad: D2, A2, F#3)
    const freqs = [73.42, 110.0, 146.83, 185.0];
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 260;
    filter.Q.value = 1.6;
    filter.connect(ambGain);

    // Slow breathing filter modulation
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.08;
    lfoGain.gain.value = 95;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      const g = ctx.createGain();
      g.gain.value = idx === 0 ? 0.34 : 0.14 / (idx + 0.5);
      osc.connect(g);
      g.connect(filter);
      osc.start();
    });

    // 2. Soft desert temple wind & subtle brazier crackle (filtered noise buffer)
    const bufferSize = ctx.sampleRate * 3;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.025 * white) / 1.025;
      lastOut = data[i];
      data[i] *= 2.8;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 340;
    windFilter.Q.value = 2.2;

    const windGain = ctx.createGain();
    windGain.gain.value = 0.12;

    noise.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(ambGain);
    noise.start();
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(mute ? 0 : 0.72, this.ctx.currentTime, 0.08);
    }
    if (this.currentAudioEl) {
      this.currentAudioEl.muted = mute;
    }
    if (mute && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public getVoiceEnergy(): number {
    if (!this.isSpeakingNow) return 0;
    if (this.analyser && this.freqBins) {
      this.analyser.getByteFrequencyData(this.freqBins);
      let sum = 0;
      for (let i = 0; i < this.freqBins.length; i++) {
        sum += this.freqBins[i];
      }
      const avg = sum / (this.freqBins.length * 255);
      if (avg > 0.02) return Math.min(1, avg * 2.4);
    }
    // Smooth fallback cadence when Web Speech fallback is active
    return 0.35 + Math.abs(Math.sin(performance.now() * 0.009)) * 0.45;
  }

  public playGateOpen(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;

    // Deep stone pylon rumble
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(58, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 1.5);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(160, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.65);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 1.7);

    // Golden harmonic temple chime
    this.playHarpArpeggio([293.66, 369.99, 440.0, 587.33], 0.14);
  }

  public playLayerTransition(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(196, now);
    osc.frequency.exponentialRampToValueAtTime(293.66, now + 0.35);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.6);
  }

  public playArtifactMorph(): void {
    this.playHarpArpeggio([329.63, 440.0, 554.37, 659.25], 0.08);
  }

  public playCorrectChime(): void {
    // Celebratory Egyptian Hijaz harp flourish
    this.playHarpArpeggio([293.66, 311.13, 369.99, 440.0, 587.33, 739.99], 0.09);
  }

  public playWrongTone(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(155, now);
    osc.frequency.exponentialRampToValueAtTime(102, now + 0.28);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.34);
  }

  private playHarpArpeggio(notes: number[], spacingSec: number): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;

    notes.forEach((freq, i) => {
      const start = now + i * spacingSec;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(0.13, start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, start + 0.9);

      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(start);
      osc.stop(start + 0.95);
    });
  }

  public stopNarration(): void {
    this.speechAbort++;
    this.isSpeakingNow = false;
    if (this.currentAudioEl) {
      this.currentAudioEl.pause();
      this.currentAudioEl.currentTime = 0;
      this.currentAudioEl = null;
    }
    if (this.currentSourceNode) {
      try {
        this.currentSourceNode.disconnect();
      } catch {
        // ignore disconnect errors
      }
      this.currentSourceNode = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  public async speakLesson(
    cacheKey: string,
    text: string,
    characterId: CharacterId,
    callbacks: VoiceNarrationCallbacks = {}
  ): Promise<void> {
    this.stopNarration();
    if (this.muted) {
      callbacks.onStatus?.('idle');
      return;
    }

    const token = ++this.speechAbort;
    callbacks.onStatus?.('loading');

    try {
      let dataUrl = this.audioCache.get(cacheKey);
      if (!dataUrl) {
        const res = await fetch('/api/narrate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, characterId }),
        });

        if (token !== this.speechAbort) return;

        if (!res.ok) {
          throw new Error(`TTS HTTP ${res.status}`);
        }
        const json = (await res.json()) as {
          audioBase64?: string;
          mimeType?: string;
        };
        if (!json.audioBase64) {
          throw new Error('Missing audio payload');
        }
        dataUrl = `data:${json.mimeType || 'audio/wav'};base64,${json.audioBase64}`;
        this.audioCache.set(cacheKey, dataUrl);
      }

      if (token !== this.speechAbort) return;

      const audio = new Audio(dataUrl);
      audio.muted = this.muted;
      this.currentAudioEl = audio;

      // Duck ambient temple music softly while narrator speaks
      const ctx = this.ensureContext();
      if (ctx && this.analyser && this.masterGain) {
        try {
          const src = ctx.createMediaElementSource(audio);
          src.connect(this.analyser);
          this.analyser.connect(this.masterGain);
          this.currentSourceNode = src;
        } catch {
          // Safe fallback if browser restricts media element source
        }
      }
      if (this.ambientGain && this.ctx) {
        this.ambientGain.gain.setTargetAtTime(0.08, this.ctx.currentTime, 0.25);
      }

      audio.onplay = () => {
        if (token !== this.speechAbort) return;
        this.isSpeakingNow = true;
        callbacks.onStatus?.('playing');
        callbacks.onStart?.();
      };
      audio.onended = () => {
        if (token !== this.speechAbort) return;
        this.isSpeakingNow = false;
        if (this.ambientGain && this.ctx) {
          this.ambientGain.gain.setTargetAtTime(0.18, this.ctx.currentTime, 0.35);
        }
        callbacks.onStatus?.('idle');
        callbacks.onEnd?.();
      };
      audio.onerror = () => {
        if (token !== this.speechAbort) return;
        this.isSpeakingNow = false;
        this.speakWithBrowserFallback(text, token, callbacks);
      };

      await audio.play();
    } catch {
      if (token !== this.speechAbort) return;
      this.speakWithBrowserFallback(text, token, callbacks);
    }
  }

  private speakWithBrowserFallback(
    text: string,
    token: number,
    callbacks: VoiceNarrationCallbacks
  ): void {
    if (
      typeof window === 'undefined' ||
      !('speechSynthesis' in window) ||
      this.muted
    ) {
      callbacks.onStatus?.('error');
      callbacks.onEnd?.();
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'ar-EG';
      utter.rate = 0.88;
      utter.pitch = 0.78; // Deep regal register
      const voices = window.speechSynthesis.getVoices();
      const arVoice = voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
      if (arVoice) utter.voice = arVoice;

      utter.onstart = () => {
        if (token !== this.speechAbort) return;
        this.isSpeakingNow = true;
        callbacks.onStatus?.('fallback');
        callbacks.onStart?.();
      };
      utter.onend = () => {
        if (token !== this.speechAbort) return;
        this.isSpeakingNow = false;
        callbacks.onStatus?.('idle');
        callbacks.onEnd?.();
      };
      utter.onerror = () => {
        if (token !== this.speechAbort) return;
        this.isSpeakingNow = false;
        callbacks.onStatus?.('idle');
        callbacks.onEnd?.();
      };
      window.speechSynthesis.speak(utter);
    } catch {
      callbacks.onStatus?.('error');
      callbacks.onEnd?.();
    }
  }

  public dispose(): void {
    this.stopNarration();
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
