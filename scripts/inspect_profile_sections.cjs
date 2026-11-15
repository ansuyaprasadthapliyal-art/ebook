const fs = require('fs');
const html = fs.readFileSync('profile.html', 'utf8');

const regex = /<h[1-4][^>]*>([\s\S]*?)<\/h[1-4]>/gi;
let m;
console.log('=== Profile Sections & Titles ===');
while ((m = regex.exec(html)) !== null) {
  console.log(' - ', m[1].replace(/<[^>]+>/g, '').trim());
}
