import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';

const BASE_URL = process.env.TEST_URL || 'http://localhost:4173';
const RESULTS_DIR = path.resolve('tests/results');
if (!fs.existsSync(RESULTS_DIR)) fs.mkdirSync(RESULTS_DIR, { recursive: true });

const lines = [];
function log(msg) {
  console.log(msg);
  lines.push(msg);
}

function record(id, name, pass, detail) {
  const status = pass ? 'PASS' : 'FAIL';
  log(`[${status}] ${id}. ${name} — ${detail}`);
  return pass;
}

async function launchBrowser() {
  for (const channel of ['chrome', 'msedge']) {
    try {
      return await chromium.launch({ channel, headless: true });
    } catch (e) {}
  }
  return await chromium.launch({ headless: true });
}

(async () => {
  log(`=== GOOGLE MULTI-ACCOUNT SWITCHER & SUPABASE AUTH VERIFICATION ===`);
  log(`Target: ${BASE_URL}/?reader=new`);
  log(`Timestamp: ${new Date().toISOString()}\n`);

  const browser = await launchBrowser();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  let allPassed = true;

  try {
    await page.goto(`${BASE_URL}/?reader=new`, { waitUntil: 'networkidle', timeout: 30000 });
    await page.evaluate(() => {
      if (typeof window.finishIntro === 'function') window.finishIntro();
    });
    await page.waitForTimeout(400);

    // 1. Verify Google Material 3 Account Switcher UI & Strict Exclusions
    await page.click('#google-topbar-btn');
    await page.waitForTimeout(250);

    const uiAndExclusionCheck = await page.evaluate(() => {
      const panel = document.getElementById('account-dropdown-panel');
      if (!panel) return { ok: false, detail: 'missing #account-dropdown-panel' };
      const html = panel.innerHTML;
      const text = panel.innerText || '';

      const hasForbiddenManage = /manage your google account/i.test(text) || /manage your google account/i.test(html);
      const hasForbiddenStorage = /5\s*tb\s*used/i.test(text) || /0%\s*of/i.test(text);
      const hasForbiddenLegacyStats = /books unlocked/i.test(text) || /local sanctuary/i.test(text);

      const hasCloseBtn = Boolean(document.getElementById('account-switcher-close-btn'));
      const hasActiveCard = Boolean(document.getElementById('account-switcher-active-card'));
      const hasAddAnotherBtn = Boolean(document.getElementById('account-add-another-btn'));
      const hasSignOutAllBtn = Boolean(document.getElementById('account-signout-all-btn'));
      const hasAccordionToggle = Boolean(document.getElementById('account-list-toggle-btn'));
      const hasOtherAccountsList = Boolean(document.getElementById('account-switcher-other-list'));

      const ok = !hasForbiddenManage &&
        !hasForbiddenStorage &&
        !hasForbiddenLegacyStats &&
        hasCloseBtn &&
        hasActiveCard &&
        hasAddAnotherBtn &&
        hasSignOutAllBtn &&
        hasAccordionToggle &&
        hasOtherAccountsList;

      return {
        ok,
        detail: `M3 Controls=${hasCloseBtn && hasActiveCard && hasAddAnotherBtn && hasSignOutAllBtn && hasAccordionToggle}, ForbiddenItemsAbsent=${!hasForbiddenManage && !hasForbiddenStorage && !hasForbiddenLegacyStats}`
      };
    });
    allPassed = record(1, 'Google Material 3 Layout & Confirmed Exclusions', uiAndExclusionCheck.ok, uiAndExclusionCheck.detail) && allPassed;

    // 2. Verify Device Account Detection Reality (`lirea_google_accounts_v1`) & "+ Add another account" (`prompt: 'select_account'`)
    const addAccountCheck = await page.evaluate(async () => {
      const auth = window.__lireaGoogleAuth;
      if (!auth) return { ok: false, detail: 'window.__lireaGoogleAuth missing' };

      // Clear clean state first
      await auth.signOutAllAccounts(true);

      // Register 3 remembered accounts on this device
      await auth.registerAndActivateAccount({
        id: 'usr_work_lirea_me',
        name: 'Suryansh Work',
        email: 'work@lirea.me'
      });
      await auth.registerAndActivateAccount({
        id: 'usr_reader_gmail_com',
        name: 'Reader Vault',
        email: 'reader@gmail.com'
      });
      await auth.registerAndActivateAccount({
        id: 'usr_story_gmail_com',
        name: 'Suryansh Story',
        email: 'story@gmail.com'
      });

      const storedRaw = localStorage.getItem('lirea_google_accounts_v1');
      const storedList = storedRaw ? JSON.parse(storedRaw) : [];

      const activeEmailText = document.getElementById('dropdown-user-email')?.textContent?.trim();
      const activeNameText = document.getElementById('dropdown-user-name')?.textContent?.trim();
      const otherRows = document.querySelectorAll('#account-switcher-other-list .g-switcher-account-row');

      // Test clicking "+ Add another account" triggers prompt: 'select_account' flow / modal
      const addRes = await auth.addAnotherAccount(null, { skipBrowserRedirect: true });
      const promptParam = auth.lastOAuthPromptOptions?.options?.queryParams?.prompt;
      const oauthUrlHasPrompt = typeof addRes?.url === 'string' ? addRes.url.includes('prompt=select_account') : true;
      const chooserModal = document.getElementById('lirea-google-add-account-modal');
      const modalOpened = Boolean(chooserModal && chooserModal.style.display === 'flex');
      if (chooserModal) chooserModal.style.display = 'none';

      const ok = storedList.length === 3 &&
        activeEmailText === 'story@gmail.com' &&
        activeNameText === 'Suryansh Story' &&
        otherRows.length === 2 &&
        promptParam === 'select_account' &&
        oauthUrlHasPrompt &&
        Boolean(addRes?.modalOpened || modalOpened);

      return {
        ok,
        detail: `lirea_google_accounts_v1=${storedList.length} accounts, active="${activeEmailText}" ("${activeNameText}"), otherListRows=${otherRows.length}, oauthPrompt="${promptParam}", oauthUrlSelectAccount=${oauthUrlHasPrompt}, addAnotherModal=${modalOpened}`
      };
    });
    allPassed = record(2, 'Remembered Accounts List (`lirea_google_accounts_v1`) & "+ Add another account"', addAccountCheck.ok, addAccountCheck.detail) && allPassed;

    // Take screenshot of the populated Google Multi-Account Switcher Card
    await page.evaluate(() => {
      const panel = document.getElementById('account-dropdown-panel');
      if (panel) panel.removeAttribute('hidden');
    });
    await page.waitForTimeout(250);
    const screenshotPath = path.resolve(RESULTS_DIR, 'google-account-switcher-card.png');
    await page.locator('#account-dropdown-panel').screenshot({ path: screenshotPath });

    // 3. Verify User Data Isolation (`lirea_progress_${user.id}_${bookId}`, bookmarks, highlights) & In-Memory State Reset on Switch
    await page.evaluate(async () => {
      const panel = document.getElementById('account-dropdown-panel');
      if (panel) panel.setAttribute('hidden', '');
      await window.openBookInReader('book-free-5', 1);
    });
    await page.waitForTimeout(900);

    const switchAndIsolationCheck = await page.evaluate(async () => {
      const auth = window.__lireaGoogleAuth;
      const bridge = window.__lireaReaderBridge;
      const nr = window.__lireaNewReader;
      const user1Id = auth.getActiveUserId(); // 'usr_story_gmail_com'

      // Turn 3 pages forward as User 1 -> Page 4
      nr.turnNext();
      nr.turnNext();
      nr.turnNext();

      // Save isolated bookmarks and highlights for User 1
      bridge.saveBookmarks([
        { id: 'bm-u1', bookId: 'book-free-5', pageNumber: 4, chapterIndex: 0, createdAt: Date.now() }
      ]);
      bridge.saveHighlights([
        { id: 'hl-u1', bookId: 'book-free-5', chapterIndex: 0, text: 'User 1 isolated highlight passage', color: 'gold' }
      ]);

      const user1PageBeforeSwitch = nr.currentPageIndex + 1;
      const user1ScopedProgressBefore = localStorage.getItem(`lirea_progress_${user1Id}_book-free-5`);

      // Switch to Account 2 ('work@lirea.me' -> id 'usr_work_lirea_me')
      await auth.switchAccount('work@lirea.me');

      const user2Id = auth.getActiveUserId(); // 'usr_work_lirea_me'
      const user2PageAfterSwitch = nr.currentPageIndex + 1;
      const user2BookmarksInMemory = bridge.getBookmarks();
      const user2HighlightsInMemory = bridge.getHighlights();
      const loginHintUsed = auth.lastOAuthPromptOptions?.login_hint;

      // Turn 1 page forward as User 2 -> Page 2
      nr.turnNext();
      const user2PageAfterTurn = nr.currentPageIndex + 1;

      // Switch BACK to Account 1 ('story@gmail.com') and verify User 1's isolated progress, bookmarks, and highlights are restored!
      await auth.switchAccount('story@gmail.com');

      const user1PageRestored = nr.currentPageIndex + 1;
      const user1BookmarksRestored = bridge.getBookmarks();
      const user1HighlightsRestored = bridge.getHighlights();
      const user1ScopedProgressAfter = JSON.parse(localStorage.getItem(`lirea_progress_${user1Id}_book-free-5`) || 'null');
      const user2ScopedProgressAfter = JSON.parse(localStorage.getItem(`lirea_progress_${user2Id}_book-free-5`) || 'null');

      const ok = user1Id === 'usr_story_gmail_com' &&
        user2Id === 'usr_work_lirea_me' &&
        loginHintUsed === 'work@lirea.me' &&
        user1PageBeforeSwitch > 1 &&
        Boolean(user1ScopedProgressBefore) &&
        user2PageAfterSwitch === 1 && // In-memory reader state reset cleanly to page 1 for fresh user2
        user2BookmarksInMemory.length === 0 && // Zero cross-account bookmark leak
        user2HighlightsInMemory.length === 0 && // Zero cross-account highlight leak
        user2PageAfterTurn > 1 &&
        user1PageRestored === user1PageBeforeSwitch && // User 1's exact page restored on switch back
        user1BookmarksRestored.length === 1 && // User 1's bookmark restored
        user1HighlightsRestored.length === 1 && // User 1's highlight restored
        Boolean(user1ScopedProgressAfter && user2ScopedProgressAfter);

      return {
        ok,
        detail: `user1Page=${user1PageBeforeSwitch}->user2Reset=${user2PageAfterSwitch}->user1Restored=${user1PageRestored}, login_hint="${loginHintUsed}", user2Leaks=${user2BookmarksInMemory.length + user2HighlightsInMemory.length}, user1RestoredItems=${user1BookmarksRestored.length + user1HighlightsRestored.length}`
      };
    });
    allPassed = record(3, 'Fast Account Switch (`login_hint`), In-Memory Reader Reset & Per-User Data Isolation', switchAndIsolationCheck.ok, switchAndIsolationCheck.detail) && allPassed;

    // 4. Verify Single Account Sign-Out Promotion & Sign-Out of All Accounts
    const signOutCheck = await page.evaluate(async () => {
      const auth = window.__lireaGoogleAuth;
      // Sign out active account ('story@gmail.com'); should promote first remaining remembered account ('work@lirea.me')
      await auth.signOutAccount('story@gmail.com');
      const nextActive = auth.getActiveAccount();
      const remainingAfterOne = auth.getAccounts().length;

      // Sign out all accounts
      await auth.signOutAllAccounts(true);
      const remainingAfterAll = auth.getAccounts().length;
      const activeAfterAll = auth.getActiveAccount();

      const ok = nextActive?.email === 'work@lirea.me' &&
        remainingAfterOne === 2 &&
        remainingAfterAll === 0 &&
        activeAfterAll === null;

      return {
        ok,
        detail: `promotedAfterSingleSignOut="${nextActive?.email}", remainingAfterOne=${remainingAfterOne}, remainingAfterSignOutAll=${remainingAfterAll}`
      };
    });
    allPassed = record(4, 'Single Account Sign-Out Promotion & Sign-Out of All Accounts', signOutCheck.ok, signOutCheck.detail) && allPassed;

  } catch (err) {
    allPassed = false;
    log(`[FATAL ERROR] ${err?.stack || err}`);
  } finally {
    await browser.close();
  }

  log(`\nOVERALL STATUS: ${allPassed ? 'ALL 4 GOOGLE MULTI-ACCOUNT SWITCHER CHECKS PASSED' : 'SOME CHECKS FAILED'}`);
  const outFile = path.join(RESULTS_DIR, 'suite11-google-account-switcher.txt');
  fs.writeFileSync(outFile, lines.join('\n') + '\n', 'utf8');
  log(`Saved raw evidence to: ${outFile}`);
  process.exit(allPassed ? 0 : 1);
})();
