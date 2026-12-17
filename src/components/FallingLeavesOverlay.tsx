import { memo, useEffect, useRef } from 'react';

interface Petal {
  x: number;
  y: number;
  size: number;
  vx: number;
  vy: number;
  rot: number;
  vRot: number;
  tilt: number;
  vTilt: number;
  hueVariant: number;
  opacity: number;
}

const PETAL_COLORS = [
  ['#782352', '#44102e'], // Imperial Jamuni Rose
  ['#9b3364', '#5c183c'], // Mauve Berry
  ['#b85378', '#732948'], // Dusty Rose-Mauve
  ['#5b1a44', '#2e0b22'], // Deep Mulberry Plum
];

/**
 * Rich red Walima rose-petal shower drifting across the hero couple card.
 */
export const FallingLeavesOverlay = memo(function FallingLeavesOverlay() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let isInView = true;
    let width = 0;
    let height = 0;
    let lastDrawTime = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    const lowHardware = (navigator.hardwareConcurrency || 4) <= 4;

    const resize = () => {
      const parent = canvas.parentElement;
      width = parent ? parent.clientWidth : window.innerWidth;
      height = parent ? parent.clientHeight : 640;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const basePetals = width < 480 ? 14 : 18;
    const petalCount = lowHardware ? Math.max(10, Math.round(basePetals * 0.7)) : basePetals;
    const petals: Petal[] = Array.from({ length: petalCount }, () => ({
      x: Math.random() * width,
      y: -Math.random() * height,
      size: 7 + Math.random() * 8.5,
      vx: -0.45 + Math.random() * 0.9,
      vy: 0.75 + Math.random() * 1.15,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.032,
      tilt: Math.random() * Math.PI * 2,
      vTilt: 0.02 + Math.random() * 0.03,
      hueVariant: Math.floor(Math.random() * PETAL_COLORS.length),
      opacity: 0.65 + Math.random() * 0.3,
    }));

    const drawRosePetal = (p: Petal) => {
      const [lightColor, darkColor] = PETAL_COLORS[p.hueVariant];
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, 0.45 + 0.55 * Math.abs(Math.cos(p.tilt)));
      ctx.globalAlpha = p.opacity;

      const s = p.size;
      const grad = ctx.createLinearGradient(-s, -s, s, s);
      grad.addColorStop(0, lightColor);
      grad.addColorStop(1, darkColor);

      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.95, -s * 0.75, s * 1.05, s * 0.45, 0, s);
      ctx.bezierCurveTo(-s * 1.05, s * 0.45, -s * 0.95, -s * 0.75, 0, -s);
      ctx.closePath();

      ctx.fillStyle = grad;
      ctx.fill();

      // Subtle rose-gold rim shimmer on petal edge
      ctx.strokeStyle = 'rgba(250, 224, 212, 0.25)';
      ctx.lineWidth = 0.6;
      ctx.stroke();

      ctx.restore();
    };

    const tick = (time: number) => {
      if (!isInView || document.hidden) {
        rafId = 0;
        return;
      }
      if (time - lastDrawTime >= 32) {
        lastDrawTime = time;
        ctx.clearRect(0, 0, width, height);

        for (const p of petals) {
          p.x += p.vx + Math.sin(time * 0.0014 + p.tilt) * 0.45;
          p.y += p.vy * 1.35;
          p.rot += p.vRot * 1.35;
          p.tilt += p.vTilt * 1.35;

          if (p.y > height + 24) {
            p.y = -20 - Math.random() * 60;
            p.x = Math.random() * width;
          }
          if (p.x < -24) p.x = width + 24;
          if (p.x > width + 24) p.x = -24;

          drawRosePetal(p);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        isInView = visible;
        if (visible && !document.hidden && rafId === 0) {
          rafId = requestAnimationFrame(tick);
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(canvas);

    const handleVisibility = () => {
      if (!document.hidden && isInView && rafId === 0) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 rounded-[inherit]"
    />
  );
});
