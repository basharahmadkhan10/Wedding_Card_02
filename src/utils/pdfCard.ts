import { PDFDocument, PDFName, PDFString, StandardFonts, rgb } from 'pdf-lib';
import { WALIMA_CONFIG } from '../config/walima';
import type { Language } from '../i18n/translations';
import { TRANSLATIONS } from '../i18n/translations';

export interface TeaserCardAssets {
  jpegBytes: Uint8Array;
  pngDataUrl: string;
  pdfBytes: Uint8Array;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawArchPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  bottomRadius: number,
) {
  const archR = w / 2;
  ctx.beginPath();
  ctx.moveTo(x, y + archR);
  ctx.arc(x + archR, y + archR, archR, Math.PI, 0, false);
  ctx.lineTo(x + w, y + h - bottomRadius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - bottomRadius, y + h);
  ctx.lineTo(x + bottomRadius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - bottomRadius);
  ctx.closePath();
}

/**
 * Generates the 1080x1440 Teaser Luxury Arch Card (PNG/JPEG) and wraps it in a
 * clickable PDF with indirect /Subtype /Link URI annotations over the button,
 * printed URL, and upper card area.
 *
 * TEASER PRIVACY RULE: Intentionally hides Date, Ceremony Time, Dinner Time, and Venue.
 */
