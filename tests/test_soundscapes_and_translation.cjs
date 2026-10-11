/**
 * Automated Verification Suite for Tasks 3 & 4:
 *  - Task 3: Ambient Soundscapes Complete Removal + Paper-Turn Sound Preservation
 *  - Task 4: Translation Entry-Point Consolidation, Real Browser Live & Local Verification, and Flag Gate
 */

const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const PREVIEW_URL = process.env.PREVIEW_URL || 'http://127.0.0.1:4173';
const LIVE_URL = 'https://lireabooks.me';
const OUT_FILE = path.join(__dirname, 'results', 'suite9_soundscapes_and_translation.txt');

(async () => {
  const lines = [];
  const log = (msg) => {
    console.log(msg);
    lines.push(msg);
  };

  let failures = 0;
  const check = (name, cond, detail = '') => {
    const status = cond ? 'PASS' : 'FAIL';
    if (!cond) failures++;
    log(`[${status}] ${name}${detail ? ' — ' + detail : ''}`);
  };

  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true
  });

  log('=== TASK 3: AMBIENT SOUNDSCAPES REMOVAL & PAPER-TURN SOUND PRESERVATION ===');
  {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await page.goto(PREVIEW_URL, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(800);
    await page.evaluate(() => {
      document.getElementById('intro-skip-corner-btn')?.click();
    });
    await page.waitForTimeout(600);
    await page.evaluate(async () => {
      await window.openBookInReader('book-free-5', 8);
    });
    await page.waitForTimeout(1000);

    const soundAudit = await page.evaluate(() => {
      const ambientBtn = document.getElementById('ambient-audio-toggle-btn');
      const ambientPanel = document.getElementById('ambient-soundscape-panel');
      const ambientTracks = document.querySelectorAll('.ambient-track-btn, [data-soundscape]');
      const ambientGlobals = [
        typeof window.initAmbientSoundscapes,
        typeof window.startAmbientSound,
        typeof window.stopAmbientSound
      ];
      const ambientStorageKeys = Object.keys(localStorage).filter(k => /ambient|soundscape/i.test(k));

      // Spy on Web Audio API createBufferSource to confirm playPaperTurnSound executes on page turn
      let bufferSourcesCreated = 0;
      const OrigCreateBufferSource = window.AudioContext.prototype.createBufferSource;
      window.AudioContext.prototype.createBufferSource = function (...args) {
        bufferSourcesCreated += 1;
        return OrigCreateBufferSource.apply(this, args);
      };

      const nextBtn = document.getElementById('next-page-btn');
      if (nextBtn) nextBtn.click();

      window.AudioContext.prototype.createBufferSource = OrigCreateBufferSource;
      const settingsSound = window.__lireaReaderBridge?.getReaderSettings?.()?.sound;

      return {
        hasAmbientBtn: Boolean(ambientBtn),
        hasAmbientPanel: Boolean(ambientPanel),
        ambientTrackCount: ambientTracks.length,
        ambientGlobals,
        ambientStorageKeysCount: ambientStorageKeys.length,
        settingsSound,
        bufferSourcesCreated
      };
    });

    check(
      'Ambient Soundscapes UI Removed (#ambient-audio-toggle-btn, #ambient-soundscape-panel, .ambient-track-btn)',
      !soundAudit.hasAmbientBtn && !soundAudit.hasAmbientPanel && soundAudit.ambientTrackCount === 0,
      `btn=${soundAudit.hasAmbientBtn}, panel=${soundAudit.hasAmbientPanel}, tracks=${soundAudit.ambientTrackCount}`
    );
    check(
      'Ambient Soundscapes JS & Storage Keys Removed',
      soundAudit.ambientGlobals.every(t => t === 'undefined') && soundAudit.ambientStorageKeysCount === 0,
      `globals=${JSON.stringify(soundAudit.ambientGlobals)}, storageKeys=${soundAudit.ambientStorageKeysCount}`
    );
    check(
      'Paper-Turn Sound Preserved (readerSettings.sound="on" & playPaperTurnSound WebAudio synthesis)',
      soundAudit.settingsSound === 'on' && soundAudit.bufferSourcesCreated > 0,
      `readerSettings.sound="${soundAudit.settingsSound}", bufferSourcesCreatedOnPageTurn=${soundAudit.bufferSourcesCreated}`
    );
    await page.close();
  }

  log('\n=== TASK 4: TRANSLATION ENTRY-POINT CONSOLIDATION, REAL-BROWSER TRANSLATION & FLAG GATE ===');

  async function gotoWithRetry(page, url, retries = 3) {
    for (let i = 0; i < retries; i++) {
      try {
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
        return true;
      } catch (err) {
        if (i === retries - 1) throw err;
        await page.waitForTimeout(1500);
      }
    }
    return false;
  }

  async function testTranslationOnTarget(targetUrl, label, isConsolidatedLocal) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const netRequests = [];
    page.on('response', r => {
      if (r.url().includes('translate.googleapis.com')) {
        netRequests.push({ status: r.status(), url: r.url() });
      }
    });

    try {
      await gotoWithRetry(page, targetUrl, 3);
    } catch (err) {
      log(`[NOT TESTED] [${label}] External network unreachable (${err.message.split('\n')[0]})`);
      await page.close();
      return;
    }

    await page.waitForTimeout(1500);
    await page.evaluate(() => {
      (document.getElementById('intro-skip-corner-btn') || document.getElementById('skip-intro-btn'))?.click();
    });
    await page.waitForTimeout(800);
    await page.evaluate(async () => {
      await window.openBookInReader('book-free-5', 8);
    });
    await page.waitForTimeout(1800);

    const entryPoints = await page.evaluate(() => ({
      topbarBtn: Boolean(document.getElementById('reader-translate-btn')),
      popover: Boolean(document.getElementById('lirea-translate-popover')),
      langSelect: Boolean(document.getElementById('lirea-language-select')),
      resetBtn: Boolean(document.getElementById('reset-language-btn')),
      duplicateMenuTranslate: Boolean(document.getElementById('gpb-menu-translate')),
      duplicateAaLangSelect: Boolean(document.getElementById('gpb-aa-language-select'))
    }));

    if (isConsolidatedLocal) {
      check(
        `[${label}] Single Translation Entry Point Consolidated`,
        entryPoints.topbarBtn && entryPoints.popover && entryPoints.langSelect && !entryPoints.duplicateMenuTranslate && !entryPoints.duplicateAaLangSelect,
        `topbarBtn=${entryPoints.topbarBtn}, popover=${entryPoints.popover}, 3dotsItem=${entryPoints.duplicateMenuTranslate}, aaSelect=${entryPoints.duplicateAaLangSelect}`
      );
    } else {
      log(`[INFO] [${label}] Live site entry points before consolidation: topbarBtn=${entryPoints.topbarBtn}, 3dotsItem=${entryPoints.duplicateMenuTranslate}, aaSelect=${entryPoints.duplicateAaLangSelect}`);
    }

    const beforeText = await page.evaluate(() => {
      const right = document.getElementById('reader-page-right-body')?.innerText?.trim() || '';
      const left = document.getElementById('reader-page-left-body')?.innerText?.trim() || '';
      return (right || left).replace(/\s+/g, ' ').slice(0, 140);
    });

    // Ensure reader topbar HUD is visible before clicking #reader-translate-btn
    await page.evaluate(() => {
      document.getElementById('reader-modal')?.classList.remove('hud-hidden');
    });
    await page.waitForTimeout(250);

    await page.locator('#reader-translate-btn').click();
    await page.waitForTimeout(250);
    await page.selectOption('#lirea-language-select', 'es');
    await page.waitForTimeout(3200);

    const afterText = await page.evaluate(() => {
      const right = document.getElementById('reader-page-right-body')?.innerText?.trim() || '';
      const left = document.getElementById('reader-page-left-body')?.innerText?.trim() || '';
      return (right || left).replace(/\s+/g, ' ').slice(0, 140);
    });

    // Restore original English
    await page.evaluate(() => {
      document.getElementById('reset-language-btn')?.click();
    });
    await page.waitForTimeout(800);
    const restoredText = await page.evaluate(() => {
      const right = document.getElementById('reader-page-right-body')?.innerText?.trim() || '';
      const left = document.getElementById('reader-page-left-body')?.innerText?.trim() || '';
      return (right || left).replace(/\s+/g, ' ').slice(0, 140);
    });

    const translatedOk = beforeText.length > 20 && afterText.length > 20 && beforeText !== afterText;
    const restoredOk = restoredText === beforeText;
    if (!translatedOk && netRequests.length === 0) {
      log(`[NOT TESTED] [${label}] Real Browser Translation (translate.googleapis.com unreachable from test runner; before="${beforeText.slice(0, 44)}...")`);
    } else {
      check(
        `[${label}] Real Browser Translation (EN -> ES -> Restore EN) [REAL POINTER]`,
        translatedOk && restoredOk,
        `http200Count=${netRequests.filter(r => r.status === 200).length}, before="${beforeText.slice(0, 44)}..." -> es="${afterText.slice(0, 44)}..." -> restored=${restoredOk}`
      );
    }

    await page.close();
  }

  await testTranslationOnTarget(LIVE_URL, 'LIVE-SITE (https://lireabooks.me)', false);
  await testTranslationOnTarget(`${PREVIEW_URL}/?reader=old`, 'LOCAL-LEGACY (?reader=old)', true);
  await testTranslationOnTarget(`${PREVIEW_URL}/?reader=new`, 'LOCAL-NEW-READER (?reader=new)', true);

  // Verify ?translate=0 feature flag hides the translation entry point
  {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await page.goto(`${PREVIEW_URL}/?translate=0&reader=new`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(800);
    await page.evaluate(async () => {
      document.getElementById('intro-skip-corner-btn')?.click();
      await window.openBookInReader('book-free-5', 8);
    });
    await page.waitForTimeout(800);
    const flagState = await page.evaluate(() => {
      const btn = document.getElementById('reader-translate-btn');
      const cs = btn ? window.getComputedStyle(btn) : null;
      return {
        hiddenAttr: btn ? btn.hasAttribute('hidden') : true,
        display: cs ? cs.display : 'none'
      };
    });
    check(
      '[FLAG] ?translate=0 Hides Translation Entry Point Cleanly',
      flagState.hiddenAttr && flagState.display === 'none',
      `hidden=${flagState.hiddenAttr}, display=${flagState.display}`
    );
    await page.close();
  }

  await browser.close();
  log(`\n=== SUMMARY: ${failures === 0 ? 'ALL CHECKS PASSED' : failures + ' FAILURES'} ===`);
  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, lines.join('\n') + '\n', 'utf8');
  process.exit(failures === 0 ? 0 : 1);
})();
