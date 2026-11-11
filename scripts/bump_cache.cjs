const fs = require('fs');
const path = require('path');

const buildId = Date.now().toString(36);
const cacheName = `lirea-sanctuary-v648-${buildId}`;

['sw.js', 'public/sw.js'].forEach(p => {
  if (fs.existsSync(p)) {
    let content = fs.readFileSync(p, 'utf8');
    content = content.replace(/const CACHE_NAME = ['"][^'"]+['"];/, `const CACHE_NAME = '${cacheName}';`);
    fs.writeFileSync(p, content, 'utf8');
    console.log(`Updated cache name in ${p} to: ${cacheName}`);
  }
});
