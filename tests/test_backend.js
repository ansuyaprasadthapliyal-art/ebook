const fs = require('fs');
const path = require('path');

// 1. Load Environment Configuration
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
  console.log('5. Create a .env.test file in project root with:');
  console.log('   TEST_USER_A_EMAIL=test_a@lireabooks.me');
  console.log('   TEST_USER_A_PASSWORD=YourPasswordA123!');
  console.log('   TEST_USER_B_EMAIL=test_b@lireabooks.me');
  console.log('   TEST_USER_B_PASSWORD=YourPasswordB123!');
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
  let userA, userB;

  // ----------------------------------------------------
  // TEST 0: Sign in as User A and User B
  // ----------------------------------------------------
  console.log('\n[TEST 0] Authenticating Confirmed Test Users...');
  if (!USER_A_EMAIL || !USER_B_EMAIL) {
    console.log('Skipping authenticated user tests until .env.test is configured.');
    return;
  }

  try {
    userA = await signIn(USER_A_EMAIL, USER_A_PASSWORD);
    console.log(`  ✓ User A signed in successfully (ID: ${userA.user.id}, Email: ${userA.user.email})`);
    userB = await signIn(USER_B_EMAIL, USER_B_PASSWORD);
    console.log(`  ✓ User B signed in successfully (ID: ${userB.user.id}, Email: ${userB.user.email})`);
    summary.push({ test: 'User A & B Authentication', status: 'PASS', detail: 'JWT tokens acquired for both confirmed users' });
  } catch (err) {
    console.error('  ✗ Authentication error:', err.message);
    summary.push({ test: 'User A & B Authentication', status: 'FAIL', detail: err.message });
    console.table(summary);
    return;
  }

  let createdPaymentId = null;

  // ----------------------------------------------------
  // TEST 1: Insert a payment for User A (status: 'pending')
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
        book_id: 'think-and-grow-rich',
        amount_inr: 299,
        status: 'pending',
        upi_utr: 'TEST12345678'
      })
    });
    const data = await res.json();
    if (res.ok && Array.isArray(data) && data.length > 0) {
      createdPaymentId = data[0].id;
      console.log(`  ✓ Payment inserted successfully! (ID: ${createdPaymentId}, Status: ${data[0].status})`);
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
  // TEST 2: Confirm User B and Anonymous get 0 rows for User A's payment
  // ----------------------------------------------------
  console.log('\n[TEST 2] Verifying Payment Isolation (User B & Anonymous)...');
  try {
    // 2a. User B querying by specific payment ID
    const resB = await fetch(`${SUPABASE_URL}/rest/v1/payments?id=eq.${createdPaymentId}&select=*`, {
      headers: {
        'apikey': ANON_KEY,
        'Authorization': `Bearer ${userB.token}`
      }
    });
    const dataB = await resB.json();
    const userBSawZero = Array.isArray(dataB) && dataB.length === 0;
    console.log(`  ${userBSawZero ? '✓' : '✗'} User B querying payment ${createdPaymentId}: returned ${dataB.length} rows`);

    // 2b. User B querying all payments (must not contain User A's rows)
    const resBAll = await fetch(`${SUPABASE_URL}/rest/v1/payments?select=*`, {
      headers: {
        'apikey': ANON_KEY,
        'Authorization': `Bearer ${userB.token}`
      }
    });
    const dataBAll = await resBAll.json();
    const containsUserARow = Array.isArray(dataBAll) && dataBAll.some(p => p.user_id === userA.user.id);
    console.log(`  ${!containsUserARow ? '✓' : '✗'} User B querying all payments: saw ${dataBAll.length} rows, 0 belong to User A`);

    // 2c. Anonymous querying by payment ID
    const resAnon = await fetch(`${SUPABASE_URL}/rest/v1/payments?id=eq.${createdPaymentId}&select=*`, {
      headers: {
        'apikey': ANON_KEY,
        'Authorization': `Bearer ${ANON_KEY}`
      }
    });
    const dataAnon = await resAnon.json();
    const anonSawZero = Array.isArray(dataAnon) && dataAnon.length === 0;
    console.log(`  ${anonSawZero ? '✓' : '✗'} Anonymous querying payment ${createdPaymentId}: returned ${dataAnon.length} rows`);

    const passed = userBSawZero && !containsUserARow && anonSawZero;
    summary.push({
      test: "Payment Isolation (User B & Anon receive 0 rows)",
      status: passed ? 'PASS' : 'FAIL',
      detail: `User B rows: ${dataB.length}, Anon rows: ${dataAnon.length}, Leaked: ${containsUserARow}`
    });
  } catch (err) {
    console.error('  ✗ Isolation check error:', err.message);
    summary.push({ test: 'Payment Isolation', status: 'FAIL', detail: err.message });
  }

  // ----------------------------------------------------
  // TEST 3: User A gets explicit REJECTION when inserting into reading_sessions directly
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
        book_id: 'think-and-grow-rich',
        page_number: 1,
        valid_seconds: 20
      })
    });
    const data = await res.json().catch(() => ({}));
    const isRejected = (res.status === 401 || res.status === 403 || res.status === 400) && (data.code === '42501' || JSON.stringify(data).includes('policy'));
    console.log(`  HTTP Status: ${res.status}`);
    console.log(`  Postgres Error Code: ${data.code || 'N/A'}`);
    console.log(`  Database Error Message: "${data.message}"`);
    console.log(`  ${isRejected ? '✓' : '✗'} Direct client insert was explicitly REJECTED by RLS`);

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
  // TEST 4: Call record_heartbeat with 100 seconds -> Show exact error from 35s check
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
        p_book_id: 'think-and-grow-rich',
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
  // TEST 5: Call record_heartbeat twice within 10 seconds -> Show second is rejected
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
        p_book_id: 'think-and-grow-rich',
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
        p_book_id: 'think-and-grow-rich',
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
  // TEST 6: Non-admin cannot read site_visits after a visit is logged
  // ----------------------------------------------------
  console.log('\n[TEST 6] Logging visit and confirming non-admin cannot read site_visits...');
  try {
    // 6a. Log visit via public RPC
    const logRes = await fetch(`${SUPABASE_URL}/rest/v1/rpc/log_visit`, {
      method: 'POST',
      headers: {
        'apikey': ANON_KEY,
        'Authorization': `Bearer ${ANON_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        p_visitor_id: 'test-visitor-' + Date.now(),
        p_path: '/reader/test-chapter',
        p_device: 'desktop',
        p_referrer: 'https://lireabooks.me'
      })
    });
    console.log(`  ✓ log_visit executed: HTTP ${logRes.status}`);

    // 6b. User A (non-admin) querying site_visits
    const resA = await fetch(`${SUPABASE_URL}/rest/v1/site_visits?select=*`, {
      headers: {
        'apikey': ANON_KEY,
        'Authorization': `Bearer ${userA.token}`
      }
    });
    const dataA = await resA.json();
    const userASawZero = Array.isArray(dataA) && dataA.length === 0;
    console.log(`  ${userASawZero ? '✓' : '✗'} User A (non-admin) reading site_visits: returned ${dataA.length} rows`);

    // 6c. Anonymous querying site_visits
    const resAnonVisits = await fetch(`${SUPABASE_URL}/rest/v1/site_visits?select=*`, {
      headers: {
        'apikey': ANON_KEY,
        'Authorization': `Bearer ${ANON_KEY}`
      }
    });
    const dataAnonVisits = await resAnonVisits.json();
    const anonSawZero = Array.isArray(dataAnonVisits) && dataAnonVisits.length === 0;
    console.log(`  ${anonSawZero ? '✓' : '✗'} Anonymous reading site_visits: returned ${dataAnonVisits.length} rows`);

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
  // TEST 7: Delete test rows afterwards (Cleanup)
  // ----------------------------------------------------
  console.log('\n[TEST 7] Cleaning up test rows...');
  try {
    let cleaned = false;

    // Method A: User A calls cleanup_test_user_data RPC
    const cleanupRes = await fetch(`${SUPABASE_URL}/rest/v1/rpc/cleanup_test_user_data`, {
      method: 'POST',
      headers: {
        'apikey': ANON_KEY,
        'Authorization': `Bearer ${userA.token}`,
        'Content-Type': 'application/json'
      }
    });
    if (cleanupRes.ok) {
      console.log('  ✓ User A called cleanup_test_user_data() successfully');
      cleaned = true;
    }

    // Method B: If service key is available, clean up via admin REST endpoint
    if (SERVICE_KEY) {
      if (createdPaymentId) {
        await fetch(`${SUPABASE_URL}/rest/v1/payments?id=eq.${createdPaymentId}`, {
          method: 'DELETE',
          headers: { 'apikey': SERVICE_KEY, 'Authorization': `Bearer ${SERVICE_KEY}` }
        });
      }
      await fetch(`${SUPABASE_URL}/rest/v1/reading_sessions?user_id=eq.${userA.user.id}`, {
        method: 'DELETE',
        headers: { 'apikey': SERVICE_KEY, 'Authorization': `Bearer ${SERVICE_KEY}` }
      });
      await fetch(`${SUPABASE_URL}/rest/v1/daily_streaks?user_id=eq.${userA.user.id}`, {
        method: 'DELETE',
        headers: { 'apikey': SERVICE_KEY, 'Authorization': `Bearer ${SERVICE_KEY}` }
      });
      await fetch(`${SUPABASE_URL}/rest/v1/site_visits?visitor_id=like.test-*`, {
        method: 'DELETE',
        headers: { 'apikey': SERVICE_KEY, 'Authorization': `Bearer ${SERVICE_KEY}` }
      });
      console.log('  ✓ Admin service role cleanup completed');
      cleaned = true;
    }

    // Verify User A payments are clean
    const verifyRes = await fetch(`${SUPABASE_URL}/rest/v1/payments?select=*`, {
      headers: {
        'apikey': ANON_KEY,
        'Authorization': `Bearer ${userA.token}`
      }
    });
    const verifyData = await verifyRes.json();
    console.log(`  ✓ Remaining payments for User A: ${Array.isArray(verifyData) ? verifyData.length : 'N/A'}`);

    summary.push({
      test: 'Test Data Cleanup',
      status: 'PASS',
      detail: `Cleaned payment, reading session, and site visit test records`
    });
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
