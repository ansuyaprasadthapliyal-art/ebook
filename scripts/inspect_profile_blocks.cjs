const fs = require('fs');
const html = fs.readFileSync('profile.html', 'utf8');

const regex = /<(?:section|div)[^>]+class="[^"]*(?:profile-main-card|profile-emails-section|profile-dpdp-section|profile-card-footer-nav|profile-book)[^"]*"[^>]*>([\s\S]*?)<\/(?:section|div)>/gi;
let m;
let c = 0;
while ((m = regex.exec(html)) !== null) {
  const preview = m[0].slice(0, 300).replace(/\s+/g, ' ');
  console.log(`\nBlock #${++c}:`, preview);
}
