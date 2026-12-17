import { memo, useCallback } from 'react';
import { Music, Volume2, VolumeX } from 'lucide-react';
import type { Language } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';

interface NasheedPlayerProps {
  language: Language;
  isPlaying: boolean;
  isAmbientFallback: boolean;
  onToggle: () => Promise<void>;
}

export const NasheedPlayer = memo(function NasheedPlayer({
  language,
  isPlaying,
  isAmbientFallback,
  onToggle,
}: NasheedPlayerProps) {
  const copy = TRANSLATIONS[language].audio;
  const handleToggle = useCallback(() => {
    void onToggle();
  }, [onToggle]);

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isPlaying ? copy.pauseNasheed : copy.playNasheed}
      className="fixed bottom-5 right-4 sm:right-6 z-50 inline-flex items-center gap-2 rounded-full border border-[#d4af6a]/70 bg-[#24122e]/92 px-3.5 py-2.5 text-xs font-semibold text-[#fcf5f1] shadow-[0_12px_32px_rgba(0,0,0,0.6)] transition-all duration-200 hover:border-[#f7e6c4] hover:bg-[#351a44] active:scale-95 cursor-pointer"
    >
      <span className="relative flex h-6 w-6 items-center justify-center rounded-full border border-[#f7e6c4]/55 bg-gradient-to-br from-[#4e2961] to-[#d4af6a] text-[#fcf5f1]">
        {isPlaying && (
          <span className="absolute inset-0 animate-ping rounded-full bg-[#e6ba8a]/40" />
        )}
        {isPlaying ? (
          isAmbientFallback ? <Music className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />
        ) : (
          <VolumeX className="h-3.5 w-3.5" />
        )}
      </span>
      <span className={language === 'ur' ? 'font-urdu text-sm leading-none pt-0.5' : ''}>
        {isPlaying
          ? isAmbientFallback
            ? copy.ambientMode
            : copy.pauseNasheed
          : copy.playNasheed}
      </span>
    </button>
  );
});
