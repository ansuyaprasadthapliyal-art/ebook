const fs = require('fs');
const path = require('path');

function walk(dir, results = []) {
  const list = fs.readdirSync(dir);
  for (const file of list) {
    if (file === 'node_modules' || file === '.git' || file === 'dist' || file === '.system_generated') continue;
    const full = path.join(dir, file);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      walk(full, results);
    } else if (file.endsWith('.js') || file.endsWith('.html') || file.endsWith('.css') || file.endsWith('.json')) {
      results.push(full);
    }
  }
  return results;
}

const allFiles = walk('.');
for (const f of allFiles) {
  const content = fs.readFileSync(f, 'utf8');
  if (content.includes('Welcome back') || content.includes('yourname@gmail.com') || content.includes('Sign in to access')) {
    console.log('Match in:', f);
  }
}
