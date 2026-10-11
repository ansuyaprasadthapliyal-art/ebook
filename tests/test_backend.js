const fs = require('fs');
const path = require('path');

// 1. Environment Parser
function parseEnv(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const content = fs.readFileSync(filePath, 'utf8');
  const result = {};
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const match = trimmed.match(/^([\w_]+)\s*=\s*(.*?)$/);
    if (match) {
      result[match[1]] = match[2].replace(/^["']|["']$/g, '');
    }
  }
  return result;
}

const rootDir = path.resolve(__dirname, '..');
const env = parseEnv(path.join(rootDir, '.env'));
const envTest = parseEnv(path.join(rootDir, '.env.test'));

const SUPABASE_URL = envTest.SUPABASE_URL || env.SUPABASE_URL || 'https://sftskqdgtwllhjtikmeo.supabase.co';
const ANON_KEY = envTest.SUPABASE_ANON_KEY || env.SUPABASE_ANON_KEY;
const SERVICE_KEY = envTest.SUPABASE_SERVICE_ROLE_KEY;

const USER_A_EMAIL = envTest.TEST_USER_A_EMAIL;
const USER_A_PASSWORD = envTest.TEST_USER_A_PASSWORD;
const USER_B_EMAIL = envTest.TEST_USER_B_EMAIL;
const USER_B_PASSWORD = envTest.TEST_USER_B_PASSWORD;

const ADMIN_EMAIL = envTest.TEST_ADMIN_EMAIL;
const ADMIN_PASSWORD = envTest.TEST_ADMIN_PASSWORD;

const TEST_BOOK_ID = 'think-and-grow-rich';

console.log('========================================================');
console.log('   Liréa Books — Supabase Backend Verification Suite     ');
console.log('========================================================');
console.log('Supabase Endpoint:', SUPABASE_URL);

if (!USER_A_EMAIL || !USER_A_PASSWORD || !USER_B_EMAIL || !USER_B_PASSWORD) {
  console.log('\n[!] Missing Test User Credentials in .env.test');
  console.log('--------------------------------------------------------');
  console.log('To run this live authentication & RLS test suite:');
  console.log('1. Go to your Supabase Dashboard -> Authentication -> Users');
  console.log('2. Click "Add user" -> "Create user"');
  console.log('3. Create User A (e.g. test_a@lireabooks.me) with "Auto Confirm User" CHECKED.');
  console.log('4. Create User B (e.g. test_b@lireabooks.me) with "Auto Confirm User" CHECKED.');
  console.log('5. (Optional) Create an Admin user: add user in Auth -> Users, then add');
  console.log('   their user_id to Table Editor -> admin_users.');
  console.log('6. Create a .env.test file in project root with:');
  console.log('   TEST_USER_A_EMAIL=test_a@lireabooks.me');
  console.log('   TEST_USER_A_PASSWORD=YourPasswordA123!');
  console.log('   TEST_USER_B_EMAIL=test_b@lireabooks.me');
  console.log('   TEST_USER_B_PASSWORD=YourPasswordB123!');
  console.log('   TEST_ADMIN_EMAIL=admin@lireabooks.me (optional)');
  console.log('   TEST_ADMIN_PASSWORD=AdminPassword123! (optional)');
  console.log('--------------------------------------------------------\n');
}

async function signIn(email, password) {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: {
      'apikey': ANON_KEY,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  if (!res.ok || !data.access_token) {
    throw new Error(`Sign-in failed for ${email} (HTTP ${res.status}): ${data.error_description || data.msg || JSON.stringify(data)}`);
  }
  return {
    token: data.access_token,
    user: data.user
  };
}

async function runTests() {
  const summary = [];
  let userA, userB, adminUser;
  let insertedBookByTest = false;
  let createdPaymentId = null;

  // ----------------------------------------------------
  // STEP 0: Authentication
  // ----------------------------------------------------
  console.log('\n[STEP 0] Authenticating Test Users...');
  if (!USER_A_EMAIL || !USER_B_EMAIL) {
    console.log('Aborting test run: User A & User B credentials are required in .env.test.');
    return;
  }

  try {
    userA = await signIn(USER_A_EMAIL, USER_A_PASSWORD);
    console.log(`  ✓ User A signed in: ${userA.user.email} (UUID: ${userA.user.id})`);
    userB = await signIn(USER_B_EMAIL, USER_B_PASSWORD);
    console.log(`  ✓ User B signed in: ${userB.user.email} (UUID: ${userB.user.id})`);
    summary.push({ test: 'User A & B Authentication', status: 'PASS', detail: 'JWT tokens acquired for User A & User B' });
  } catch (err) {
    console.error('  ✗ Authentication error:', err.message);
    summary.push({ test: 'User A & B Authentication', status: 'FAIL', detail: err.message });
    console.table(summary);
    return;
  }

  if (ADMIN_EMAIL && ADMIN_PASSWORD) {
    try {
      adminUser = await signIn(ADMIN_EMAIL, ADMIN_PASSWORD);
      console.log(`  ✓ Admin signed in: ${adminUser.user.email} (UUID: ${adminUser.user.id})`);
    } catch (err) {
      console.warn('  ! Admin sign-in failed (continuing without admin):', err.message);
    }
  }

  // ----------------------------------------------------
  // STEP 1: Verify / Prepare Test Book
  // ----------------------------------------------------
  console.log('\n[STEP 1] Checking Test Book Target in Catalog...');
  const checkBookRes = await fetch(`${SUPABASE_URL}/rest/v1/books?id=eq.${TEST_BOOK_ID}&select=*`, {
    headers: { 'apikey': ANON_KEY, 'Authorization': `Bearer ${ANON_KEY}` }
  });
  const bookData = await checkBookRes.json();
  const bookExists = Array.isArray(bookData) && bookData.length > 0;

  if (bookExists) {
    console.log(`  ✓ Test book "${TEST_BOOK_ID}" already exists in catalog.`);
  } else {
    if (adminUser) {
      console.log(`  Test book "${TEST_BOOK_ID}" missing. Inserting via Admin account...`);
      const insertBookRes = await fetch(`${SUPABASE_URL}/rest/v1/books`, {
        method: 'POST',
        headers: {
          'apikey': ANON_KEY,
          'Authorization': `Bearer ${adminUser.token}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=representation'
        },
        body: JSON.stringify({
          id: TEST_BOOK_ID,
          title: 'Think and Grow Rich',
          author: 'Napoleon Hill',
          category: 'Self-Help',
          format: 'pdf',
          is_paid: true,
          price_inr: 299,
          total_words: 68000,
          total_pages: 238
        })
      });
      if (insertBookRes.ok) {
        insertedBookByTest = true;
        console.log(`  ✓ Admin inserted test book "${TEST_BOOK_ID}" successfully.`);
      } else {
        const errJson = await insertBookRes.json().catch(() => ({}));
        console.warn(`  ! Could not insert test book via Admin: HTTP ${insertBookRes.status}:`, errJson);
      }
    } else {
      console.log('\n------------------------------------------------------------');
      console.log('[!] NOTE: Test book is not present in the books table.');
      console.log('To run payment & heartbeat tests, please add a book in the Table Editor:');
      console.log('  Table: books');
      console.log('  - id: think-and-grow-rich');
      console.log('  - title: Think and Grow Rich');
      console.log('  - author: Napoleon Hill');
      console.log('  - category: Self-Help');
      console.log('  - format: pdf');
      console.log('  - is_paid: true');
      console.log('  - price_inr: 299');
      console.log('  - total_words: 68000');
      console.log('  - total_pages: 238');
      console.log('(Alternatively, provide TEST_ADMIN_EMAIL and TEST_ADMIN_PASSWORD in .env.test)');
      console.log('------------------------------------------------------------\n');
    }
  }

  // ----------------------------------------------------
  // STEP 2: User A inserts a payment (status: 'pending')
  // ----------------------------------------------------
  console.log('\n[TEST 1] User A: Inserting pending payment...');
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/payments`, {
      method: 'POST',
      headers: {
        'apikey': ANON_KEY,
        'Authorization': `Bearer ${userA.token}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      },
      body: JSON.stringify({
        user_id: userA.user.id,
        book_id: TEST_BOOK_ID,
        amount_inr: 299,
        status: 'pending',
        upi_utr: 'TEST' + Date.now().toString().slice(-8)
      })
    });
    const data = await res.json();
    if (res.ok && Array.isArray(data) && data.length > 0) {
      createdPaymentId = data[0].id;
      console.log(`  ✓ Payment inserted: ID ${createdPaymentId}, Status: "${data[0].status}", Amount: ₹${data[0].amount_inr}`);
      summary.push({ test: 'User A Inserts Pending Payment', status: 'PASS', detail: `Created payment ID ${createdPaymentId}` });
    } else {
      console.error('  ✗ Payment insert failed:', res.status, data);
      summary.push({ test: 'User A Inserts Pending Payment', status: 'FAIL', detail: `HTTP ${res.status}: ${JSON.stringify(data)}` });
    }
  } catch (err) {
    console.error('  ✗ Payment insert error:', err.message);
    summary.push({ test: 'User A Inserts Pending Payment', status: 'FAIL', detail: err.message });
  }

  // ----------------------------------------------------
  // STEP 3: Confirm User B and Anonymous get 0 rows for User A's payment
  // ----------------------------------------------------
  console.log('\n[TEST 2] Verifying Payment Isolation (User B & Anonymous)...');
  try {
    // 3a. User B querying by specific payment ID
    const resB = await fetch(`${SUPABASE_URL}/rest/v1/payments?id=eq.${createdPaymentId}&select=*`, {
      headers: { 'apikey': ANON_KEY, 'Authorization': `Bearer ${userB.token}` }
    });
    const dataB = await resB.json();
    const userBSawZero = Array.isArray(dataB) && dataB.length === 0;
    console.log(`  ${userBSawZero ? '✓' : '✗'} User B querying payment ID ${createdPaymentId}: received ${dataB.length} rows`);

    // 3b. User B querying all payments (must not contain User A's records)
    const resBAll = await fetch(`${SUPABASE_URL}/rest/v1/payments?select=*`, {
      headers: { 'apikey': ANON_KEY, 'Authorization': `Bearer ${userB.token}` }
    });
    const dataBAll = await resBAll.json();
    const containsUserARow = Array.isArray(dataBAll) && dataBAll.some(p => p.user_id === userA.user.id);
    console.log(`  ${!containsUserARow ? '✓' : '✗'} User B querying all payments: returned ${dataBAll.length} rows (0 belong to User A)`);

    // 3c. Anonymous querying by payment ID
    const resAnon = await fetch(`${SUPABASE_URL}/rest/v1/payments?id=eq.${createdPaymentId}&select=*`, {
      headers: { 'apikey': ANON_KEY, 'Authorization': `Bearer ${ANON_KEY}` }
    });
    const dataAnon = await resAnon.json();
    const anonSawZero = Array.isArray(dataAnon) && dataAnon.length === 0;
    console.log(`  ${anonSawZero ? '✓' : '✗'} Anonymous querying payment ID ${createdPaymentId}: received ${dataAnon.length} rows`);

    const passed = userBSawZero && !containsUserARow && anonSawZero;
    summary.push({
      test: 'Payment Isolation (User B & Anon receive 0 rows)',
      status: passed ? 'PASS' : 'FAIL',
      detail: `User B rows: ${dataB.length}, Anon rows: ${dataAnon.length}, Leaked: ${containsUserARow}`
    });
  } catch (err) {
    console.error('  ✗ Isolation check error:', err.message);
    summary.push({ test: 'Payment Isolation', status: 'FAIL', detail: err.message });
  }

  // ----------------------------------------------------
  // STEP 4: User A gets explicit REJECTION when inserting into reading_sessions directly
  // ----------------------------------------------------
  console.log('\n[TEST 3] User A: Direct insert into reading_sessions must be REJECTED...');
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/reading_sessions`, {
      method: 'POST',
      headers: {
        'apikey': ANON_KEY,
        'Authorization': `Bearer ${userA.token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        user_id: userA.user.id,
        book_id: TEST_BOOK_ID,
        page_number: 1,
        valid_seconds: 20
      })
    });
    const data = await res.json().catch(() => ({}));
    const isRejected = (res.status === 401 || res.status === 403 || res.status === 400) && (data.code === '42501' || JSON.stringify(data).includes('policy'));
    console.log(`  HTTP Status: ${res.status}`);
    console.log(`  Postgres Error Code: ${data.code || 'N/A'}`);
    console.log(`  Database Error Message: "${data.message}"`);
    console.log(`  ${isRejected ? '✓' : '✗'} Direct client insert was explicitly REJECTED by RLS policy`);

    summary.push({
      test: 'Direct Insert into reading_sessions Rejected',
      status: isRejected ? 'PASS' : 'FAIL',
      detail: `HTTP ${res.status}, Code ${data.code}: ${data.message}`
    });
  } catch (err) {
    console.error('  ✗ Error:', err.message);
    summary.push({ test: 'Direct Insert into reading_sessions Rejected', status: 'FAIL', detail: err.message });
  }

  // ----------------------------------------------------
  // STEP 5: Call record_heartbeat with 100s -> Show exact error from 35s check
  // ----------------------------------------------------
  console.log('\n[TEST 4] User A: Calling record_heartbeat with 100 seconds (35s check)...');
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/record_heartbeat`, {
      method: 'POST',
      headers: {
        'apikey': ANON_KEY,
        'Authorization': `Bearer ${userA.token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        p_book_id: TEST_BOOK_ID,
        p_page: 1,
        p_seconds: 100
      })
    });
    const data = await res.json().catch(() => ({}));
    console.log(`  HTTP Status: ${res.status}`);
    console.log(`  Exact Database Error Message: "${data.message}"`);
    const rejectedBy35s = res.status >= 400 && data.message && data.message.includes('between 1 and 35 seconds');
    console.log(`  ${rejectedBy35s ? '✓' : '✗'} Rejected with exact 35-second validation error`);

    summary.push({
      test: 'record_heartbeat Rejects 100s (>35s check)',
      status: rejectedBy35s ? 'PASS' : 'FAIL',
      detail: `HTTP ${res.status}: ${data.message}`
    });
  } catch (err) {
    console.error('  ✗ Error:', err.message);
    summary.push({ test: 'record_heartbeat Rejects 100s', status: 'FAIL', detail: err.message });
  }

  // ----------------------------------------------------
  // STEP 6: Call record_heartbeat twice within 10s -> Show second is rejected
  // ----------------------------------------------------
  console.log('\n[TEST 5] User A: Calling record_heartbeat twice within 10 seconds (Rate Limit Check)...');
  try {
    // Call 1: valid 20s heartbeat
    console.log('  Sending 1st heartbeat (20 seconds)...');
    const res1 = await fetch(`${SUPABASE_URL}/rest/v1/rpc/record_heartbeat`, {
      method: 'POST',
      headers: {
        'apikey': ANON_KEY,
        'Authorization': `Bearer ${userA.token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        p_book_id: TEST_BOOK_ID,
        p_page: 1,
        p_seconds: 20
      })
    });
    const data1 = await res1.json().catch(() => ({}));
    console.log(`  1st Heartbeat Status: HTTP ${res1.status}, Response:`, data1);

    // Call 2: immediate second heartbeat (1s later)
    console.log('  Sending 2nd heartbeat immediately (< 10 seconds)...');
    const res2 = await fetch(`${SUPABASE_URL}/rest/v1/rpc/record_heartbeat`, {
      method: 'POST',
      headers: {
        'apikey': ANON_KEY,
        'Authorization': `Bearer ${userA.token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        p_book_id: TEST_BOOK_ID,
        p_page: 1,
        p_seconds: 20
      })
    });
    const data2 = await res2.json().catch(() => ({}));
    console.log(`  2nd Heartbeat Status: HTTP ${res2.status}`);
    console.log(`  Exact Database Error Message: "${data2.message}"`);

    const rateLimited = res2.status >= 400 && data2.message && data2.message.includes('at least 10 seconds apart');
    console.log(`  ${rateLimited ? '✓' : '✗'} Second heartbeat was rejected by 10-second spam protection`);

    summary.push({
      test: 'record_heartbeat Rate Limit (<10s Spam)',
      status: rateLimited ? 'PASS' : 'FAIL',
      detail: `HTTP ${res2.status}: ${data2.message}`
    });
  } catch (err) {
    console.error('  ✗ Error:', err.message);
    summary.push({ test: 'record_heartbeat Rate Limit', status: 'FAIL', detail: err.message });
  }

  // ----------------------------------------------------
  // STEP 7: Non-admin cannot read site_visits after visit logged
  // ----------------------------------------------------
  console.log('\n[TEST 6] Logging visit and confirming non-admin cannot read site_visits...');
  const testVisitorId = 'test-visitor-' + Date.now();
  try {
    // 7a. Log visit via public RPC
    const logRes = await fetch(`${SUPABASE_URL}/rest/v1/rpc/log_visit`, {
      method: 'POST',
      headers: {
        'apikey': ANON_KEY,
        'Authorization': `Bearer ${ANON_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        p_visitor_id: testVisitorId,
        p_path: '/reader/test-chapter',
        p_device: 'desktop',
        p_referrer: 'https://lireabooks.me'
      })
    });
    console.log(`  ✓ log_visit executed: HTTP ${logRes.status}`);

    // 7b. User A (non-admin) querying site_visits
    const resA = await fetch(`${SUPABASE_URL}/rest/v1/site_visits?select=*`, {
      headers: { 'apikey': ANON_KEY, 'Authorization': `Bearer ${userA.token}` }
    });
    const dataA = await resA.json();
    const userASawZero = Array.isArray(dataA) && dataA.length === 0;
    console.log(`  ${userASawZero ? '✓' : '✗'} User A (non-admin) reading site_visits: received ${dataA.length} rows`);

    // 7c. Anonymous querying site_visits
    const resAnonVisits = await fetch(`${SUPABASE_URL}/rest/v1/site_visits?select=*`, {
      headers: { 'apikey': ANON_KEY, 'Authorization': `Bearer ${ANON_KEY}` }
    });
    const dataAnonVisits = await resAnonVisits.json();
    const anonSawZero = Array.isArray(dataAnonVisits) && dataAnonVisits.length === 0;
    console.log(`  ${anonSawZero ? '✓' : '✗'} Anonymous reading site_visits: received ${dataAnonVisits.length} rows`);

    const passed = userASawZero && anonSawZero;
    summary.push({
      test: 'Non-Admin & Anon Blocked from site_visits',
      status: passed ? 'PASS' : 'FAIL',
      detail: `User A rows: ${dataA.length}, Anon rows: ${dataAnonVisits.length}`
    });
  } catch (err) {
    console.error('  ✗ Error:', err.message);
    summary.push({ test: 'Non-Admin Blocked from site_visits', status: 'FAIL', detail: err.message });
  }

  // ----------------------------------------------------
  // STEP 8: Cleanup test rows afterwards
  // ----------------------------------------------------
  console.log('\n[TEST 7] Cleaning up test rows...');
  try {
    const adminToken = adminUser ? adminUser.token : null;
    const cleanupKey = adminToken ? adminToken : SERVICE_KEY;

    if (cleanupKey) {
      const authHeader = adminToken ? `Bearer ${adminToken}` : `Bearer ${SERVICE_KEY}`;
      const apikeyHeader = adminToken ? ANON_KEY : SERVICE_KEY;

      if (createdPaymentId) {
        await fetch(`${SUPABASE_URL}/rest/v1/payments?id=eq.${createdPaymentId}`, {
          method: 'DELETE',
          headers: { 'apikey': apikeyHeader, 'Authorization': authHeader }
        });
        console.log(`  ✓ Deleted test payment ID ${createdPaymentId}`);
      }

      await fetch(`${SUPABASE_URL}/rest/v1/reading_sessions?user_id=eq.${userA.user.id}`, {
        method: 'DELETE',
        headers: { 'apikey': apikeyHeader, 'Authorization': authHeader }
      });
      await fetch(`${SUPABASE_URL}/rest/v1/daily_streaks?user_id=eq.${userA.user.id}`, {
        method: 'DELETE',
        headers: { 'apikey': apikeyHeader, 'Authorization': authHeader }
      });
      await fetch(`${SUPABASE_URL}/rest/v1/reading_progress?user_id=eq.${userA.user.id}`, {
        method: 'DELETE',
        headers: { 'apikey': apikeyHeader, 'Authorization': authHeader }
      });
      await fetch(`${SUPABASE_URL}/rest/v1/site_visits?visitor_id=eq.${testVisitorId}`, {
        method: 'DELETE',
        headers: { 'apikey': apikeyHeader, 'Authorization': authHeader }
      });
      console.log('  ✓ Cleaned up User A reading sessions, streaks, bookmarks, and site visits.');

      if (insertedBookByTest) {
        await fetch(`${SUPABASE_URL}/rest/v1/books?id=eq.${TEST_BOOK_ID}`, {
          method: 'DELETE',
          headers: { 'apikey': apikeyHeader, 'Authorization': authHeader }
        });
        console.log(`  ✓ Removed test book "${TEST_BOOK_ID}" from catalog.`);
      }

      summary.push({ test: 'Test Data Cleanup', status: 'PASS', detail: 'Admin cleaned up payment, sessions, and telemetry test rows' });
    } else {
      console.log('  [Notice] No admin or service key configured. Test rows created by User A can be removed manually:');
      console.log(`    - Table payments: ID ${createdPaymentId || 'N/A'}`);
      console.log(`    - Table reading_sessions: User ${userA.user.id}`);
      summary.push({ test: 'Test Data Cleanup', status: 'MANUAL', detail: 'Provide TEST_ADMIN credentials in .env.test for auto-cleanup' });
    }
  } catch (err) {
    console.error('  ✗ Cleanup error:', err.message);
    summary.push({ test: 'Test Data Cleanup', status: 'WARN', detail: err.message });
  }

  // ----------------------------------------------------
  // Summary Table
  // ----------------------------------------------------
  console.log('\n========================================================');
  console.log('                 FINAL TEST REPORT                      ');
  console.log('========================================================');
  console.table(summary);
}

runTests().catch(console.error);
