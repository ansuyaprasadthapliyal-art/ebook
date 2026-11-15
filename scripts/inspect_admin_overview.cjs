const fs = require('fs');
const html = fs.readFileSync('admin.html', 'utf8');

const overviewMatch = html.match(/<section\b[^>]*id="view-overview"[^>]*>([\s\S]*?)<\/section>/i);
if (overviewMatch) {
  const text = overviewMatch[1];
  console.log('--- Overview Section Cards & Stats ---');
  const cards = text.match(/<div[^>]*class="[^"]*(?:kpi|card|stat)[^"]*"[^>]*>[\s\S]*?<\/div>/gi) || [];
  cards.slice(0, 20).forEach((c, idx) => {
    const clean = c.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (clean) console.log(`${idx + 1}: ${clean.slice(0, 100)}`);
  });
}
