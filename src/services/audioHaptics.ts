import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { BeadMaterial } from './storage';

type WebkitWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
};

const MIN_CLINK_INTERVAL_MS = 28;
const MIN_HAPTIC_INTERVAL_MS = 24;

class AudioHapticsService {
  private static instance: AudioHapticsService;
  private audioCtx: AudioContext | null = null;
  private lastClinkTimeMs = 0;
  private lastHapticTimeMs = 0;
  private visibilityBound = false;

  private constructor() {
    this.bindVisibilityLifecycle();
  }

  public static getInstance(): AudioHapticsService {
    if (!AudioHapticsService.instance) {
      AudioHapticsService.instance = new AudioHapticsService();
    }
    return AudioHapticsService.instance;
  }

  private bindVisibilityLifecycle(): void {
    if (this.visibilityBound || typeof document === 'undefined') return;
    this.visibilityBound = true;

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) return;
      if (this.audioCtx && this.audioCtx.state === 'running') {
        this.audioCtx.suspend().catch(() => {});
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore speechSynthesis errors
        }
      }
    });
  }

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.audioCtx || this.audioCtx.state === 'closed') {
      const AudioCtx = window.AudioContext || (window as WebkitWindow).webkitAudioContext;
      if (!AudioCtx) return null;
      this.audioCtx = new AudioCtx();
    }

    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }

    return this.audioCtx;
  }

  public playBeadClinkSound(isGoal = false, material: BeadMaterial = 'beige'): void {
    try {
      const nowPerf = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (!isGoal && nowPerf - this.lastClinkTimeMs < MIN_CLINK_INTERVAL_MS) {
        return;
      }
      this.lastClinkTimeMs = nowPerf;

      const ctx = this.getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;

      if (isGoal) {
        const freqs = [329.63, 440, 554.37, 659.25];
        freqs.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const startTime = now + idx * 0.08;

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, startTime);
          gain.gain.setValueAtTime(0.12, startTime);
          gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.6);

          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.onended = () => {
            osc.disconnect();
            gain.disconnect();
          };

          osc.start(startTime);
          osc.stop(startTime + 0.65);
        });
      } else {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = material === 'beige' || material === 'terracotta' ? 'sine' : 'triangle';
        const startFreq = material === 'beige' ? 580 : material === 'terracotta' ? 480 : 750;

        osc.frequency.setValueAtTime(startFreq, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.035);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.onended = () => {
          osc.disconnect();
          gain.disconnect();
        };

        osc.start(now);
        osc.stop(now + 0.04);
      }
    } catch {
      // Ignore Web Audio errors on restricted autoplay contexts
    }
  }

  public async triggerHaptic(isGoalReached = false): Promise<void> {
    const nowPerf = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (!isGoalReached && nowPerf - this.lastHapticTimeMs < MIN_HAPTIC_INTERVAL_MS) {
      return;
    }
    this.lastHapticTimeMs = nowPerf;

    if (Capacitor.isNativePlatform()) {
      try {
        await Haptics.impact({
          style: isGoalReached ? ImpactStyle.Medium : ImpactStyle.Light
        });
        return;
      } catch {
        // Fallback to Web Vibration API if native plugin call fails
      }
    }

    this.triggerWebVibrationFallback(isGoalReached);
  }

  private triggerWebVibrationFallback(isGoalReached: boolean): void {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') return;
    if (typeof navigator.vibrate !== 'function') return;

    try {
      if (isGoalReached) {
        navigator.vibrate([35, 50, 55]);
      } else {
        navigator.vibrate(18);
      }
    } catch {
      // Ignore vibration errors on unsupported browsers (e.g. iOS Safari)
    }
  }

  public speakArabic(text: string): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ar-SA';
      utterance.rate = 0.8;
      window.speechSynthesis.speak(utterance);
    } catch {
      // Ignore speech synthesis errors
    }
  }
}

export const audioHaptics = AudioHapticsService.getInstance();
