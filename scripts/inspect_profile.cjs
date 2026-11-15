const fs = require('fs');
const html = fs.readFileSync('profile.html', 'utf8');

console.log('--- Profile Headings & Subsections ---');
const hRegex = /<(h[1-4]|div|section)[^>]*class="([^"]*)"[^>]*>([\s\S]*?)<\/\1>/gi;
let m;
const classes = new Set();
while ((m = hRegex.exec(html)) !== null) {
  if (m[2].includes('card') || m[2].includes('section') || m[2].includes('title') || m[2].includes('header')) {
    classes.add(m[2]);
  }
}
console.log('Profile card/section classes:', Array.from(classes).slice(0, 30));

// Find form fields, buttons, and user data elements
const inputs = html.match(/<input[^>]+>/g) || [];
console.log('\nInputs in profile.html:');
inputs.forEach(i => console.log(' ', i.slice(0, 100)));
