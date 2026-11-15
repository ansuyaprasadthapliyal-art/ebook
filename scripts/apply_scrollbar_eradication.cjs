const fs = require('fs');

const scrollbarCss = `
/* ========================================================
   UNIVERSAL CLEAN TACTILE SCROLLING (ZERO VISIBLE SCROLLBAR LINES)
   ======================================================== */
html, body, .admin-main-wrap, .admin-view, .admin-modal-form, .admin-table-responsive, aside, nav, div, section, main, article {
  scrollbar-width: none !important;
  -ms-overflow-style: none !important;
}

*::-webkit-scrollbar,
html::-webkit-scrollbar,
body::-webkit-scrollbar,
div::-webkit-scrollbar,
section::-webkit-scrollbar,
aside::-webkit-scrollbar {
  display: none !important;
  width: 0 !important;
  height: 0 !important;
  background: transparent !important;
}
`;

// 1. Update src/admin/admin.css
let adminCss = fs.readFileSync('src/admin/admin.css', 'utf8');
if (!adminCss.includes('ZERO VISIBLE SCROLLBAR LINES')) {
  adminCss = scrollbarCss + '\n' + adminCss;
  fs.writeFileSync('src/admin/admin.css', adminCss, 'utf8');
  console.log('1. Updated src/admin/admin.css with invisible scrollbar rules.');
}

// 2. Update admin.html inside first <style>
let adminHtml = fs.readFileSync('admin.html', 'utf8');
if (!adminHtml.includes('ZERO VISIBLE SCROLLBAR LINES')) {
  adminHtml = adminHtml.replace('<style>', '<style>\n' + scrollbarCss);
  fs.writeFileSync('admin.html', adminHtml, 'utf8');
  console.log('2. Updated admin.html with invisible scrollbar rules.');
}
