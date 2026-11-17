const fs = require('fs');
const lines = fs.readFileSync('style.css', 'utf8').split('\n');
console.log(lines.slice(28875, 28980).join('\n'));
