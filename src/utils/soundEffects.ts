let audioCtx: AudioContext | null = null;
let soundEnabled = true;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined' || !soundEnabled) return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  volume = 0.08,
  delaySec = 0,
  endFreq?: number
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + durationSec);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

export function setSoundEnabled(enabled: boolean): void {
  soundEnabled = enabled;
  if (enabled) {
    playTap();
  }
}

/** Soft, friendly tap for navigation and switches */
export function playTap(): void {
  playTone(520, 0.055, 'sine', 0.06, 0, 660);
}

/** Warm harmonic chord for level validations, meal logging, and achievements */
export function playSuccess(): void {
  playTone(523.25, 0.14, 'triangle', 0.075, 0);
  playTone(659.25, 0.16, 'triangle', 0.075, 0.07);
  playTone(783.99, 0.24, 'sine', 0.08, 0.14);
}

/** Energetic double chime when completing a workout set */
export function playSetComplete(): void {
  playTone(440, 0.11, 'triangle', 0.08, 0);
  playTone(659.25, 0.18, 'triangle', 0.085, 0.08);
}

/** Gentle metronome tick calibrated to tempo phase (0=eccentric, 1=pause, 2=concentric) */
export function playTempoTick(phase: 0 | 1 | 2): void {
  const freq = phase === 0 ? 330 : phase === 1 ? 440 : 587.33;
  playTone(freq, 0.05, 'sine', 0.055, 0);
}

/** Clear triple chime when rest timer finishes */
export function playTimerDone(): void {
  playTone(880, 0.14, 'sine', 0.08, 0);
  playTone(1046.5, 0.14, 'sine', 0.08, 0.12);
  playTone(1318.5, 0.28, 'sine', 0.09, 0.24);
}

/** Friendly bubble pop for AI Coach chat */
export function playCoachMessage(incoming = false): void {
  if (incoming) {
    playTone(587.33, 0.09, 'sine', 0.065, 0);
    playTone(783.99, 0.14, 'sine', 0.065, 0.07);
  } else {
    playTone(480, 0.07, 'sine', 0.06, 0, 620);
  }
}

/** Gentle alert cue for adjustments or errors */
export function playAlert(): void {
  playTone(392, 0.12, 'triangle', 0.06, 0);
  playTone(311.13, 0.16, 'triangle', 0.06, 0.1);
}
