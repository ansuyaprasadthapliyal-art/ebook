const fs = require('fs');
const path = require('path');

// CLI helper to update any book's cover, title, description, or price across catalogs
const args = process.argv.slice(2);
const params = {};
args.forEach(arg => {
  if (arg.startsWith('--')) {
    const [k, v] = arg.slice(2).split('=');
    params[k] = v ? v.replace(/^"|"$/g, '') : true;
  }
});

const bookId = params.id;
const newCover = params.cover;
const newTitle = params.title;
const newAuthor = params.author;
const newPrice = params.price;
const newDesc = params.desc;

if (!bookId) {
  console.log(`
Usage:
  node scripts/sync_book_edit.cjs --id=<book-id> [--cover=<url>] [--title=<title>] [--author=<author>] [--price=<price>] [--desc=<description>]

Examples:
  node scripts/sync_book_edit.cjs --id=bestseller-78 --cover=covers/bestseller-78.jpg
  node scripts/sync_book_edit.cjs --id=bestseller-2 --cover=covers/bestseller-2.jpg --title="1984"
`);
  process.exit(0);
}

console.log(`Updating book "${bookId}"...`);

// 1. Update src/admin/real_books_catalog.json
const adminCatPath = path.join(process.cwd(), 'src', 'admin', 'real_books_catalog.json');
if (fs.existsSync(adminCatPath)) {
  const adminBooks = JSON.parse(fs.readFileSync(adminCatPath, 'utf8'));
  const target = adminBooks.find(b => b.id === bookId);
  if (target) {
    if (newCover) { target.cover = newCover; target.coverUrl = newCover; }
    if (newTitle) target.title = newTitle;
    if (newAuthor) target.author = newAuthor;
    if (newPrice) target.price = newPrice;
    if (newDesc) target.description = newDesc;
    fs.writeFileSync(adminCatPath, JSON.stringify(adminBooks, null, 2));
    console.log(`✓ Updated src/admin/real_books_catalog.json`);
  }
}

// 2. Update books/bestsellers_100_catalog.js & public/books/bestsellers_100_catalog.js
const b100Paths = [
  path.join(process.cwd(), 'books', 'bestsellers_100_catalog.js'),
  path.join(process.cwd(), 'public', 'books', 'bestsellers_100_catalog.js')
];

b100Paths.forEach(p => {
  if (fs.existsSync(p)) {
    let content = fs.readFileSync(p, 'utf8');
    if (newCover) {
      const reCover = new RegExp(`(id:\\s*['"]${bookId}['"][\\s\\S]*?coverUrl:\\s*['"])[^'"]+(['"])`);
      content = content.replace(reCover, `$1${newCover}$2`);
    }
    if (newTitle) {
      const reTitle = new RegExp(`(id:\\s*['"]${bookId}['"][\\s\\S]*?title:\\s*['"])[^'"]+(['"])`);
      content = content.replace(reTitle, `$1${newTitle}$2`);
    }
    fs.writeFileSync(p, content);
    console.log(`✓ Updated ${p}`);
  }
});

// 3. Update individual book JSON in books/ and public/books/
const indPaths = [
  path.join(process.cwd(), 'books', `${bookId}.json`),
  path.join(process.cwd(), 'public', 'books', `${bookId}.json`)
];

indPaths.forEach(p => {
  if (fs.existsSync(p)) {
    try {
      const data = JSON.parse(fs.readFileSync(p, 'utf8'));
      if (newCover) { data.coverUrl = newCover; data.cover = newCover; }
      if (newTitle) data.title = newTitle;
      if (newAuthor) data.author = newAuthor;
      if (newPrice) data.price = newPrice;
      if (newDesc) data.description = newDesc;
      fs.writeFileSync(p, JSON.stringify(data, null, 2));
      console.log(`✓ Updated ${p}`);
    } catch (e) {}
  }
});

console.log(`Successfully synced "${bookId}" across all catalogs and dashboard data!`);
