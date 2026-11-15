const fs = require('fs');
const html = fs.readFileSync('admin.html', 'utf8');

// Find all elements with class containing 'nav', 'sidebar', 'menu'
const sidebarMatch = html.match(/<aside[\s\S]*?<\/aside>/i) || html.match(/<nav[\s\S]*?<\/nav>/i);
if (sidebarMatch) {
  console.log('Sidebar/Nav block sample:');
  console.log(sidebarMatch[0].slice(0, 1500));
}

// Find main sections
const sections = html.match(/<(?:section|div)[^>]+id="[^"]+"[^>]*>/g) || [];
console.log('\nTop IDs with tags:');
sections.slice(0, 30).forEach(s => console.log(' ', s));
