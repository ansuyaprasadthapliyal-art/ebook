const fs = require('fs');

const appJs = fs.readFileSync('app.js', 'utf8');
const indexHtml = fs.readFileSync('index.html', 'utf8');

console.log('=== 1. URL Query Param Routing Analysis ===');
const urlMatchesApp = [];
const linesApp = appJs.split('\n');
linesApp.forEach((l, i) => {
  if (l.includes('URLSearchParams') || l.includes('location.search') || l.includes('location.hash')) {
    urlMatchesApp.push(`app.js:${i+1}: ${l.trim()}`);
  }
});
console.log('app.js routing matches:', urlMatchesApp.slice(0, 10));

const urlMatchesHtml = [];
const linesHtml = indexHtml.split('\n');
linesHtml.forEach((l, i) => {
  if (l.includes('URLSearchParams') || l.includes('location.search') || l.includes('location.hash')) {
    urlMatchesHtml.push(`index.html:${i+1}: ${l.trim()}`);
  }
});
console.log('index.html routing matches:', urlMatchesHtml.slice(0, 10));

console.log('\n=== 2. Global Window Functions & Interop ===');
// Check functions attached to window in app.js
const windowFuncs = [];
linesApp.forEach((l, i) => {
  const m = l.match(/window\.([a-zA-Z0-9_$]+)\s*=/);
  if (m) {
    windowFuncs.push(m[1]);
  }
});
console.log('Total window globals in app.js:', windowFuncs.length);
console.log('Sample window globals:', [...new Set(windowFuncs)].slice(0, 25));

console.log('\n=== 3. Inline onclick Handlers in index.html ===');
const onclicks = [];
linesHtml.forEach((l, i) => {
  const m = l.match(/onclick="([^"]+)"/);
  if (m) {
    onclicks.push(m[1]);
  }
});
console.log('Total inline onclicks in index.html:', onclicks.length);
const onclickNames = onclicks.map(c => {
  const first = c.split('(')[0].replace(/if\s*\([^)]*\)\s*/, '').trim();
  return first;
});
console.log('Unique onclick targets:', [...new Set(onclickNames)].slice(0, 20));

console.log('\n=== 4. DOM Elements referenced in app.js ===');
const getElMatches = [];
linesApp.forEach((l, i) => {
  const m = l.match(/document\.getElementById\(['"]([^'"]+)['"]\)/);
  if (m) getElMatches.push(m[1]);
});
console.log('Total getElementById calls in app.js:', getElMatches.length);
console.log('Unique element IDs in app.js:', [...new Set(getElMatches)].length);
