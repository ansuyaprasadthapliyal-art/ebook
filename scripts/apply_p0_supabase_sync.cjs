const fs = require('fs');

// 1. Update src/billing/razorpay-checkout.js
let checkoutJs = fs.readFileSync('src/billing/razorpay-checkout.js', 'utf8');

const oldSupabaseBlock = `        if (window.__lireaSupabase) {
          try {
            const { data: { user: supaUser } } = await window.__lireaSupabase.auth.getUser();
            if (supaUser && supaUser.id) {
              await window.__lireaSupabase.from('purchases').upsert({
                user_id: supaUser.id,
                book_id: bookId,
                payment_id: paymentId,
                order_id: orderId || null,
                created_at: new Date().toISOString()
              });
            }
          } catch (_) {}
        }`;

const newSupabaseBlock = `        if (window.__lireaSupabase) {
          try {
            const { data: { user: supaUser } } = await window.__lireaSupabase.auth.getUser();
            if (supaUser && supaUser.id) {
              const { error: supaErr } = await window.__lireaSupabase.from('purchases').upsert({
                user_id: supaUser.id,
                book_id: bookId,
                created_at: new Date().toISOString()
              });
              if (supaErr) {
                console.warn('[Supabase Sync Warning]:', supaErr.message);
              } else {
                console.log('[Supabase Sync Success]: Verified book added to cloud profile.');
              }
            }
          } catch (syncErr) {
            console.warn('[Supabase Sync Exception]:', syncErr.message);
          }
        }

        // Per-user offline vault sync
        if (activeUser && activeUser.email) {
          const cleanEmail = activeUser.email.trim().toLowerCase();
          try {
            const accountsDb = JSON.parse(localStorage.getItem('lirea_users_database_v1') || '{}');
            if (!accountsDb[cleanEmail]) accountsDb[cleanEmail] = { email: cleanEmail, purchasedBookIds: [] };
            if (!Array.isArray(accountsDb[cleanEmail].purchasedBookIds)) accountsDb[cleanEmail].purchasedBookIds = [];
            if (!accountsDb[cleanEmail].purchasedBookIds.includes(bookId)) {
              accountsDb[cleanEmail].purchasedBookIds.push(bookId);
              localStorage.setItem('lirea_users_database_v1', JSON.stringify(accountsDb));
            }
          } catch (_) {}
        }`;

if (checkoutJs.includes(oldSupabaseBlock)) {
  checkoutJs = checkoutJs.replace(oldSupabaseBlock, newSupabaseBlock);
  fs.writeFileSync('src/billing/razorpay-checkout.js', checkoutJs, 'utf8');
  console.log('✅ Updated src/billing/razorpay-checkout.js with clean schema and offline vault sync');
} else {
  console.log('⚠️ Could not find exact oldSupabaseBlock in src/billing/razorpay-checkout.js');
}

// 2. Update app.js
let appJs = fs.readFileSync('app.js', 'utf8');
const appTarget = `  // Load isolated purchased Paid Books & reading progress from account vault
  const vaultKey = getAccountVaultKey(cleanEmail);
  const existingVault = loadJSON(vaultKey, null);
  const accOwned = existingAcc && Array.isArray(existingAcc.purchasedBookIds) ? existingAcc.purchasedBookIds : [];
  const vaultOwned = existingVault && Array.isArray(existingVault.purchasedBookIds) ? existingVault.purchasedBookIds : [];
  purchasedBookIds = Array.from(new Set([...accOwned, ...vaultOwned]));`;

const appReplacement = `  // Load isolated purchased Paid Books & reading progress from account vault
  const vaultKey = getAccountVaultKey(cleanEmail);
  const existingVault = loadJSON(vaultKey, null);
  const accOwned = existingAcc && Array.isArray(existingAcc.purchasedBookIds) ? existingAcc.purchasedBookIds : [];
  const vaultOwned = existingVault && Array.isArray(existingVault.purchasedBookIds) ? existingVault.purchasedBookIds : [];
  purchasedBookIds = Array.from(new Set([...accOwned, ...vaultOwned]));

  // Background Cloud Sync from Supabase verified purchases table
  if (typeof window !== 'undefined' && window.__lireaSupabase) {
    try {
      window.__lireaSupabase.auth.getUser().then(({ data }) => {
        const supaUser = data && data.user;
        if (supaUser && supaUser.id) {
          window.__lireaSupabase.from('purchases').select('book_id').eq('user_id', supaUser.id).then(({ data: cloudPurchases }) => {
            if (Array.isArray(cloudPurchases) && cloudPurchases.length > 0) {
              const cloudBookIds = cloudPurchases.map(p => p.book_id).filter(Boolean);
              purchasedBookIds = Array.from(new Set([...purchasedBookIds, ...cloudBookIds]));
              saveJSON(STORAGE_KEYS.purchasedBooks, purchasedBookIds);
              if (accountsDb[cleanEmail]) {
                accountsDb[cleanEmail].purchasedBookIds = purchasedBookIds;
                saveJSON(STORAGE_KEYS.usersDb, accountsDb);
              }
              if (typeof updateLibraryUI === 'function') updateLibraryUI();
            }
          }).catch(() => {});
        }
      }).catch(() => {});
    } catch (_) {}
  }`;

if (appJs.includes(appTarget)) {
  appJs = appJs.replace(appTarget, appReplacement);
  fs.writeFileSync('app.js', appJs, 'utf8');
  console.log('✅ Updated app.js with cloud purchases background sync');
} else {
  console.log('⚠️ Could not find exact appTarget in app.js');
}