export async function generateTeaserCardAssets(
  inviteUrl: string,
  language: Language,
): Promise<TeaserCardAssets> {
  const W = 1080;
  const H = 1440;
  const copy = TRANSLATIONS[language].share;

  // Ensure Google Fonts are settled before drawing canvas text
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  // 1. Imperial Jamuni Plum & Antique Gold Backdrop
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, '#150a1a');
  bgGrad.addColorStop(0.45, '#24122e');
  bgGrad.addColorStop(1, '#140919');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle Mauve-Gold Radial Glow
  const glow = ctx.createRadialGradient(W / 2, 420, 40, W / 2, 420, 600);
  glow.addColorStop(0, 'rgba(212, 175, 106, 0.22)');
  glow.addColorStop(1, 'rgba(212, 175, 106, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // 2. Blush-Cream Arch Inner Card (#fcf5f1 -> #f3e3dc -> #e7cdc4) with Golden Border
  const cardX = 64;
  const cardY = 64;
  const cardW = W - 128;
  const cardH = H - 128;

  ctx.save();
  drawArchPath(ctx, cardX, cardY, cardW, cardH, 44);
  const creamGrad = ctx.createLinearGradient(0, cardY, 0, cardY + cardH);
  creamGrad.addColorStop(0, '#fcf5f1');
  creamGrad.addColorStop(0.55, '#f3e3dc');
  creamGrad.addColorStop(1, '#e7cdc4');
  ctx.fillStyle = creamGrad;
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#d4af6a';
  ctx.stroke();
  ctx.restore();

  // Inner golden arch hairline
  ctx.save();
  drawArchPath(ctx, cardX + 22, cardY + 22, cardW - 44, cardH - 44, 34);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.65)';
  ctx.stroke();
  ctx.restore();

  // 3. Bismillah Calligraphy
  ctx.textAlign = 'center';
  ctx.fillStyle = '#4b2140';
  ctx.font = '600 44px "Amiri", Georgia, serif';
  ctx.fillText('بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِیْمِ', W / 2, 188);

  // 4. Header ("YOU ARE INVITED WITH FAMILY")
  ctx.fillStyle = '#351a44';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(copy.cardHeader.toUpperCase(), W / 2, 250);

  // 5. Couple Artwork Framed in Dusty Mauve Dome with Golden Border
  const domeW = 350;
  const domeH = 440;
  const domeX = (W - domeW) / 2;
  const domeY = 290;

  ctx.save();
  drawArchPath(ctx, domeX, domeY, domeW, domeH, 32);
  const domeGrad = ctx.createLinearGradient(domeX, domeY, domeX, domeY + domeH);
  domeGrad.addColorStop(0, '#ecd2ce');
  domeGrad.addColorStop(1, '#d9b2ad');
  ctx.fillStyle = domeGrad;
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#d4af6a';
  ctx.stroke();
  ctx.clip();

  try {
    const coupleImg = await loadImage(WALIMA_CONFIG.coupleImageJpg);
    const scale = Math.min(domeW / coupleImg.width, domeH / coupleImg.height);
    const drawW = coupleImg.width * scale;
    const drawH = coupleImg.height * scale;
    ctx.drawImage(
      coupleImg,
      domeX + (domeW - drawW) / 2,
      domeY + (domeH - drawH) / 2,
      drawW,
      drawH,
    );
  } catch {
    // Graceful monogram crest fallback if image fails
    ctx.fillStyle = '#7a3f30';
    ctx.font = '600 96px "Cormorant Garamond", serif';
    ctx.fillText(
      `${WALIMA_CONFIG.monogramLeft} & ${WALIMA_CONFIG.monogramRight}`,
      W / 2,
      domeY + 240,
    );
  }

  // Subtle white glass sheen over dome
  const glassSheen = ctx.createLinearGradient(domeX, domeY, domeX + domeW, domeY + domeH);
  glassSheen.addColorStop(0, 'rgba(255,255,255,0.34)');
  glassSheen.addColorStop(0.5, 'rgba(255,255,255,0.03)');
  glassSheen.addColorStop(1, 'rgba(255,255,255,0.22)');
  ctx.fillStyle = glassSheen;
  ctx.fillRect(domeX, domeY, domeW, domeH);
  ctx.restore();

  // 6. Bride & Groom Names (Rumana & Zakaullah)
  const nameGrad = ctx.createLinearGradient(220, 790, 860, 890);
  nameGrad.addColorStop(0, '#4b2140');
  nameGrad.addColorStop(0.45, '#7a3b5c');
  nameGrad.addColorStop(1, '#592647');
  ctx.fillStyle = nameGrad;
  ctx.font = '400 108px "Great Vibes", Georgia, cursive';
  ctx.fillText(`${WALIMA_CONFIG.brideName} & ${WALIMA_CONFIG.groomName}`, W / 2, 855);

  // 7. Walima Ceremony Pill
  drawRoundedRectPath(ctx, W / 2 - 185, 892, 370, 56, 28);
  ctx.fillStyle = '#2d1538';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#d4af6a';
  ctx.stroke();

  ctx.fillStyle = '#f7e6c4';
  ctx.font = '600 23px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('WALIMA CEREMONY', W / 2, 928);

  // 8. Teaser Line (NO Date, Time, or Venue!)
  ctx.fillStyle = '#592647';
  ctx.font = 'italic 600 32px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Tap below to reveal Date, Venue Map & Full Details', W / 2, 1020);

  // 9. Strong CTA Button (Canvas Coordinates: x=170..910, y=1075..1175)
  const btnX = 170;
  const btnY = 1075;
  const btnW = 740;
  const btnH = 100;

  drawRoundedRectPath(ctx, btnX, btnY, btnW, btnH, 50);
  const btnGrad = ctx.createLinearGradient(btnX, btnY, btnX + btnW, btnY);
  btnGrad.addColorStop(0, '#2d1538');
  btnGrad.addColorStop(0.5, '#4e2961');
  btnGrad.addColorStop(1, '#351a44');
  ctx.fillStyle = btnGrad;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#d4af6a';
  ctx.stroke();

  ctx.fillStyle = '#fff6ef';
  ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Open Invitation, Timing & Venue →', W / 2, btnY + 61);

  // PNG Data URL for preview & PNG download
  const pngDataUrl = canvas.toDataURL('image/png');

  // JPEG bytes for lightweight clickable PDF
  const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.92);
  const jpegBase64 = jpegDataUrl.split(',')[1];
  const binaryString = atob(jpegBase64);
  const jpegBytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i += 1) {
    jpegBytes[i] = binaryString.charCodeAt(i);
  }

  // 10. Build Clickable PDF using pdf-lib (540x720 pt = 0.5x of 1080x1440 px)
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(`Walima Ceremony — ${WALIMA_CONFIG.brideName} & ${WALIMA_CONFIG.groomName}`);
  pdfDoc.setSubject('Interactive Digital Walima Invitation');

  const pageW = 540;
  const pageH = 720;
  const page = pdfDoc.addPage([pageW, pageH]);
  const embeddedJpg = await pdfDoc.embedJpg(jpegBytes);
  page.drawImage(embeddedJpg, { x: 0, y: 0, width: pageW, height: pageH });

  // Print selectable live website URL underneath the button in Helvetica Bold
  const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const displayUrl = inviteUrl.replace(/\/share.*$/, '');
  const urlFontSize = displayUrl.length > 48 ? 10.5 : 12.5;
  const textWidth = helveticaBold.widthOfTextAtSize(displayUrl, urlFontSize);
  const urlX = (pageW - textWidth) / 2;
  const urlY = 98; // In PDF coordinates (origin bottom-left), underneath button (button bottom is ~132)

  page.drawText(displayUrl, {
    x: urlX,
    y: urlY,
    size: urlFontSize,
    font: helveticaBold,
    color: rgb(0.43, 0.21, 0.16),
  });

  // Register indirect /Subtype /Link URI annotations so iOS QuickLook, Android Drive, Chrome & Adobe open the URL
  const createUriAnnot = (rect: [number, number, number, number]) => {
    const annotDict = pdfDoc.context.obj({
      Type: 'Annot',
      Subtype: 'Link',
      Rect: rect,
      Border: [0, 0, 0],
      A: {
        Type: 'Action',
        S: 'URI',
        URI: PDFString.of(displayUrl),
      },
    });
    return pdfDoc.context.register(annotDict);
  };

  // Convert canvas Y (top-down 1440) -> PDF Y (bottom-up 720) with 0.5 scale: pdfY = 720 - canvasY * 0.5
  const btnAnnot = createUriAnnot([85, 132, 455, 184]); // CTA Button rect
  const urlAnnot = createUriAnnot([Math.max(40, urlX - 18), urlY - 10, Math.min(pageW - 40, urlX + textWidth + 18), urlY + 20]); // Printed URL rect
  const upperCardAnnot = createUriAnnot([40, 210, 500, 680]); // Upper arch card area

  page.node.set(
    PDFName.of('Annots'),
    pdfDoc.context.obj([btnAnnot, urlAnnot, upperCardAnnot]),
  );

  const pdfBytes = await pdfDoc.save();
  return { jpegBytes, pngDataUrl, pdfBytes };
}
