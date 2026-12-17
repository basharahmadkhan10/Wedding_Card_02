import { memo, useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  isCrimson: boolean;
}

/**
 * Ambient luxury dust motes in antique gold and subtle mauve shimmer.
 * Throttled to ~30fps, pauses when tab is hidden, and adapts count for low-power devices.
 */
export const AmbientParticlesCanvas = memo(function AmbientParticlesCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let lastDrawTime = 0;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const lowHardware = (navigator.hardwareConcurrency || 4) <= 4;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    resize();

    const baseCount = width < 640 ? 14 : 24;
    const count = lowHardware ? Math.max(10, Math.round(baseCount * 0.7)) : baseCount;
    const particles: Particle[] = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.9 + Math.random() * 2.1,
      vx: (Math.random() - 0.5) * 0.28,
      vy: -(0.18 + Math.random() * 0.36),
      alpha: 0.2 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      isCrimson: idx % 5 === 0,
    }));

    const drawFrame = (time: number, advance: boolean) => {
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        if (advance) {
          p.x += p.vx + Math.sin(time * 0.0007 + p.phase) * 0.14;
          p.y += p.vy;

          if (p.y < -12) {
            p.y = height + 12;
            p.x = Math.random() * width;
          }
          if (p.x < -12) p.x = width + 12;
          if (p.x > width + 12) p.x = -12;
        }

        const twinkle = 0.55 + 0.45 * Math.sin(time * 0.002 + p.phase);
        const alpha = p.alpha * twinkle;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.isCrimson
          ? `rgba(217, 178, 173, ${alpha})`
          : `rgba(247, 230, 196, ${alpha})`;
        ctx.fill();
      }
    };

    if (reduceMotion) {
      drawFrame(0, false);
      window.addEventListener('resize', resize, { passive: true });
      return () => window.removeEventListener('resize', resize);
    }

    const render = (time: number) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      if (time - lastDrawTime >= 32) {
        lastDrawTime = time;
        drawFrame(time, true);
      }
      rafId = requestAnimationFrame(render);
    };

    const handleVisibility = () => {
      if (!document.hidden && rafId === 0) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 opacity-85"
    />
  );
});
