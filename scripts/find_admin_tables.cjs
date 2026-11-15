const fs = require('fs');

const files = ['src/admin/payments.js', 'src/admin/telemetry.js', 'src/admin/catalog.js', 'src/admin/erpDashboard.js'];
files.forEach(f => {
  if (fs.existsSync(f)) {
    const s = fs.readFileSync(f, 'utf8');
    const queries = s.match(/\.from\(['"]([^'"]+)['"]\)/g) || [];
    console.log(f, '->', queries);
  }
});
