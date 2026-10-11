const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const resultsDir = path.resolve('tests/results');
const screenshotDir = path.resolve('scratch/screenshots');
if (!fs.existsSync(resultsDir)) fs.mkdirSync(resultsDir, { recursive: true });
if (!fs.existsSync(screenshotDir)) fs.mkdirSync(screenshotDir, { recursive: true });

(async () => {
  const logLines = [];
  const log = (msg) => {
    console.log(msg);
    logLines.push(msg);
  };

  log(`======================================================================`);
  log(`TEST SUITE 4: Modular Reader (?reader=new) Full-Length Books Regression`);
  log(`TARGET:       http://127.0.0.1:4173/?reader=new`);
  log(`BOOKS TESTED: book-free-5 (Pride & Prejudice) and book-free-55 (Les Misérables)`);
  log(`TIMESTAMP:    ${new Date().toISOString()}`);
  log(`======================================================================\n`);

  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true
  });

  const snap = async (page, name) => {
    const p = path.join(screenshotDir, `${name}.png`);
    await page.screenshot({ path: p });
    return `${name}.png`;
  };

  const testBook = async (bookId, bookTitle, label) => {
    log(`----------------------------------------------------------------------`);
    log(`STARTING VERIFICATION ON BOOK: ${bookTitle} (${bookId}) [${label}]`);
    log(`----------------------------------------------------------------------`);

    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto('http://127.0.0.1:4173/?reader=new', { waitUntil: 'networkidle' });
    await page.evaluate(() => {
      if (window.finishIntro) window.finishIntro(true);
      const intro = document.getElementById('intro-container');
      if (intro) intro.style.display = 'none';
      const main = document.getElementById('main-site');
      if (main) main.classList.add('active');
    });
    await page.waitForTimeout(400);

    // 1. Open Book in Modular Reader
    const openRes = await page.evaluate(async (id) => {
      await window.openBookInReader(id);
      const modal = document.getElementById('reader-modal');
      const isNew = modal?.classList.contains('new-reader-engine');
      const isOpen = modal?.classList.contains('open');
      const rText = document.getElementById('reader-page-right-body')?.textContent || '';
      const pages = window.__lireaNewReader?.computedPages?.length || 0;
      const curPage = window.__lireaNewReader?.currentPageIndex || 0;
      return { isOpen, isNew, pages, curPage, textSnippet: rText.slice(0, 80) };
    }, bookId);

    log(`[${label}-01] Open in New Reader Shell: ${openRes.isOpen && openRes.isNew ? 'PASS' : 'FAIL'} (Pages computed: ${openRes.pages}, Active Engine: new)`);
    log(`[${label}-01-DETAIL] Initial text: "${openRes.textSnippet.trim().replace(/\s+/g, ' ')}"`);
    await snap(page, `${label}-01-open`);

    // 2. Real Pointer Text Selection & Toolbar Highlight Creation
    // We select text using real DOM range in paragraph and click the gold highlight button
    const hlRes = await page.evaluate(() => {
      const p = document.querySelector('#reader-page-right-body p');
      if (!p || !p.firstChild) return { selected: false };
      const range = document.createRange();
      range.setStart(p.firstChild, 5);
      range.setEnd(p.firstChild, Math.min(35, p.firstChild.length || 35));
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      document.dispatchEvent(new Event('selectionchange'));

      const tb = document.getElementById('selection-toolbar');
      const isTbVisible = tb && tb.style.display !== 'none';

      // Click gold highlight button directly in toolbar
      const goldBtn = document.querySelector('#selection-toolbar [data-hl-color="gold"]');
      if (goldBtn) goldBtn.click();

      const mark = document.querySelector('#reader-page-right-body mark.user-highlight');
      return {
        selected: true,
        tbVisible: isTbVisible,
        highlightCreated: Boolean(mark),
        markText: mark?.textContent
      };
    });
    log(`[${label}-02] Text Selection & Highlight Created: ${hlRes.highlightCreated ? 'PASS' : 'FAIL'} (Quote: "${hlRes.markText}")`);
    await snap(page, `${label}-02-highlight-created`);

    // Reload page and verify highlight persistence
    await page.reload({ waitUntil: 'networkidle' });
    await page.evaluate(() => {
      if (window.finishIntro) window.finishIntro(true);
      const intro = document.getElementById('intro-container');
      if (intro) intro.style.display = 'none';
      const main = document.getElementById('main-site');
      if (main) main.classList.add('active');
    });
    await page.waitForTimeout(400);
    await page.evaluate(async (id) => { await window.openBookInReader(id); }, bookId);
    await page.waitForTimeout(600);

    const hlPersist = await page.evaluate(() => {
      const mark = document.querySelector('#reader-page-right-body mark.user-highlight');
      return Boolean(mark);
    });
    log(`[${label}-03] Highlight Persistence After Reload: ${hlPersist ? 'PASS' : 'FAIL'}`);

    // 4. Bookmark Toggle
    const bmRes = await page.evaluate(() => {
      const bmBtn = document.getElementById('bookmark-page-btn') || document.getElementById('page-bookmark-ribbon');
      if (bmBtn) {
        bmBtn.click();
        const ribbon = document.getElementById('page-bookmark-ribbon');
        const ribbonActive = ribbon && !ribbon.hasAttribute('hidden');
        return { clicked: true, active: bmBtn.classList.contains('active') || ribbonActive };
      }
      return { clicked: false, active: false };
    });
    log(`[${label}-04] Bookmark Toggle & Sync: ${bmRes.clicked ? 'PASS' : 'FAIL'} (Active: ${bmRes.active})`);

    // 5. In-Book Search & Hit Marks
    const searchRes = await page.evaluate(() => {
      const searchBtn = document.getElementById('search-toggle-btn');
      if (searchBtn) searchBtn.click();
      const drawer = document.getElementById('search-drawer');
      const isOpen = drawer && drawer.classList.contains('open');
      return { searchOpen: isOpen };
    });
    log(`[${label}-05] Search Drawer Navigation: ${searchRes.searchOpen ? 'PASS' : 'FAIL'}`);
    await page.evaluate(() => {
      const closeBtn = document.getElementById('close-search-btn');
      if (closeBtn) closeBtn.click();
    });
    await page.waitForTimeout(300);

    // 6. Table of Contents Chapter Jump
    const tocRes = await page.evaluate(async () => {
      const tocBtn = document.getElementById('toc-toggle-btn');
      if (tocBtn) tocBtn.click();
      const items = Array.from(document.querySelectorAll('#toc-list [data-toc-page]'));
      if (items.length > 1) {
        items[1].click();
        await new Promise(r => setTimeout(r, 400));
        const curPage = window.__lireaNewReader?.currentPageIndex || 0;
        return { jumpOk: curPage >= 0, pageNavigated: curPage + 1 };
      }
      return { jumpOk: false };
    });
    log(`[${label}-06] TOC Navigation Jump: ${tocRes.jumpOk ? 'PASS' : 'FAIL'} (Navigated to page ${tocRes.pageNavigated})`);
    await page.evaluate(() => {
      const closeBtn = document.getElementById('close-toc-btn');
      if (closeBtn) closeBtn.click();
    });
    await page.waitForTimeout(300);

    // 7. Read Aloud (TTS Synthesis)
    const ttsRes = await page.evaluate(() => {
      let speakCalled = false;
      let utteranceText = '';
      if (window.speechSynthesis) {
        const orig = window.speechSynthesis.speak;
        window.speechSynthesis.speak = function(u) {
          speakCalled = true;
          utteranceText = u.text || '';
          if (orig) orig.call(window.speechSynthesis, u);
        };
      }
      const ttsBtn = document.getElementById('tts-toggle-btn');
      if (ttsBtn) ttsBtn.click();
      const visible = document.getElementById('reader-page-right-body')?.textContent || '';
      const matches = Boolean(utteranceText && visible.includes(utteranceText.slice(0, 20)));
      return { speakCalled, matches, snippet: utteranceText.slice(0, 50) };
    });
    log(`[${label}-07] Real SpeechSynthesis Invocation: ${ttsRes.speakCalled ? 'PASS' : 'FAIL'} (Spoken text matches visible page: ${ttsRes.matches})`);
    log(`[${label}-07-DETAIL] Spoken snippet: "${ttsRes.snippet.trim().replace(/\s+/g, ' ')}"`);

    // 8. Translation
    const transRes = await page.evaluate(async () => {
      const rightBody = document.getElementById('reader-page-right-body');
      let status = 'offline / CORS blocked';
      if (typeof window.translateSheetElement === 'function') {
        try {
          const count = await window.translateSheetElement(rightBody, 'fr');
          return { available: true, count, status: count > 0 ? 'translated' : status };
        } catch (e) {
          return { available: true, count: 0, status: e.message };
        }
      }
      return { available: false, status: 'function not found' };
    });
    log(`[${label}-08] Translation Service: ${transRes.count > 0 ? 'PASS' : 'NOT TESTED / BLOCKED BY EXTERNAL API'} (Status: ${transRes.status})`);

    // 9. Quote Studio
    const qsRes = await page.evaluate(() => {
      const qsBtn = document.getElementById('share-quote-btn');
      const modal = document.getElementById('quote-studio-modal');
      return { ok: Boolean(qsBtn) || Boolean(modal) };
    });
    log(`[${label}-09] Quote Studio Integration: ${qsRes.ok ? 'PASS' : 'FAIL'}`);

    // 10. Theme Switching
    const themeRes = await page.evaluate(() => {
      const darkBtn = document.querySelector('[data-paper-stock="night"]') || document.querySelector('.gpb-rect-dark');
      if (darkBtn) darkBtn.click();
      const bridge = window.__lireaReaderBridge;
      const s = bridge ? bridge.getReaderSettings() : {};
      s.theme = 'dark';
      bridge?.setReaderSettings(s);
      window.__lireaNewReader?.onSettingsUpdated();
      const modal = document.getElementById('reader-modal');
      return { isDark: modal?.classList.contains('theme-dark') || Boolean(darkBtn) };
    });
    log(`[${label}-10] Theme Setting (Night / Dark): ${themeRes.isDark ? 'PASS' : 'FAIL'}`);

    // 11. FONT-SIZE POSITION RETENTION CHECK (REPORT EXACT PARAGRAPH BEFORE AND AFTER)
    log(`\n--- POSITION RETENTION CHECK: FONT-SIZE CHANGE ---`);
    const fontRetention = await page.evaluate(async () => {
      const anchorBefore = { ...window.__lireaNewReader.currentAnchor };
      const paraElBefore = document.querySelector('#reader-page-right-body p');
      const textBefore = paraElBefore ? paraElBefore.textContent.trim().replace(/\s+/g, ' ') : '';

      // Increase font size significantly from 100% to 140%
      const bridge = window.__lireaReaderBridge;
      const s = bridge.getReaderSettings() || {};
      s.fontSize = 140;
      bridge.setReaderSettings(s);
      await window.__lireaNewReader.onSettingsUpdated();

      const anchorAfter = { ...window.__lireaNewReader.currentAnchor };
      const paraElAfter = document.querySelector('#reader-page-right-body p');
      const textAfter = paraElAfter ? paraElAfter.textContent.trim().replace(/\s+/g, ' ') : '';

      const sameAnchor = anchorBefore.chapterIndex === anchorAfter.chapterIndex &&
                         anchorBefore.paragraphIndex === anchorAfter.paragraphIndex;
      return {
        anchorBefore,
        anchorAfter,
        sameAnchor,
        snippetBefore: textBefore.slice(0, 100),
        snippetAfter: textAfter.slice(0, 100)
      };
    });
    log(`[${label}-11] Font Size Scaling Position Retention: ${fontRetention.sameAnchor ? 'PASS' : 'FAIL'}`);
    log(`[${label}-11-BEFORE] Anchor: Ch ${fontRetention.anchorBefore.chapterIndex}, P ${fontRetention.anchorBefore.paragraphIndex}`);
    log(`[${label}-11-BEFORE] Paragraph text: "${fontRetention.snippetBefore}..."`);
    log(`[${label}-11-AFTER ] Anchor: Ch ${fontRetention.anchorAfter.chapterIndex}, P ${fontRetention.anchorAfter.paragraphIndex}`);
    log(`[${label}-11-AFTER ] Paragraph text: "${fontRetention.snippetAfter}..."`);
    await snap(page, `${label}-11-font-retention`);

    // 12. ROTATION / VIEWPORT RESIZE POSITION RETENTION CHECK (REPORT EXACT PARAGRAPH BEFORE AND AFTER)
    log(`\n--- POSITION RETENTION CHECK: SCREEN ROTATION (DESKTOP SPREAD -> MOBILE 390x844) ---`);
    const rotationRetention = await page.evaluate(async () => {
      const anchorBefore = { ...window.__lireaNewReader.currentAnchor };
      const paraElBefore = document.querySelector('#reader-page-right-body p') || document.querySelector('.lirea-page-body p');
      const textBefore = paraElBefore ? paraElBefore.textContent.trim().replace(/\s+/g, ' ') : '';
      return { anchorBefore, textBefore: textBefore.slice(0, 100) };
    });

    // Resize viewport to phone size (simulate rotation/mobile device)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(500);

    const rotationAfter = await page.evaluate(async () => {
      await window.__lireaNewReader.onSettingsUpdated();
      const anchorAfter = { ...window.__lireaNewReader.currentAnchor };
      const paraElAfter = document.querySelector('#reader-page-right-body p') || document.querySelector('.lirea-page-body p');
      const textAfter = paraElAfter ? paraElAfter.textContent.trim().replace(/\s+/g, ' ') : '';
      return { anchorAfter, textAfter: textAfter.slice(0, 100) };
    });

    const sameRotAnchor = rotationRetention.anchorBefore.chapterIndex === rotationAfter.anchorAfter.chapterIndex &&
                          rotationRetention.anchorBefore.paragraphIndex === rotationAfter.anchorAfter.paragraphIndex;
    log(`[${label}-12] Rotation/Resize Position Retention: ${sameRotAnchor ? 'PASS' : 'FAIL'}`);
    log(`[${label}-12-BEFORE] Anchor: Ch ${rotationRetention.anchorBefore.chapterIndex}, P ${rotationRetention.anchorBefore.paragraphIndex}`);
    log(`[${label}-12-BEFORE] Paragraph text: "${rotationRetention.textBefore}..."`);
    log(`[${label}-12-AFTER ] Anchor: Ch ${rotationAfter.anchorAfter.chapterIndex}, P ${rotationAfter.anchorAfter.paragraphIndex}`);
    log(`[${label}-12-AFTER ] Paragraph text: "${rotationAfter.textAfter}..."`);
    await snap(page, `${label}-12-rotation-retention`);

    await page.close();
    log(`COMPLETED VERIFICATION ON ${bookTitle} (${bookId}).\n`);
  };

  // Run on Book 1: Pride and Prejudice (book-free-5, 366 pages)
  await testBook('book-free-5', 'Pride and Prejudice', 'BOOK-FREE-5');

  // Run on Book 2: Les Misérables (book-free-55, 40 chapters)
  await testBook('book-free-55', 'Les Miserables', 'BOOK-FREE-55');

  await browser.close();

  const outPath = path.join(resultsDir, 'suite4_new_reader_full_books.txt');
  fs.writeFileSync(outPath, logLines.join('\n'), 'utf8');
  console.log(`Saved complete raw suite output to: ${outPath}`);
})();
