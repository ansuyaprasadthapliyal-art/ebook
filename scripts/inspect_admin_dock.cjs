const fs = require('fs');

let html = fs.readFileSync('admin.html', 'utf8');

// 1. Locate sidebar dock buttons
const sidebarDockRegex = /<aside class="admin-floating-dock"[^>]*>([\s\S]*?)<\/aside>/i;
const dockMatch = html.match(sidebarDockRegex);

if (dockMatch) {
  console.log('Found dock menu. Checking existing buttons:');
  const btns = dockMatch[1].match(/<button[^>]+data-view="[^"]+"[^>]*>[\s\S]*?<\/button>/gi) || [];
  btns.forEach(b => console.log(' ', b.replace(/\s+/g, ' ').slice(0, 80)));
}
