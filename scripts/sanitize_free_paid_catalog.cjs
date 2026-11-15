const fs = require('fs');

const path = 'books/free_paid_catalog.js';
const content = fs.readFileSync(path, 'utf8');

function extractArray(str, startIndex) {
  const openBracket = str.indexOf('[', startIndex);
  if (openBracket === -1) return null;
  let depth = 0;
  let inString = false;
  let escape = false;

  for (let i = openBracket; i < str.length; i++) {
    const ch = str[i];
    if (escape) {
      escape = false;
      continue;
    }
    if (ch === '\\') {
      escape = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (!inString) {
      if (ch === '[') depth++;
      else if (ch === ']') {
        depth--;
        if (depth === 0) {
          return str.substring(openBracket, i + 1);
        }
      }
    }
  }
  return null;
}

const freeStart = content.indexOf('const FREE_BOOKS =');
const paidStart = content.indexOf('const PAID_BOOKS =');

const freeStr = extractArray(content, freeStart);
const paidStr = extractArray(content, paidStart);

console.log('Extracted freeStr length:', freeStr ? freeStr.length : 'null');
console.log('Extracted paidStr length:', paidStr ? paidStr.length : 'null');

const freeBooks = JSON.parse(freeStr);
const paidBooks = JSON.parse(paidStr);

console.log(`Parsed ${freeBooks.length} free books and ${paidBooks.length} paid books.`);

const cleanFree = freeBooks.map(b => {
  const copy = { ...b };
  delete copy.chapters;
  return copy;
});

const cleanPaid = paidBooks.map(b => {
  const copy = { ...b };
  delete copy.chapters;
  return copy;
});

const output = `/**
 * Liréa Books - Dedicated Masterworks (Free) & Premier Editions (Paid) Metadata Engine
 */
(function() {
  'use strict';
  const FREE_BOOKS = ${JSON.stringify(cleanFree, null, 2)};
  const PAID_BOOKS = ${JSON.stringify(cleanPaid, null, 2)};

  window.FREE_BOOKS_CATALOG = FREE_BOOKS;
  window.PAID_BOOKS_CATALOG = PAID_BOOKS;
})();
`;

fs.writeFileSync(path, output, 'utf8');
console.log(`✅ Successfully sanitized ${path}! Size reduced from ${(content.length / (1024*1024)).toFixed(1)} MB to ${(output.length / 1024).toFixed(1)} KB`);
