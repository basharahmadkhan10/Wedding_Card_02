import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { WALIMA_CONFIG } from '../config/walima';
import type { Language } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';
import { generateTeaserCardAssets, type TeaserCardAssets } from '../utils/pdfCard';

interface ShareCardPageProps {
  language: Language;
  onBackToInvitation: () => void;
}

export default function ShareCardPage({ language, onBackToInvitation }: ShareCardPageProps) {
  const copy = TRANSLATIONS[language].share;
  const isUr = language === 'ur';

  const [assets, setAssets] = useState<TeaserCardAssets | null>(null);
  const [isGenerating, setIsGenerating] = useState(true);
  const [copied, setCopied] = useState(false);

  const liveInviteUrl = useMemo(() => {
    if (typeof window === 'undefined') return 'https://walima-invitation.vercel.app';
    return `${window.location.origin}/`;
  }, []);

  useEffect(() => {
    let active = true;
    setIsGenerating(true);

    generateTeaserCardAssets(liveInviteUrl, language)
      .then((res) => {
        if (active) {
          setAssets(res);
          setIsGenerating(false);
        }
      })
      .catch(() => {
        if (active) setIsGenerating(false);
      });

    return () => {
      active = false;
    };
  }, [language, liveInviteUrl]);

  const pdfFileName = `Walima-Invitation-${WALIMA_CONFIG.brideName}-${WALIMA_CONFIG.groomName}.pdf`;
  const pngFileName = `Walima-Teaser-${WALIMA_CONFIG.brideName}-${WALIMA_CONFIG.groomName}.png`;

  const handleDownloadPdf = useCallback(() => {
    if (!assets) return;
    const pdfBuffer = assets.pdfBytes.slice().buffer;
    const blob = new Blob([pdfBuffer], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = pdfFileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }, [assets, pdfFileName]);

  const handleSharePdfDirect = useCallback(async () => {
    if (!assets) return;
    const pdfBuffer = assets.pdfBytes.slice().buffer;
    const pdfFile = new File([pdfBuffer], pdfFileName, { type: 'application/pdf' });

    if (navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
      try {
        await navigator.share({
          files: [pdfFile],
          title: `Walima Ceremony — ${WALIMA_CONFIG.brideName} & ${WALIMA_CONFIG.groomName}`,
          text: `${copy.defaultWhatsappCaption} ${liveInviteUrl}`,
        });
        return;
      } catch {
        // Fall back to download if user cancels or share fails
      }
    }
    handleDownloadPdf();
  }, [assets, copy.defaultWhatsappCaption, handleDownloadPdf, liveInviteUrl, pdfFileName]);

  const handleSendRichWhatsappLink = useCallback(() => {
    const message = `${copy.defaultWhatsappCaption}\n\n${liveInviteUrl}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  }, [copy.defaultWhatsappCaption, liveInviteUrl]);

  const handleDownloadPng = useCallback(() => {
    if (!assets) return;
    const a = document.createElement('a');
    a.href = assets.pngDataUrl;
    a.download = pngFileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }, [assets, pngFileName]);

  const handleCopyCaption = useCallback(async () => {
    const fullText = `${copy.defaultWhatsappCaption}\n${liveInviteUrl}`;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Fallback ignored
    }
  }, [copy.defaultWhatsappCaption, liveInviteUrl]);

  return (
    <main className="relative z-20 mx-auto min-h-[100dvh] w-full max-w-2xl px-4 pt-20 pb-14">
      <button
        type="button"
        onClick={onBackToInvitation}
        className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#d4af6a]/65 bg-[#24122e]/90 px-4 py-2 text-xs font-semibold text-[#fcf5f1] transition hover:bg-[#351a44] cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5 text-[#e8ca8e]" />
        <span className={isUr ? 'font-urdu text-sm leading-none' : ''}>{copy.backToInvite}</span>
      </button>

      <div className="bg-velvet-card rounded-3xl border-2 border-[#d4af6a]/70 p-6 sm:p-8">
        <h1
          dir={isUr ? 'rtl' : 'ltr'}
          className={`text-rosegold-gradient ${
            isUr ? 'font-urdu text-3xl font-bold' : 'font-editorial text-3xl font-semibold'
          }`}
        >
          {copy.pageTitle}
        </h1>
        <p
          dir={isUr ? 'rtl' : 'ltr'}
          className={`mt-2 text-xs sm:text-sm text-[#fcf5f1]/85 ${isUr ? 'font-urdu text-sm' : ''}`}
        >
          {copy.pageSubtitle}
        </p>

        {/* Teaser Privacy Notice */}
        <div
          dir={isUr ? 'rtl' : 'ltr'}
          className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#d4af6a]/45 bg-black/30 p-3.5 text-xs text-[#e8ca8e]"
        >
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#f7e6c4]" />
          <span className={isUr ? 'font-urdu text-sm' : ''}>{copy.teaserNote}</span>
        </div>

        {/* Live 1080x1440 Teaser Preview + Actions */}
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 items-center">
          <div className="mx-auto w-full max-w-[260px] overflow-hidden rounded-2xl border-2 border-[#d4af6a]/75 bg-[#150a1a] shadow-2xl">
            {isGenerating || !assets ? (
              <div className="flex aspect-[3/4] flex-col items-center justify-center p-6 text-center text-xs text-[#fcf5f1]/80">
                <div className="mb-3 h-7 w-7 animate-spin rounded-full border-2 border-[#d4af6a] border-t-transparent" />
                <span className={isUr ? 'font-urdu text-sm' : ''}>{copy.generatingPdf}</span>
              </div>
            ) : (
              <img
                src={assets.pngDataUrl}
                alt="Walima Clickable Teaser Card Preview"
                className="aspect-[3/4] w-full object-cover"
              />
            )}
          </div>

          <div className="flex flex-col gap-3">
            <button
              type="button"
              disabled={!assets}
              onClick={() => void handleSharePdfDirect()}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#e8ca8e]/80 bg-gradient-to-r from-[#2d1538] via-[#4e2961] to-[#351a44] px-5 py-3 text-xs sm:text-sm font-semibold text-[#fcf5f1] shadow-lg transition hover:brightness-110 active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              <MessageCircle className="h-4 w-4" />
              <span className={isUr ? 'font-urdu text-sm leading-none' : ''}>
                {copy.sharePdfWhatsappBtn}
              </span>
            </button>

            <button
              type="button"
              disabled={!assets}
              onClick={handleDownloadPdf}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#d4af6a]/65 bg-[#24122e] px-5 py-3 text-xs sm:text-sm font-semibold text-[#f7e6c4] transition hover:bg-[#351a44] active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              <FileText className="h-4 w-4 text-[#e8ca8e]" />
              <span className={isUr ? 'font-urdu text-sm leading-none' : ''}>
                {copy.downloadPdfBtn}
              </span>
            </button>

            <button
              type="button"
              onClick={handleSendRichWhatsappLink}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#d4af6a]/65 bg-[#24122e] px-5 py-3 text-xs sm:text-sm font-semibold text-[#f7e6c4] transition hover:bg-[#351a44] active:scale-95 cursor-pointer"
            >
              <ExternalLink className="h-4 w-4 text-[#e8ca8e]" />
              <span className={isUr ? 'font-urdu text-sm leading-none' : ''}>
                {copy.sendLinkWhatsappBtn}
              </span>
            </button>

            <button
              type="button"
              disabled={!assets}
              onClick={handleDownloadPng}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#d4af6a]/45 bg-black/25 px-5 py-2.5 text-xs font-semibold text-[#fcf5f1]/90 transition hover:bg-black/40 active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              <ImageIcon className="h-4 w-4 text-[#e8ca8e]" />
              <Download className="h-3.5 w-3.5 text-[#e8ca8e]" />
              <span className={isUr ? 'font-urdu text-sm leading-none' : ''}>
                {copy.downloadPngBtn}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void handleCopyCaption()}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#d4af6a]/45 bg-black/25 px-5 py-2.5 text-xs font-semibold text-[#fcf5f1]/90 transition hover:bg-black/40 active:scale-95 cursor-pointer"
            >
              {copied ? (
                <Check className="h-4 w-4 text-emerald-300" />
              ) : (
                <Copy className="h-4 w-4 text-[#e8ca8e]" />
              )}
              <span className={isUr ? 'font-urdu text-sm leading-none' : ''}>
                {copied ? copy.copiedFeedback : copy.copyCaptionBtn}
              </span>
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
