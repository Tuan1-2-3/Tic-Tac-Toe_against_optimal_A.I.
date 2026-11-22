export type ParticleShape = 'circle' | 'rect' | 'diamond';

export interface ParticleOrigin {
  x: number;
  y: number;
}

export interface BoardRectLike {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vr: number;
  color: string;
  shape: ParticleShape;
  life: number;
  maxLife: number;
  gravity: number;
  drag: number;
}

const SHAPES: ParticleShape[] = ['circle', 'rect', 'diamond'];

export function getWinningLineOrigins(
  boardRect: BoardRectLike | null,
  winningLine: readonly number[] | null,
  fallbackOrigin: ParticleOrigin
): ParticleOrigin[] {
  if (!boardRect || boardRect.width <= 0 || boardRect.height <= 0) {
    return [fallbackOrigin];
  }

  if (!winningLine || winningLine.length === 0) {
    return [
      {
        x: boardRect.left + boardRect.width / 2,
        y: boardRect.top + boardRect.height / 2,
      },
    ];
  }

  const padding = Math.min(boardRect.width, boardRect.height) * 0.04;
  const innerW = boardRect.width - padding * 2;
  const innerH = boardRect.height - padding * 2;

  return winningLine.map((index) => {
    const row = Math.floor(index / 3);
    const col = index % 3;
    return {
      x: boardRect.left + padding + ((col + 0.5) / 3) * innerW,
      y: boardRect.top + padding + ((row + 0.5) / 3) * innerH,
    };
  });
}

export function createWinParticles(
  origins: ParticleOrigin[],
  colors: string[],
  particlesPerOrigin = 28,
  rng: () => number = Math.random
): Particle[] {
  const palette = colors.length > 0 ? colors : ['#0f766e', '#d9483b', '#2563eb', '#d97706'];
  const particles: Particle[] = [];

  for (const origin of origins) {
    for (let i = 0; i < particlesPerOrigin; i++) {
      const angle = (Math.PI * 2 * i) / particlesPerOrigin + (rng() - 0.5) * 0.35;
      const speed = 170 + rng() * 340;
      const maxLife = 0.85 + rng() * 0.65;
      const shape = SHAPES[Math.floor(rng() * SHAPES.length) % SHAPES.length];

      particles.push({
        x: origin.x + (rng() - 0.5) * 14,
        y: origin.y + (rng() - 0.5) * 14,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (65 + rng() * 90),
        size: 4 + rng() * 5,
        rotation: rng() * Math.PI * 2,
        vr: (rng() - 0.5) * 10,
        color: palette[Math.floor(rng() * palette.length) % palette.length],
        shape,
        life: maxLife,
        maxLife,
        gravity: 460 + rng() * 140,
        drag: 1.8 + rng() * 0.7,
      });
    }
  }

  return particles;
}

export function stepParticles(particles: Particle[], dtSec: number): Particle[] {
  if (dtSec <= 0 || particles.length === 0) return particles;
  const dt = Math.min(dtSec, 0.05);
  const next: Particle[] = [];

  for (const p of particles) {
    const remaining = p.life - dt;
    if (remaining <= 0) continue;

    const dragFactor = Math.exp(-p.drag * dt);
    const vx = p.vx * dragFactor;
    const vy = p.vy * dragFactor + p.gravity * dt;

    next.push({
      ...p,
      x: p.x + vx * dt,
      y: p.y + vy * dt,
      vx,
      vy,
      rotation: p.rotation + p.vr * dt,
      life: remaining,
    });
  }

  return next;
}
