/**
 * Reader Typography & Pagination Metrics Engine
 * Calculates exact character metrics, line wrapping, and responsive stage geometry.
 */
import { state } from '../state.js';

export const DEFAULT_SIZE_SINGLE_PX = 18;
export const DEFAULT_SIZE_DOUBLE_PX = 16;
export const DEFAULT_LINE_SPACING = 1.65;

let _paginationMeasureCanvas = null;

export function getEffectiveSpreadLayout() {
  if (state.readerSettings.spreadMode === 'single') return 'single';
  if (state.readerSettings.spreadMode === 'double') {
    if (typeof window !== 'undefined' && window.innerWidth < 920) return 'single';
    return 'double';
  }
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  if (vw >= 1100 && vw > vh * 1.05) return 'double';
  return 'single';
}

export function measureCharsPerLineForFont(bodyWidthPx, fontSizePx, fontKey) {
  const fontFamilyMap = {
    serif: 'Lora, Georgia, "Times New Roman", serif',
    original: 'Lora, Georgia, "Times New Roman", serif',
    literata: 'Literata, Georgia, serif',
    merriweather: 'Merriweather, Georgia, serif',
    sans: 'Inter, Roboto, -apple-system, sans-serif'
  };
  const cssFontFamily = fontFamilyMap[fontKey] || fontFamilyMap.serif;
  try {
    if (!_paginationMeasureCanvas && typeof document !== 'undefined') {
      _paginationMeasureCanvas = document.createElement('canvas');
    }
    if (_paginationMeasureCanvas) {
      const ctx = _paginationMeasureCanvas.getContext('2d');
      if (ctx) {
        ctx.font = `400 ${fontSizePx}px ${cssFontFamily}`;
        const sample = 'The quick brown fox jumps over the lazy dog; in the quiet library, readers turn pages of history and science.';
        const sampleWidth = ctx.measureText(sample).width;
        if (sampleWidth > 10) {
          const avgCharPx = sampleWidth / sample.length;
          return Math.max(24, Math.floor((bodyWidthPx / avgCharPx) * 0.94));
        }
      }
    }
  } catch (e) {}
  return Math.max(24, Math.floor(bodyWidthPx / (fontSizePx * 0.485)));
}

export function estimateWrappedLines(plainText, charsPerLine, indentExtra = 0) {
  const clean = String(plainText || '').replace(/\s+/g, ' ').trim();
  if (!clean) return 1;
  const words = clean.split(' ');
  let lines = 1;
  let col = Math.max(0, indentExtra);

  for (let i = 0; i < words.length; i++) {
    const wLen = words[i].length;
    if (col === 0) {
      col = wLen;
    } else if (col + 1 + wLen <= charsPerLine) {
      col += 1 + wLen;
    } else {
      if (wLen >= 10 && charsPerLine - col >= 6) {
        const fitNow = charsPerLine - col - 2;
        lines++;
        col = Math.max(2, wLen - fitNow);
      } else {
        lines++;
        col = wLen;
      }
    }
  }
  return Math.max(1, lines);
}

