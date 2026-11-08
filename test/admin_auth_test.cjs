const assert = require('assert');

// Mock localStorage
const storage = {};
global.localStorage = {
  getItem: (k) => storage[k] || null,
  setItem: (k, v) => { storage[k] = String(v); },
  removeItem: (k) => { delete storage[k]; }
};

global.window = {
  dispatchEvent: () => {},
  location: { href: '' }
};

// Test using direct module loading
async function runTests() {
  console.log('Testing adminAuth logic...');
  const { authenticateAdmin, getStoredAdminSession } = await import('../src/admin/adminAuth.js');

  // Test 1: Master Key
  const s1 = await authenticateAdmin('meenakshiji@shivam75051864191355141111989109');
  assert(s1.authenticated === true, 'Master key authentication failed');
  assert(s1.role === 'SUPER_ADMIN', 'Role mismatch');
  console.log('✓ PASS: Master key authenticates successfully');

  // Test 2: Master Identifier
  const s2 = await authenticateAdmin('shivam@meenakshi1355141111989109');
  assert(s2.authenticated === true, 'Master identifier authentication failed');
  console.log('✓ PASS: Master identifier authenticates successfully');

  // Test 3: Session stored
  const stored = getStoredAdminSession();
  assert(stored && stored.authenticated === true, 'Stored session verification failed');
  console.log('✓ PASS: Stored session retrieved from localStorage');

  // Test 4: Rejects bad password
  let failed = false;
  try {
    await authenticateAdmin('wrong_password_123');
  } catch (e) {
    failed = true;
    assert(e.message === 'Invalid Master Security Key.');
  }
  assert(failed, 'Should have rejected invalid password');
  console.log('✓ PASS: Invalid password rejected');

  console.log('\nAll 4 AdminAuth tests passed successfully!');
}

runTests().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
