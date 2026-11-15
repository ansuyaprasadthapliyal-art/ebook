const fs = require('fs');

const pages = ['book.html', 'browse.html', 'categories.html', 'profile.html', 'admin.html'];
pages.forEach(p => {
  if (fs.existsSync(p)) {
    const c = fs.readFileSync(p, 'utf8');
    const scripts = c.match(/<script[^>]*src=[^>]*>/g) || [];
    console.log(`\n=== ${p} ===`);
    scripts.forEach(s => console.log(s));
  }
});