export function splitParagraphToFitLines(rawText, targetLines, charsPerLine, indentExtra = 3) {
  const clean = String(rawText || '').trim();
  const plainText = clean.replace(/<\/?em>/gi, '');
  const fullLines = estimateWrappedLines(plainText, charsPerLine, indentExtra);
  if (fullLines <= targetLines) {
    return [clean, null];
  }

  const targetMaxChars = Math.max(
    24,
    Math.floor(targetLines * charsPerLine - indentExtra - Math.round(charsPerLine * 0.12))
  );
  const searchLimit = Math.min(clean.length - 1, targetMaxChars);
  const minSplit = Math.max(16, Math.floor(searchLimit * 0.58));
  let splitAt = -1;

  for (let i = searchLimit; i >= minSplit; i--) {
    const ch = clean[i];
    const prev = clean[i - 1] || '';
    if (ch === ' ' && (/[.!?]/.test(prev) || (/["”'\u2019]/.test(prev) && /[.!?]/.test(clean[i - 2] || '')))) {
      splitAt = i;
      break;
    }
  }

  if (splitAt === -1) {
    for (let i = searchLimit; i >= minSplit; i--) {
      const ch = clean[i];
      const prev = clean[i - 1] || '';
      if (ch === ' ' && /[,;:—\-]/.test(prev)) {
        splitAt = i;
        break;
      }
    }
  }

  if (splitAt === -1) {
    for (let i = searchLimit; i >= minSplit; i--) {
      if (clean[i] === ' ') {
        splitAt = i;
        break;
      }
    }
  }

  if (splitAt === -1) {
    splitAt = searchLimit;
  }

  const firstPart = clean.slice(0, splitAt).trim();
  const secondPart = clean.slice(splitAt).trim();
  return [firstPart, secondPart || null];
}

export function getUniformPageTypography() {
  const layoutMode = getEffectiveSpreadLayout();
  const viewMode = state.readerSettings.viewMode || 'flowing';
  const vv = typeof window !== 'undefined' ? window.visualViewport : null;
  const vw = Math.max(280, Math.round((vv ? vv.width : (typeof window !== 'undefined' ? window.innerWidth : 1280)) || 1280));
  const vh = Math.max(320, Math.round((vv ? vv.height : (typeof window !== 'undefined' ? window.innerHeight : 800)) || 800));
  const isPhoneViewport = vw < 680;
  const isTabletViewport = vw >= 680 && vw <= 1024;

  const rawLayoutSize = layoutMode === 'single'
    ? (Number(state.readerSettings.sizeSingle) || DEFAULT_SIZE_SINGLE_PX)
    : (Number(state.readerSettings.sizeDouble) || DEFAULT_SIZE_DOUBLE_PX);
  const baseFontSize = Math.max(12, Math.min(32, rawLayoutSize));
  const baseLineHeight = Math.max(1.25, Math.min(2.35, Number(state.readerSettings.line) || DEFAULT_LINE_SPACING));

  let stageW = vw;
  let stageH = vh;
  if (viewMode === 'original') {
    if (layoutMode === 'single') {
      stageW = isPhoneViewport ? Math.min(vw * 0.96, vh * 0.72) : Math.min(vw * 0.92, vh * 0.68);
      stageH = isPhoneViewport ? Math.min(vh * 0.94, (vw * 0.96) / 0.72) : Math.min(vh, (vw * 0.92) / 0.68);
    } else {
      stageW = Math.min(vw * 0.92, vh * 1.36);
      stageH = Math.min(vh, (vw * 0.92) / 1.36);
    }
  }

  const sheetW = layoutMode === 'double' ? (stageW - 1) / 2 : stageW;
  const sheetH = stageH;

  const heightScale = viewMode === 'original' ? Math.min(1, sheetH / Math.max(1, vh)) : 1;
  const phoneFontFactor = (isPhoneViewport && layoutMode === 'single')
    ? Math.max(0.70, Math.min(0.76, vw / 510))
    : (isTabletViewport && layoutMode === 'single' ? 0.84 : 1);
  const fontSizePx = Number((baseFontSize * heightScale * phoneFontFactor).toFixed(2));
  const lineHeight = isPhoneViewport ? Math.min(baseLineHeight, 1.68) : baseLineHeight;
  const paraGapEm = isPhoneViewport ? 0.42 : 0.48;

  let padTop = Math.max(20, Math.min(30, Math.round(sheetH * 0.036)));
  let padBottom = Math.max(14, Math.min(20, Math.round(sheetH * 0.025)));
  let padX = Math.max(26, Math.min(46, Math.round(sheetW * 0.064)));
  let footerH = 22;

  if (viewMode === 'original') {
    padTop = isPhoneViewport ? 16 : 22;
    padBottom = isPhoneViewport ? 12 : 16;
    padX = isPhoneViewport ? 16 : 32;
    footerH = 0;
  } else if (layoutMode === 'single') {
    if (isPhoneViewport) {
      padTop = 18;
      padBottom = 12;
      padX = Math.max(16, Math.round(vw * 0.048));
      footerH = 20;
    } else {
      padTop = 26;
      padBottom = 18;
      padX = Math.max(28, Math.min(72, Math.round(vw * 0.072)));
      footerH = 22;
    }
  }

  const bodyWidthPx = Math.max(160, sheetW - padX * 2);
  const bodyHeightPx = Math.max(160, sheetH - padTop - padBottom - footerH);
  const charsPerLine = measureCharsPerLineForFont(bodyWidthPx, fontSizePx, state.readerSettings.font || 'serif');

  return {
    layoutMode,
    viewMode,
    vw,
    vh,
    sheetW,
    sheetH,
    padTop,
    padBottom,
    padX,
    footerH,
    bodyWidthPx,
    bodyHeightPx,
    fontSizePx,
    lineHeight,
    paraGapEm,
    charsPerLine,
    signature: `v15:${viewMode}:${layoutMode}:${fontSizePx}:${lineHeight}:${state.readerSettings.font || 'serif'}:${Math.round(bodyWidthPx)}x${Math.round(bodyHeightPx)}:${charsPerLine}`
  };
}
