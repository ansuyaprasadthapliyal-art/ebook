const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

// 1. Remove .lirea-ecom-btn-preview buttons from all cards
const previewBtnRegex = /<button type="button" class="lirea-ecom-btn-preview"[\s\S]*?<\/button>/gi;
const count = (html.match(previewBtnRegex) || []).length;
console.log('Found preview buttons in index.html:', count);

html = html.replace(previewBtnRegex, '');

// 2. Update .lirea-ecom-btn-bag text from "Buy Edition" to "View Edition"
html = html.replace(/<span>Buy Edition<\/span>/g, '<span>View Edition</span>');

// 3. Update CSS so .lirea-ecom-btn-bag is full-width (width: 100%) and doesn't overflow
const oldCssSnippet = '.lirea-ecom-btn-row {';
const newCssSnippet = `.lirea-ecom-btn-row {
  display: flex;
  width: 100%;
}
.lirea-ecom-btn-bag {
  flex: 1 1 100% !important;
  width: 100% !important;
  justify-content: center !important;
  text-align: center !important;
  padding: 8px 12px !important;
  font-size: 0.82rem !important;
}`;

if (html.includes(oldCssSnippet)) {
  html = html.replace(oldCssSnippet, newCssSnippet);
  console.log('Updated .lirea-ecom-btn-row CSS.');
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('Successfully cleaned outer card buttons in index.html!');
