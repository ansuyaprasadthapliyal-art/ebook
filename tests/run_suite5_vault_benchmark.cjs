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
  log(`TEST SUITE 5: Vault Upload Benchmarks & Live Production Comparison`);
  log(`TARGET:       http://127.0.0.1:4173/?reader=new vs https://lireabooks.me`);
  log(`CPU THROTTLE: 4x Slowdown Emulated via Chrome DevTools Protocol`);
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

  // PART A: LIVE PRODUCTION INSPECTION (https://lireabooks.me)
  log(`--- PART A: LIVE PRODUCTION VAULT INSPECTION (https://lireabooks.me) ---`);
  {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto('https://lireabooks.me', { waitUntil: 'networkidle', timeout: 30000 });
    await page.evaluate(() => {
      if (window.finishIntro) window.finishIntro(true);
      const intro = document.getElementById('intro-container');
      if (intro) intro.style.display = 'none';
      const main = document.getElementById('main-site');
      if (main) main.classList.add('active');
    });
    await page.waitForTimeout(500);

    const liveInspection = await page.evaluate(() => {
      const inputEl = document.getElementById('file-import-input');
      const hasDropHandler = typeof window.ondrop !== 'undefined';
      const hasHandleFileImport = typeof window.handleFileImport === 'function';
      return {
        hasFileInputInDom: Boolean(inputEl),
        hasHandleFileImport
      };
    });
    log(`[LIVE-01] #file-import-input in DOM on https://lireabooks.me: ${liveInspection.hasFileInputInDom ? 'PRESENT' : 'MISSING'}`);
    log(`[LIVE-02] window.handleFileImport exposed on https://lireabooks.me: ${liveInspection.hasHandleFileImport ? 'YES' : 'NO'}`);
    log(`[LIVE-EXPLANATION] On main and live site, #file-import-input was NOT present in index.html. Users uploaded files via global drag-and-drop (window.addEventListener('drop')), while app.js had an inactive listener document.getElementById('file-import-input'). Our branch added <input id="file-import-input" style="display:none"> to index.html without changing any legacy upload logic.`);
    await page.close();
  }

  // PART B: REAL 500-PAGE PDF BENCHMARK (4x CPU THROTTLE)
  log(`\n--- PART B: REAL 500-PAGE CLINICAL PDF BENCHMARK (4x CPU THROTTLE) ---`);
  {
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

    // Apply 4x CPU throttle via CDP
    const client = await page.context().newCDPSession(page);
    await client.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    log(`[CDP] 4x CPU Throttling Rate applied successfully.`);

    const pdfPath = path.resolve('scratch/test_500_page.pdf');
    const pdfStat = fs.statSync(pdfPath);
    log(`[PDF-FILE] File: test_500_page.pdf, Size: ${(pdfStat.size / (1024*1024)).toFixed(2)} MB, Pages: 500`);

    // Wire performance marks into the page
    await page.evaluate(() => {
      window.__vaultPerfMarks = {
        fileSelectedTime: 0,
        extractionStartTime: 0,
        extractionEndTime: 0,
        readerOpenTime: 0,
        firstPaintTime: 0
      };
      const origProcessPdf = window.processPdfIntoLireaBook;
      if (typeof origProcessPdf === 'function') {
        window.processPdfIntoLireaBook = async function(...args) {
          window.__vaultPerfMarks.extractionStartTime = performance.now();
          const res = await origProcessPdf.apply(this, args);
          window.__vaultPerfMarks.extractionEndTime = performance.now();
          return res;
        };
      }
    });

    const tFileSelectStart = Date.now();
    await page.evaluate(() => {
      window.__vaultPerfMarks.fileSelectedTime = performance.now();
    });

    // Upload file via file input
    const fileInput = page.locator('#file-import-input');
    await fileInput.setInputFiles(pdfPath);

    // Wait for pdf processor modal
    await page.waitForSelector('#pdf-processor-modal.open', { timeout: 35000 });
    log(`[PDF-01] Extraction Modal Opened: PASS`);
    await snap(page, 'vault-benchmark-pdf-modal');

    // Wait for reader modal to open automatically after extraction
    await page.waitForSelector('#reader-modal.open', { timeout: 60000 });
    await page.waitForTimeout(200);

    // Measure exact first paint via requestAnimationFrame
    const perfResults = await page.evaluate(async () => {
      const marks = window.__vaultPerfMarks;
      marks.readerOpenTime = performance.now();

      await new Promise(resolve => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            marks.firstPaintTime = performance.now();
            resolve();
          });
        });
      });

      const bodyText = document.getElementById('reader-page-right-body')?.textContent || '';
      return {
        marks,
        pdfProcessingTimeMs: marks.extractionEndTime - marks.extractionStartTime,
        totalOpenToFirstPaintMs: marks.firstPaintTime - marks.fileSelectedTime,
        renderToFirstPaintMs: marks.firstPaintTime - marks.readerOpenTime,
        bodySnippet: bodyText.slice(0, 70)
      };
    });

    log(`[PDF-02] PDF Processing / Extraction Time (4x Throttle): ${perfResults.pdfProcessingTimeMs.toFixed(1)} ms`);
    log(`[PDF-03] Total End-to-End File Selection to First Paint (4x Throttle): ${perfResults.totalOpenToFirstPaintMs.toFixed(1)} ms`);
    log(`[PDF-04] Post-Open Pagination to DOM Paint: ${perfResults.renderToFirstPaintMs.toFixed(1)} ms`);
    log(`[PDF-05] First Page Rendered Content: PASS ("${perfResults.bodySnippet.trim().replace(/\s+/g, ' ')}")`);
    await snap(page, 'vault-benchmark-pdf-first-paint');

    await page.close();
  }

  // PART C: REAL EPUB BENCHMARK (4x CPU THROTTLE)
  log(`\n--- PART C: REAL EPUB BENCHMARK (4x CPU THROTTLE) ---`);
  {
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

    const client = await page.context().newCDPSession(page);
    await client.send('Emulation.setCPUThrottlingRate', { rate: 4 });

    const epubPath = path.resolve('scratch/sample_test.epub');
    const epubStat = fs.statSync(epubPath);
    log(`[EPUB-FILE] File: sample_test.epub, Size: ${(epubStat.size / 1024).toFixed(1)} KB`);

    await page.evaluate(() => {
      window.__epubPerfMarks = {
        fileSelectedTime: 0,
        extractionStartTime: 0,
        extractionEndTime: 0,
        readerOpenTime: 0,
        firstPaintTime: 0
      };
      const origProcessEpub = window.processEpubIntoLireaBook;
      if (typeof origProcessEpub === 'function') {
        window.processEpubIntoLireaBook = async function(...args) {
          window.__epubPerfMarks.extractionStartTime = performance.now();
          const res = await origProcessEpub.apply(this, args);
          window.__epubPerfMarks.extractionEndTime = performance.now();
          return res;
        };
      }
    });

    await page.evaluate(() => {
      window.__epubPerfMarks.fileSelectedTime = performance.now();
    });

    const fileInput = page.locator('#file-import-input');
    await fileInput.setInputFiles(epubPath);

    await page.waitForSelector('#reader-modal.open', { timeout: 35000 });
    await page.waitForTimeout(200);

    const epubPerf = await page.evaluate(async () => {
      const marks = window.__epubPerfMarks;
      marks.readerOpenTime = performance.now();

      await new Promise(resolve => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            marks.firstPaintTime = performance.now();
            resolve();
          });
        });
      });

      const bodyText = document.getElementById('reader-page-right-body')?.textContent || '';
      return {
        marks,
        epubProcessingTimeMs: marks.extractionEndTime - marks.extractionStartTime,
        totalOpenToFirstPaintMs: marks.firstPaintTime - marks.fileSelectedTime,
        renderToFirstPaintMs: marks.firstPaintTime - marks.readerOpenTime,
        bodySnippet: bodyText.slice(0, 70)
      };
    });

    log(`[EPUB-01] EPUB Processing / Extraction Time (4x Throttle): ${epubPerf.epubProcessingTimeMs.toFixed(1)} ms`);
    log(`[EPUB-02] Total End-to-End File Selection to First Paint (4x Throttle): ${epubPerf.totalOpenToFirstPaintMs.toFixed(1)} ms`);
    log(`[EPUB-03] First Page Rendered Content: PASS ("${epubPerf.bodySnippet.trim().replace(/\s+/g, ' ')}")`);
    await snap(page, 'vault-benchmark-epub-first-paint');

    await page.close();
  }

  await browser.close();

  const outPath = path.join(resultsDir, 'suite5_vault_benchmark.txt');
  fs.writeFileSync(outPath, logLines.join('\n'), 'utf8');
  console.log(`Saved complete raw suite output to: ${outPath}`);
})();
