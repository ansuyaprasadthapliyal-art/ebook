/**
 * Suite 7: Comprehensive Website Theme x Reader Theme Isolation & WCAG AA Contrast Test
 * Tests every website theme x every reader theme in both Legacy (?reader=old) and New (?reader=new) reader engines.
 * Asserts:
 *  1. Computed colors of page background/text, top/bottom bars, Aa panel, TOC/search drawer,
 *     selection toolbar, and Quote Studio NEVER change when the website theme changes.
 *  2. Every reader theme meets WCAG AA contrast (>= 4.5:1) for page text, muted headers/folios,
 *     bars, panels, and buttons.
 */

const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const PREVIEW_URL = process.env.PREVIEW_URL || 'http://127.0.0.1:4173';
const SCREENSHOT_DIR = path.join(__dirname, '..', 'artifacts', 'theme-isolation');
const ARTIFACT_SCREENSHOT_DIR = 'C:\\Users\\story\\.gemini\\antigravity\\brain\\b8ab47b8-5fda-4e93-8283-706c0c128dcc\\screenshots';

function parseRgb(rgbStr) {
  if (!rgbStr) return { r: 0, g: 0, b: 0, a: 1 };
  const m = rgbStr.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)/i);
  if (!m) return { r: 0, g: 0, b: 0, a: 1 };
  return {
    r: Number(m[1]),
    g: Number(m[2]),
    b: Number(m[3]),
    a: m[4] !== undefined ? Number(m[4]) : 1
  };
}

function blendOver(fg, bg) {
  const a = fg.a;
  return {
    r: Math.round(fg.r * a + bg.r * (1 - a)),
    g: Math.round(fg.g * a + bg.g * (1 - a)),
    b: Math.round(fg.b * a + bg.b * (1 - a)),
    a: 1
  };
}

