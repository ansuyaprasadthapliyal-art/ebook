const fs = require('fs');

// 1. Update src/main.js
let mainJs = fs.readFileSync('src/main.js', 'utf8');
if (!mainJs.includes('anti-inspect.js')) {
  mainJs = "import './security/anti-inspect.js';\n" + mainJs;
  fs.writeFileSync('src/main.js', mainJs, 'utf8');
  console.log('✅ Added anti-inspect to src/main.js');
}

// 2. Add to HTML pages
const htmlPages = ['index.html', 'book.html', 'browse.html', 'categories.html', 'profile.html', 'admin.html'];
const scriptTag = '<script type="module" src="/src/security/anti-inspect.js"></script>';

htmlPages.forEach(p => {
  if (fs.existsSync(p)) {
    let html = fs.readFileSync(p, 'utf8');
    if (!html.includes('anti-inspect.js')) {
      html = html.replace('</head>', `  ${scriptTag}\n</head>`);
      fs.writeFileSync(p, html, 'utf8');
      console.log(`✅ Injected anti-inspect shield into ${p}`);
    }
  }
});
