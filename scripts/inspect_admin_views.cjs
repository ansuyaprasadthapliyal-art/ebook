const fs = require('fs');
const html = fs.readFileSync('admin.html', 'utf8');

const regex = /<section\b[^>]*class="[^"]*admin-view[^"]*"[^>]*>([\s\S]*?)<\/section>/gi;
let m;
let count = 0;
while ((m = regex.exec(html)) !== null) {
  const openTag = m[0].match(/<section[^>]+>/)[0];
  console.log(`\nView #${++count}: ${openTag}`);
  
  // Extract all h2 and h3 inside this section
  const hMatches = m[1].match(/<h[2-4][^>]*>([\s\S]*?)<\/h[2-4]>/gi) || [];
  hMatches.forEach(h => console.log('  Heading:', h.replace(/<[^>]+>/g, '').trim()));
  
  // Extract summary text or card titles
  const cardTitles = m[1].match(/class="[^"]*(?:title|header|card-title|label)[^"]*"[^>]*>([\s\S]*?)<\/(?:div|span|h\d)>/gi) || [];
  console.log(`  Total sub-elements with title/label: ${cardTitles.length}`);
}
