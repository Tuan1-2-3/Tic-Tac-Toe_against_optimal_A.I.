let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq: number, durationSec: number, type: OscillatorType, volume: number, delaySec = 0): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const startTime = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + durationSec + 0.02);
  } catch {
    // Ignore audio synthesis errors in restricted environments
  }
}

export function playMoveSound(isPlayer: boolean, muted: boolean): void {
  if (muted) return;
  if (isPlayer) {
    playTone(520, 0.09, 'triangle', 0.08);
  } else {
    playTone(390, 0.1, 'sine', 0.075);
  }
}

export function playWinSound(muted: boolean): void {
  if (muted) return;
  playTone(523.25, 0.14, 'triangle', 0.08, 0);
  playTone(659.25, 0.14, 'triangle', 0.08, 0.08);
  playTone(783.99, 0.24, 'triangle', 0.09, 0.16);
}

export function playDrawSound(muted: boolean): void {
  if (muted) return;
  playTone(440, 0.12, 'sine', 0.06, 0);
  playTone(440, 0.16, 'sine', 0.05, 0.12);
}

export function playLossSound(muted: boolean): void {
  if (muted) return;
  playTone(349.23, 0.14, 'sine', 0.07, 0);
  playTone(293.66, 0.24, 'sine', 0.07, 0.11);
}

export function playBlockedSound(muted: boolean): void {
  if (muted) return;
  playTone(155, 0.07, 'sine', 0.045, 0);
}
