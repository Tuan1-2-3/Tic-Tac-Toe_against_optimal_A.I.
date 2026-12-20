import { useEffect, useRef, useState } from 'react';
import {
  createWinParticles,
  getWinningLineOrigins,
  stepParticles,
  type Particle,
} from '../game/particles';
import type { BoardTheme } from '../game/types';

interface VictoryParticlesProps {
  burstKey: number;
  boardElement: HTMLElement | null;
  winningLine: readonly number[] | null;
  theme: BoardTheme;
}

function readThemeParticleColors(): string[] {
  if (typeof window === 'undefined') {
    return ['#0f766e', '#d9483b', '#2563eb', '#d97706'];
  }
  const styles = window.getComputedStyle(document.documentElement);
  const candidates = [
    styles.getPropertyValue('--accent-win').trim(),
    styles.getPropertyValue('--mark-x').trim(),
    styles.getPropertyValue('--mark-o').trim(),
    styles.getPropertyValue('--accent-warn').trim(),
  ].filter(Boolean);

  return candidates.length > 0 ? candidates : ['#0f766e', '#d9483b', '#2563eb', '#d97706'];
}

function drawParticle(ctx: CanvasRenderingContext2D, p: Particle): void {
  const progress = Math.max(0, Math.min(1, p.life / p.maxLife));
  const alpha = progress < 0.25 ? progress / 0.25 : 1;
  const scale = 0.65 + 0.35 * progress;
  const size = p.size * scale;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);
  ctx.fillStyle = p.color;

  if (p.shape === 'circle') {
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.55, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.shape === 'rect') {
    ctx.fillRect(-size * 0.75, -size * 0.38, size * 1.5, size * 0.76);
  } else {
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.75);
    ctx.lineTo(size * 0.55, 0);
    ctx.lineTo(0, size * 0.75);
    ctx.lineTo(-size * 0.55, 0);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

export function VictoryParticles({
  burstKey,
  boardElement,
  winningLine,
  theme,
}: VictoryParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);
  const [isActive, setIsActive] = useState(false);

  // Sync canvas backing size with viewport DPR
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };

    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const clearCanvas = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    };

    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    if (burstKey === 0) {
      particlesRef.current = [];
      clearCanvas();
      setIsActive(false);
      return;
    }

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const boardRect = boardElement ? boardElement.getBoundingClientRect() : null;
    const origins = getWinningLineOrigins(boardRect, winningLine, {
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
    });
    const colors = readThemeParticleColors();
    const initialParticles = createWinParticles(origins, colors, 28);

    if (prefersReducedMotion) {
      // Respect reduced motion: render a gentle static celebratory frame briefly, then fade clear
      particlesRef.current = initialParticles;
      clearCanvas();
      for (const p of particlesRef.current) {
        drawParticle(ctx, p);
      }
      setIsActive(true);
      const timer = window.setTimeout(() => {
        particlesRef.current = [];
        clearCanvas();
        setIsActive(false);
      }, 650);
      return () => window.clearTimeout(timer);
    }

    particlesRef.current = initialParticles;
    setIsActive(true);
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      particlesRef.current = stepParticles(particlesRef.current, dt);
      clearCanvas();

      for (const p of particlesRef.current) {
        drawParticle(ctx, p);
      }

      if (particlesRef.current.length > 0) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        setIsActive(false);
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [burstKey, boardElement, winningLine]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="victory-particles"
      data-active={isActive ? 'true' : 'false'}
      data-burst-count={burstKey}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40"
    />
  );
}
