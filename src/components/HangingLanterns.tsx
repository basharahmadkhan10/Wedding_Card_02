import { memo } from 'react';

interface LanternSvgProps {
  className?: string;
  height?: number;
}

function LanternSvg({ className = '', height = 118 }: LanternSvgProps) {
  return (
    <svg
      width={Math.round(height * 0.44)}
      height={height}
      viewBox="0 0 64 144"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <line x1="32" y1="0" x2="32" y2="42" stroke="#e8ca8e" strokeWidth="1.5" strokeDasharray="3 2" opacity="0.85" />
      <circle cx="32" cy="44" r="3.5" stroke="#f7e6c4" strokeWidth="1.4" fill="#24122e" />
      <path
        d="M32 47C24 52 19 59 17 67H47C45 59 40 52 32 47Z"
        fill="url(#lanternGold)"
        stroke="#f7e6c4"
        strokeWidth="1.1"
      />
      <path
        d="M17 67L12 96L21 118H43L52 96L47 67H17Z"
        fill="url(#lanternGlow)"
        stroke="#e8ca8e"
        strokeWidth="1.4"
      />
      <path
        d="M32 71C26 76 23 84 23 95C23 103 27 110 32 114C37 110 41 103 41 95C41 84 38 76 32 71Z"
        fill="url(#lanternFlame)"
        opacity="0.92"
      />
      <line x1="32" y1="67" x2="32" y2="118" stroke="#e8ca8e" strokeWidth="1" opacity="0.65" />
      <path d="M24 118L32 132L40 118H24Z" fill="url(#lanternGold)" />
      <circle cx="32" cy="136" r="2.2" fill="#f7e6c4" />
      <defs>
        <linearGradient id="lanternGold" x1="17" y1="47" x2="47" y2="132" gradientUnits="userSpaceOnUse">
          <stop stopColor="#f7e6c4" />
          <stop offset="0.5" stopColor="#d4af6a" />
          <stop offset="1" stopColor="#8d6b34" />
        </linearGradient>
        <radialGradient id="lanternGlow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(32 92) rotate(90) scale(28 22)">
          <stop stopColor="#fcf5f1" stopOpacity="0.95" />
          <stop offset="0.55" stopColor="#d4af6a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#2d1538" stopOpacity="0.92" />
        </radialGradient>
        <radialGradient id="lanternFlame" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(32 92) rotate(90) scale(20 10)">
          <stop stopColor="#fcf5f1" />
          <stop offset="0.5" stopColor="#f7e2b6" />
          <stop offset="1" stopColor="#d4af6a" stopOpacity="0.2" />
        </radialGradient>
      </defs>
    </svg>
  );
}

/**
 * Hanging Islamic lamps anchored symmetrically at the top-left & top-right corners.
 */
export const HangingLanterns = memo(function HangingLanterns() {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-40 h-44 overflow-hidden">
      {/* Top-Left Corner Lamp */}
      <div className="absolute left-1.5 sm:left-4 top-0 animate-lantern-slow opacity-95 drop-shadow-[0_10px_20px_rgba(230,186,138,0.35)]">
        <LanternSvg height={112} />
      </div>

      {/* Secondary Left Inner Accent (desktop/tablet) */}
      <div className="hidden md:block absolute left-16 top-0 animate-lantern-alt opacity-75">
        <LanternSvg height={82} />
      </div>

      {/* Top-Right Corner Lamp */}
      <div className="absolute right-1.5 sm:right-4 top-0 animate-lantern-alt opacity-95 drop-shadow-[0_10px_20px_rgba(230,186,138,0.35)]">
        <LanternSvg height={112} />
      </div>

      {/* Secondary Right Inner Accent (desktop/tablet) */}
      <div className="hidden md:block absolute right-16 top-0 animate-lantern-slow opacity-75">
        <LanternSvg height={82} />
      </div>
    </div>
  );
});
