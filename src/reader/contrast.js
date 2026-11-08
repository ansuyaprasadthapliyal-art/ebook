/**
 * WCAG 2.1 Contrast Calculation Utilities
 */

export function sRGBtoLinear(c) {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function parseHex(hex) {
  let clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    clean = clean.split('').map(ch => ch + ch).join('');
  }
  return [
    parseInt(clean.substr(0, 2), 16),
    parseInt(clean.substr(2, 2), 16),
    parseInt(clean.substr(4, 2), 16)
  ];
}

export function parseRgba(rgbaStr) {
  const match = rgbaStr.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
  if (!match) return [0, 0, 0, 1];
  return [
    parseInt(match[1], 10),
    parseInt(match[2], 10),
    parseInt(match[3], 10),
    match[4] !== undefined ? parseFloat(match[4]) : 1
  ];
}

export function blendRgbaOverHex(rgbaStr, bgHex) {
  const [fgR, fgG, fgB, alpha] = parseRgba(rgbaStr);
  const [bgR, bgG, bgB] = parseHex(bgHex);
  return [
    Math.round(fgR * alpha + bgR * (1 - alpha)),
    Math.round(fgG * alpha + bgG * (1 - alpha)),
    Math.round(fgB * alpha + bgB * (1 - alpha))
  ];
}

export function getRelativeLuminance(rgb) {
  const [r, g, b] = rgb;
  const rLin = sRGBtoLinear(r / 255);
  const gLin = sRGBtoLinear(g / 255);
  const bLin = sRGBtoLinear(b / 255);
  return 0.2126 * rLin + 0.7152 * gLin + 0.0722 * bLin;
}

export function getContrastRatio(rgb1, rgb2) {
  const l1 = getRelativeLuminance(rgb1);
  const l2 = getRelativeLuminance(rgb2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function getContrastRatioHex(hex1, hex2) {
  return getContrastRatio(parseHex(hex1), parseHex(hex2));
}

export function auditThemeContrast(theme) {
  const bgRgb = parseHex(theme.bg);
  const bodyTextRgb = parseHex(theme.text);
  const mutedTextRgb = parseHex(theme.muted);
  const linkTextRgb = parseHex(theme.link);

  const selectionBgRgb = blendRgbaOverHex(theme.selectionBg, theme.bg);
  const selectionTextRgb = parseHex(theme.selectionText);

  const buttonBgRgb = parseHex(theme.buttonBg);
  const buttonTextRgb = parseHex(theme.buttonText);

  const results = {
    theme: theme.name,
    bodyText: {
      ratio: getContrastRatio(bodyTextRgb, bgRgb),
      pass: getContrastRatio(bodyTextRgb, bgRgb) >= 4.5
    },
    mutedText: {
      ratio: getContrastRatio(mutedTextRgb, bgRgb),
      pass: getContrastRatio(mutedTextRgb, bgRgb) >= 4.5
    },
    linkText: {
      ratio: getContrastRatio(linkTextRgb, bgRgb),
      pass: getContrastRatio(linkTextRgb, bgRgb) >= 4.5
    },
    button: {
      textOnButton: getContrastRatio(buttonTextRgb, buttonBgRgb),
      buttonOnPaper: getContrastRatio(buttonBgRgb, bgRgb),
      pass: getContrastRatio(buttonTextRgb, buttonBgRgb) >= 4.5 && getContrastRatio(buttonBgRgb, bgRgb) >= 3.0
    },
    selection: {
      ratio: getContrastRatio(selectionTextRgb, selectionBgRgb),
      pass: getContrastRatio(selectionTextRgb, selectionBgRgb) >= 4.5
    },
    highlights: {}
  };

  let allHighlightsPass = true;
  for (const [colorName, hl] of Object.entries(theme.highlights || {})) {
    const markBgRgb = blendRgbaOverHex(hl.bg, theme.bg);
    const markTextRgb = parseHex(hl.text);
    const ratio = getContrastRatio(markTextRgb, markBgRgb);
    const pass = ratio >= 4.5;
    if (!pass) allHighlightsPass = false;
    results.highlights[colorName] = { ratio, pass };
  }
  results.allHighlightsPass = allHighlightsPass;
  results.overallPass = results.bodyText.pass && results.mutedText.pass && results.linkText.pass && results.button.pass && results.selection.pass && allHighlightsPass;

  return results;
}
