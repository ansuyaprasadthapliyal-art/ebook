const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');
const count = (html.match(/lirea-ecom-btn-preview/g) || []).length;
console.log('Count of lirea-ecom-btn-preview in index.html:', count);

if (count > 0) {
  html = html.replace(/<button[^>]*class="[^"]*lirea-ecom-btn-preview[^"]*"[\s\S]*?<\/button>/gi, '');
  fs.writeFileSync('index.html', html, 'utf8');
  console.log('Cleaned all lirea-ecom-btn-preview buttons from index.html');
}

let distHtml = fs.readFileSync('dist/index.html', 'utf8');
const distCount = (distHtml.match(/lirea-ecom-btn-preview/g) || []).length;
console.log('Count of lirea-ecom-btn-preview in dist/index.html:', distCount);
if (distCount > 0) {
  distHtml = distHtml.replace(/<button[^>]*class="[^"]*lirea-ecom-btn-preview[^"]*"[\s\S]*?<\/button>/gi, '');
  fs.writeFileSync('dist/index.html', distHtml, 'utf8');
  console.log('Cleaned dist/index.html as well');
}
