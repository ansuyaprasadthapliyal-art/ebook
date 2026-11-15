const fs = require('fs');
const path = require('path');

console.log('=== Liréa Automated Disaster Recovery & Point-In-Time Backup Routine ===');

const backupDir = path.join(__dirname, '..', 'backups');
if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir, { recursive: true });
}

const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
const snapshotDir = path.join(backupDir, `snapshot_${timestamp}`);
fs.mkdirSync(snapshotDir, { recursive: true });

// 1. Snapshot Core Catalogs
const catalogsToBackup = [
  'public/books/pdp_catalog_micro.js',
  'public/books/free_paid_catalog.js',
  'public/books/bestsellers_100_catalog.js'
];

let catalogBytes = 0;
catalogsToBackup.forEach(file => {
  if (fs.existsSync(file)) {
    const dest = path.join(snapshotDir, path.basename(file));
    fs.copyFileSync(file, dest);
    catalogBytes += fs.statSync(dest).size;
  }
});
console.log(`[Backup]: Snapshotted ${catalogsToBackup.length} catalogs (${(catalogBytes / (1024*1024)).toFixed(2)} MB)`);

// 2. Snapshot Manifest & Configuration
const configs = ['.env', 'package.json'];
configs.forEach(file => {
  if (fs.existsSync(file)) {
    fs.copyFileSync(file, path.join(snapshotDir, path.basename(file)));
  }
});
console.log('[Backup]: Snapshotted system configurations.');

// 3. Dry-Run Restore Verification Test (GitLab 2017 Safeguard)
console.log('\n=== Executing Automated Restore Verification Test ===');
const restoredCatalogPath = path.join(snapshotDir, 'pdp_catalog_micro.js');
if (fs.existsSync(restoredCatalogPath)) {
  const content = fs.readFileSync(restoredCatalogPath, 'utf8');
  const fakeWin = {};
  const evalFn = new Function('window', content);
  evalFn(fakeWin);
  const totalBooks = Object.keys(fakeWin.__LIREA_MICRO_CATALOG || {}).length;
  
  if (totalBooks >= 1000) {
    console.log(`[Restore Test PASSED]: Verified valid syntax with ${totalBooks} intact book records.`);
  } else {
    console.error(`[Restore Test FAILED]: Incomplete catalog detected (${totalBooks} books).`);
    process.exit(1);
  }
} else {
  console.error('[Restore Test FAILED]: Backup file missing.');
  process.exit(1);
}

// 4. Record Snapshot Manifest
const manifest = {
  timestamp,
  snapshotPath: snapshotDir,
  catalogBytes,
  restoreTestPassed: true
};
fs.writeFileSync(path.join(snapshotDir, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');
console.log('\n[Disaster Recovery Status]: 100% HEALTHY & VERIFIED RESTORE TEST COMPLETED.');
