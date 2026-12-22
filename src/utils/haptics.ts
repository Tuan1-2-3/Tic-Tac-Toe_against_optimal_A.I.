export type HapticPattern = 'move' | 'invalid' | 'win' | 'loss' | 'draw';

const PATTERNS: Record<HapticPattern, number | number[]> = {
  move: 12,
  invalid: [25, 35, 25],
  win: [24, 40, 48],
  loss: [60, 40, 40],
  draw: 22,
};

export function triggerHaptic(pattern: HapticPattern, enabled: boolean): void {
  if (!enabled) return;
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return;
  }
  try {
    navigator.vibrate(PATTERNS[pattern]);
  } catch {
    // Ignore unsupported or blocked vibration calls
  }
}