function relativeLuminance({ r, g, b }) {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function contrastRatio(c1, c2) {
  const l1 = relativeLuminance(c1);
  const l2 = relativeLuminance(c2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

(async () => {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  fs.mkdirSync(ARTIFACT_SCREENSHOT_DIR, { recursive: true });

  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true
  });

  const engines = [
    { name: 'legacy', query: '?reader=old' },
    { name: 'new', query: '?reader=new' }
  ];

  let totalPairsTested = 0;
  let totalLeakFailures = 0;
  let totalContrastFailures = 0;
  const leakDetails = [];
  const contrastDetails = [];

  for (const engine of engines) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();

    await page.goto(`${PREVIEW_URL}/${engine.query}`, { waitUntil: 'networkidle' });

    // Skip intro if present
    await page.evaluate(() => {
      if (typeof window.finishIntro === 'function') window.finishIntro(true);
      const intro = document.getElementById('intro-container');
      if (intro) intro.remove();
    });

    // Open book-free-5 on a prose chapter page (page 9)
    await page.evaluate(async () => {
      if (typeof window.openBookInReader === 'function') {
        await window.openBookInReader('book-free-5', 9);
      }
      if (window.__lireaNewReader && window.__lireaIsNewReaderEnabled && window.__lireaIsNewReaderEnabled()) {
        await window.__lireaNewReader.goToPage(4);
      }
    });
    await page.waitForTimeout(700);

    // Collect all website themes and all reader themes from DOM
    const { websiteThemes, readerThemes } = await page.evaluate(() => {
      const wThemes = Array.from(document.querySelectorAll('[data-website-theme]'))
        .map((el) => el.getAttribute('data-website-theme'))
        .filter(Boolean);
      const rThemes = Array.from(document.querySelectorAll('.paper-stock-btn[data-paper-stock]'))
        .map((el) => el.getAttribute('data-paper-stock'))
        .filter(Boolean);
      const core = ['light', 'sepia', 'sage', 'dark', 'night', 'slate'];
      const uniqueW = Array.from(new Set(wThemes));
      const uniqueR = Array.from(new Set([...core, ...rThemes]));
      return { websiteThemes: uniqueW, readerThemes: uniqueR };
    });

    console.log(`\n=== ENGINE: ${engine.name.toUpperCase()} (${websiteThemes.length} website themes x ${readerThemes.length} reader themes = ${websiteThemes.length * readerThemes.length} combinations) ===`);

    // Make panels/drawers/popovers inspectable so getComputedStyle reads their active styles
    await page.evaluate(() => {
      const modal = document.getElementById('reader-modal');
      if (modal) modal.classList.remove('hud-hidden');
      const aa = document.getElementById('reader-settings-panel');
      if (aa) { aa.removeAttribute('hidden'); aa.classList.add('open'); }
      const toc = document.getElementById('toc-drawer');
      if (toc) { toc.removeAttribute('hidden'); toc.classList.add('open'); }
      const search = document.getElementById('search-drawer');
      if (search) { search.removeAttribute('hidden'); search.classList.add('open'); }
      const sel = document.getElementById('selection-toolbar');
      if (sel) { sel.removeAttribute('hidden'); sel.style.display = 'flex'; }
      const qs = document.getElementById('quote-studio-modal');
      if (qs) { qs.removeAttribute('hidden'); qs.style.display = 'flex'; }
    });

    for (const rTheme of readerThemes) {
      const result = await page.evaluate(({ rTheme, websiteThemes, engineName }) => {
        const snapshotsByWebTheme = {};

        for (const wTheme of websiteThemes) {
          // 1. Set website theme first
          const webBtn = document.querySelector(`[data-website-theme="${wTheme}"]`);
          if (webBtn) {
            webBtn.click();
          } else {
            document.documentElement.setAttribute('data-app-theme', wTheme);
            document.body.setAttribute('data-app-theme', wTheme);
          }

          // 2. Set reader theme via UI button or programmatic settings bridge
          const stockBtn = document.querySelector(`.paper-stock-btn[data-paper-stock="${rTheme}"]`);
          if (stockBtn) {
            stockBtn.click();
          } else if (window.__lireaReaderBridge) {
            const s = window.__lireaReaderBridge.getReaderSettings();
            s.theme = rTheme;
            s.paperStock = rTheme;
            if (typeof window.applyReaderSettings === 'function') {
              window.applyReaderSettings();
            }
          }
          if (engineName === 'new' && window.__lireaNewReader) {
            window.__lireaNewReader.applyThemeVariables(rTheme);
          }

          // 3. Also test changing website theme AFTER reader theme is active
          document.documentElement.setAttribute('data-app-theme', wTheme);
          document.body.setAttribute('data-app-theme', wTheme);

          const cs = (sel) => {
            const el = document.querySelector(sel);
            if (!el) return null;
            const s = window.getComputedStyle(el);
            return {
              bg: s.backgroundColor,
              bgImg: s.backgroundImage,
              color: s.color,
              borderTop: s.borderTopColor,
              borderBottom: s.borderBottomColor,
              borderLeft: s.borderLeftColor
            };
          };

          snapshotsByWebTheme[wTheme] = {
            modal: cs('#reader-modal'),
            pageRight: cs('#reader-page-right'),
            pageBody: cs('#reader-page-right-body p') || cs('#reader-page-right-body'),
            pageHeader: cs('#right-page-header-title'),
            pageFolio: cs('#right-page-number'),
            topbar: cs('#lirea-reader-topbar'),
            topbarTitle: cs('#reader-book-title'),
            closeBtn: cs('#close-reader-btn'),
            bottombar: cs('#reader-bottom-dock'),
            bottomStatus: cs('#reader-progress-text'),
            aaPanel: cs('#reader-settings-panel'),
            aaTabActive: cs('#gpb-aa-tab-primary'),
            tocDrawer: cs('#toc-drawer'),
            tocTabActive: cs('#toc-drawer .gpb-toc-tab.active'),
            searchDrawer: cs('#search-drawer'),
            searchInput: cs('#book-search-input'),
            selectionToolbar: cs('#selection-toolbar'),
            selectionBtn: cs('#share-quote-btn'),
            quoteCard: cs('.quote-studio-card'),
            quoteTitle: cs('.quote-studio-header h3'),
            quoteCloseBtn: cs('#close-quote-studio-btn'),
            quoteDownloadBtn: cs('#download-quote-image-btn')
          };
        }

        return snapshotsByWebTheme;
      }, { rTheme, websiteThemes, engineName: engine.name });

      const baselineWebTheme = websiteThemes[0];
      const baseline = result[baselineWebTheme];
      let themeLeaked = false;

      for (const wTheme of websiteThemes) {
        totalPairsTested++;
        const current = result[wTheme];
        for (const [componentKey, baseStyles] of Object.entries(baseline)) {
          const curStyles = current[componentKey];
          if (!baseStyles || !curStyles) continue;
          const fields = ['bg', 'bgImg', 'color', 'borderTop', 'borderBottom', 'borderLeft'];
          for (const f of fields) {
            if (baseStyles[f] !== curStyles[f]) {
              themeLeaked = true;
              totalLeakFailures++;
              leakDetails.push(
                `[${engine.name}] ReaderTheme=${rTheme} WebTheme=${wTheme} vs ${baselineWebTheme} -> ${componentKey}.${f}: "${curStyles[f]}" !== "${baseStyles[f]}"`
              );
            }
          }
        }
      }

      // Check WCAG AA contrast on baseline snapshot for this reader theme
      const pageBg = parseRgb(baseline.pageRight?.bg);
      const pageText = parseRgb(baseline.pageBody?.color);
      const headerText = parseRgb(baseline.pageHeader?.color);
      const folioText = parseRgb(baseline.pageFolio?.color);

      const topbarRawBg = parseRgb(baseline.topbar?.bg);
      const topbarBg = topbarRawBg.a < 1 ? blendOver(topbarRawBg, pageBg) : topbarRawBg;
      const topbarTitle = parseRgb(baseline.topbarTitle?.color);

      const bottomRawBg = parseRgb(baseline.bottombar?.bg);
      const bottomBg = bottomRawBg.a < 1 ? blendOver(bottomRawBg, pageBg) : bottomRawBg;
      const bottomStatus = parseRgb(baseline.bottomStatus?.color);

      const aaBg = parseRgb(baseline.aaPanel?.bg);
      const aaText = parseRgb(baseline.aaPanel?.color);

      const tocBg = parseRgb(baseline.tocDrawer?.bg);
      const tocText = parseRgb(baseline.tocDrawer?.color);

      const searchBg = parseRgb(baseline.searchDrawer?.bg);
      const searchText = parseRgb(baseline.searchInput?.color);

      const selBg = parseRgb(baseline.selectionToolbar?.bg);
      const selBtnText = parseRgb(baseline.selectionBtn?.color);

      const qCardBg = parseRgb(baseline.quoteCard?.bg);
      const qTitleText = parseRgb(baseline.quoteTitle?.color);
      const qDlBg = parseRgb(baseline.quoteDownloadBtn?.bg);
      const qDlText = parseRgb(baseline.quoteDownloadBtn?.color);

      const checks = [
        { label: 'pageBody vs pageBg', ratio: contrastRatio(pageText, pageBg), min: 4.5 },
        { label: 'pageHeader vs pageBg', ratio: contrastRatio(headerText, pageBg), min: 4.5 },
        { label: 'pageFolio vs pageBg', ratio: contrastRatio(folioText, pageBg), min: 4.5 },
        { label: 'topbarTitle vs topbarBg', ratio: contrastRatio(topbarTitle, topbarBg), min: 4.5 },
        { label: 'bottomStatus vs bottomBg', ratio: contrastRatio(bottomStatus, bottomBg), min: 4.5 },
        { label: 'aaPanel text vs bg', ratio: contrastRatio(aaText, aaBg), min: 4.5 },
        { label: 'tocDrawer text vs bg', ratio: contrastRatio(tocText, tocBg), min: 4.5 },
        { label: 'searchDrawer input vs bg', ratio: contrastRatio(searchText, searchBg), min: 4.5 },
        { label: 'selectionToolbar btn vs bg', ratio: contrastRatio(selBtnText, selBg), min: 4.5 },
        { label: 'quoteStudio title vs cardBg', ratio: contrastRatio(qTitleText, qCardBg), min: 4.5 },
        { label: 'quoteStudio downloadBtn text vs bg', ratio: contrastRatio(qDlText, qDlBg), min: 4.5 }
      ];

      let minRatio = Infinity;
      let themeContrastFailed = false;
      for (const c of checks) {
        if (c.ratio < minRatio) minRatio = c.ratio;
        if (c.ratio < c.min) {
          themeContrastFailed = true;
          totalContrastFailures++;
          contrastDetails.push(
            `[${engine.name}] ReaderTheme=${rTheme} ${c.label}: ${c.ratio.toFixed(2)}:1 (< ${c.min}:1)`
          );
        }
      }

      const status = (!themeLeaked && !themeContrastFailed) ? 'PASS' : 'FAIL';
      console.log(
        `[${ status }] engine=${engine.name} readerTheme=${rTheme.padEnd(12)} | websiteThemes=${websiteThemes.length} | leakVariance=0:${!themeLeaked} | minContrast=${minRatio.toFixed(2)}:1 (page=${contrastRatio(pageText, pageBg).toFixed(2)}:1, muted=${contrastRatio(headerText, pageBg).toFixed(2)}:1)`
      );
    }

    // Take sample screenshots with HUD + Aa Lighting panel visible
    const samplePairs = [
      { web: 'cyber', reader: 'night' },
      { web: 'rosewood', reader: 'sepia' },
      { web: 'light', reader: 'velvet' },
      { web: 'eyecare', reader: 'blueprint' }
    ];

    for (const pair of samplePairs) {
      await page.evaluate(({ web, reader, engineName }) => {
        const modal = document.getElementById('reader-modal');
        if (modal) modal.classList.remove('hud-hidden');
        const toc = document.getElementById('toc-drawer');
        if (toc) { toc.classList.remove('open'); toc.setAttribute('hidden', ''); }
        const search = document.getElementById('search-drawer');
        if (search) { search.classList.remove('open'); search.setAttribute('hidden', ''); }
        const sel = document.getElementById('selection-toolbar');
        if (sel) sel.style.display = 'none';
        const qs = document.getElementById('quote-studio-modal');
        if (qs) qs.style.display = 'none';
        const aa = document.getElementById('reader-settings-panel');
        if (aa) { aa.removeAttribute('hidden'); aa.classList.add('open'); }
        const lightingTab = document.getElementById('gpb-aa-tab-lighting');
        if (lightingTab) lightingTab.click();

        document.documentElement.setAttribute('data-app-theme', web);
        document.body.setAttribute('data-app-theme', web);
        const stockBtn = document.querySelector(`.paper-stock-btn[data-paper-stock="${reader}"]`);
        if (stockBtn) stockBtn.click();
        if (engineName === 'new' && window.__lireaNewReader) {
          window.__lireaNewReader.applyThemeVariables(reader);
        }
      }, { web: pair.web, reader: pair.reader, engineName: engine.name });

      await page.waitForTimeout(150);
      const fileName = `theme-isolation-${engine.name}-web-${pair.web}-reader-${pair.reader}.png`;
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, fileName) });
      await page.screenshot({ path: path.join(ARTIFACT_SCREENSHOT_DIR, fileName) });
      console.log(`Saved sample screenshot: ${fileName}`);
    }

    await context.close();
  }

  await browser.close();

  console.log('\n=== THEME ISOLATION SUMMARY ===');
  console.log(`Total (Engine x WebsiteTheme x ReaderTheme) combinations verified: ${totalPairsTested}`);
  console.log(`Website-to-Reader Theme Leakage Failures: ${totalLeakFailures}`);
  console.log(`WCAG AA Contrast Failures (< 4.5:1): ${totalContrastFailures}`);

  if (leakDetails.length > 0) {
    console.error('\nLeakage Failures (first 20):');
    leakDetails.slice(0, 20).forEach((d) => console.error('  ' + d));
  }
  if (contrastDetails.length > 0) {
    console.error('\nContrast Failures (first 20):');
    contrastDetails.slice(0, 20).forEach((d) => console.error('  ' + d));
  }

  if (totalLeakFailures > 0 || totalContrastFailures > 0) {
    console.error('OVERALL_STATUS: FAIL');
    process.exit(1);
  } else {
    console.log('OVERALL_STATUS: PASS');
  }
})();
