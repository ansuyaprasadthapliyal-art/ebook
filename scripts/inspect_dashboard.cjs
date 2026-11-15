const fs = require('fs');

function inspectHtml(file) {
  const html = fs.readFileSync(file, 'utf8');
  console.log(`\n=== Inspecting ${file} ===`);
  
  // Find navigation links / tabs
  const tabRegex = /data-tab="([^"]+)"|id="tab-([^"]+)"|id="section-([^"]+)"/g;
  let match;
  const tabs = new Set();
  while ((match = tabRegex.exec(html)) !== null) {
    tabs.add(match[1] || match[2] || match[3]);
  }
  console.log('Tabs / Views found:', Array.from(tabs));

  // Find headings h1, h2, h3
  const hRegex = /<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi;
  const headings = [];
  while ((match = hRegex.exec(html)) !== null) {
    const text = match[1].replace(/<[^>]+>/g, '').trim();
    if (text) headings.push(text);
  }
  console.log('Headings sample (first 25):', headings.slice(0, 25));

  // Find card headers / stat widgets
  const cardRegex = /class="[^"]*(?:card|stat|metric|panel|widget)[^"]*"[^>]*>([\s\S]*?)<\/(?:div|section|article)>/gi;
  let cCount = 0;
  while ((match = cardRegex.exec(html)) !== null) {
    cCount++;
  }
  console.log('Total Card/Stat/Panel blocks:', cCount);
}

inspectHtml('admin.html');
inspectHtml('profile.html');
