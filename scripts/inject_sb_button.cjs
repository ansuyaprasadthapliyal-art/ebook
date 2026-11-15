const fs = require('fs');

let html = fs.readFileSync('admin.html', 'utf8');

const target = 'data-view="reports"';
const idx = html.indexOf(target);
console.log('Index of reports dock button:', idx);

if (idx !== -1) {
  const btnTagStart = html.lastIndexOf('<button', idx);
  console.log('Button tag start:', btnTagStart);
  console.log('Target button preview:', html.slice(btnTagStart, btnTagStart + 160));
  
  const sbBtn = '<button type="button" class="admin-dock-btn" data-view="supabase" title="Supabase Cloud Data" aria-label="Supabase Cloud"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg></button>\n        ';
  html = html.slice(0, btnTagStart) + sbBtn + html.slice(btnTagStart);
  fs.writeFileSync('admin.html', html, 'utf8');
  console.log('Successfully injected Supabase dock button!');
}
