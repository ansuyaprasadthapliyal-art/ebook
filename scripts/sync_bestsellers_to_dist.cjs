const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'shutabug_site');
const DIST = path.join(ROOT, 'dist');

function copyDirSync(src, dest) {
  if (!fs.existsSync(src)) return 0;
  fs.mkdirSync(dest, { recursive: true });
  let count = 0;
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      count += copyDirSync(s, d);
    } else {
      fs.copyFileSync(s, d);
      count += 1;
    }
  }
  return count;
}

if (!fs.existsSync(DIST) || !fs.existsSync(SRC)) {
  console.error('Missing dist/ or shutabug_site/');
  process.exit(1);
}

// 1. Copy gallery entry to dist/bestsellers/index.html and dist/bestsellers.html (with static /api/* & posthog guard for lireabooks.me)
let galleryHtml = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8');
const apiGuard = '<script>try{window.posthog={init:function(){},capture:function(){},identify:function(){},register:function(){},opt_out_capturing:function(){},has_opted_out_capturing:function(){return true;}};var _f=window.fetch;window.fetch=function(u){var s=typeof u==="string"?u:(u&&u.url)||String(u);if(s.indexOf("posthog.com")!==-1){return Promise.resolve(new Response("{}",{status:200,headers:{"Content-Type":"application/json"}}));}if(s.indexOf("_rsc=")!==-1){return Promise.resolve(new Response("",{status:200,headers:{"Content-Type":"text/x-component"}}));}if(s.indexOf("/api/pricing/fx-rates")!==-1){return Promise.resolve(new Response(JSON.stringify({rates:{USD:1,GBP:0.79,EUR:0.92,NGN:1550,INR:84,ZAR:18,KES:129,SAR:3.75,CAD:1.38}}),{status:200,headers:{"Content-Type":"application/json"}}));}if(s.indexOf("/api/")===0||s.indexOf(location.origin+"/api/")===0){return Promise.resolve(new Response(JSON.stringify({user:null,ok:true}),{status:200,headers:{"Content-Type":"application/json"}}));}return _f.apply(this,arguments);};}catch(e){}</script>';
if (!galleryHtml.includes('/api/pricing/fx-rates')) {
  galleryHtml = galleryHtml.replace('<script src="/ebook_pdp.js"', apiGuard + '<script src="/ebook_pdp.js"');
}
fs.mkdirSync(path.join(DIST, 'bestsellers'), { recursive: true });
fs.writeFileSync(path.join(DIST, 'bestsellers', 'index.html'), galleryHtml);
fs.writeFileSync(path.join(DIST, 'bestsellers.html'), galleryHtml);

// 2. Copy _next/ and covers/ into dist/
const nextCount = copyDirSync(path.join(SRC, '_next'), path.join(DIST, '_next'));
const coverCount = copyDirSync(path.join(SRC, 'covers'), path.join(DIST, 'covers'));

// 3. Copy & minify PDP & catalog assets
for (const file of ['books_meta.json', 'ebook_pdp.css', 'ebook_pdp.js']) {
  const s = path.join(SRC, file);
  if (!fs.existsSync(s)) continue;
  const dest = path.join(DIST, file);
  if (file.endsWith('.js') || file.endsWith('.css')) {
    let content = fs.readFileSync(s, 'utf8');
    try {
      const esbuild = require('esbuild');
      content = esbuild.transformSync(content, { loader: file.endsWith('.js') ? 'js' : 'css', minify: true }).code;
    } catch (e) {}
    fs.writeFileSync(dest, content);
  } else if (file === 'books_meta.json') {
    try {
      const parsed = JSON.parse(fs.readFileSync(s, 'utf8'));
      fs.writeFileSync(dest, JSON.stringify(parsed));
    } catch (e) {
      fs.copyFileSync(s, dest);
    }
  } else {
    fs.copyFileSync(s, dest);
  }
}

// 4. Write valid site.webmanifest & .nojekyll into dist/ (prevents GitHub Pages from skipping _next/)
fs.writeFileSync(
  path.join(DIST, 'site.webmanifest'),
  JSON.stringify({ name: 'Liréa Books Gallery', short_name: 'Liréa', start_url: '/bestsellers', display: 'standalone' })
);
fs.writeFileSync(path.join(DIST, '.nojekyll'), '');

console.log(`[postbuild] Synced /bestsellers (${nextCount} _next files, ${coverCount} covers, PDP + manifest) into dist/ for lireabooks.me!`);
