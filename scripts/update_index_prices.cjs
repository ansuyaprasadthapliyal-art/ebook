const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

// Replace Deal 2: The Richest Man in Babylon
html = html.replace(/<span class="lirea-ecom-price-orig">₹399<\/span>(\s*)<\/div>(\s*)<span class="lirea-ecom-save-pill">Save ₹220 \(55%\)<\/span>/,
  '<span class="lirea-ecom-price-orig">₹199</span>$1</div>$2<span class="lirea-ecom-save-pill">Save ₹20 (10%)</span>');

// Replace Deal 3: The Great Gatsby
html = html.replace(/<span class="lirea-ecom-price-orig">₹259<\/span>(\s*)<\/div>(\s*)<span class="lirea-ecom-save-pill">Save ₹130 \(50%\)<\/span>/,
  '<span class="lirea-ecom-price-orig">₹199</span>$1</div>$2<span class="lirea-ecom-save-pill">Save ₹70 (35%)</span>');

// Replace free book strikethroughs
html = html.replace(/<span class="lirea-ecom-price-orig">₹499<\/span>/g, '<span class="lirea-ecom-price-orig">₹199</span>');
html = html.replace(/Save ₹499 \(100%\)/g, 'Save ₹199 (100%)');

html = html.replace(/<span class="lirea-ecom-price-orig">₹399<\/span>/g, '<span class="lirea-ecom-price-orig">₹199</span>');
html = html.replace(/Save ₹399 \(100%\)/g, 'Save ₹199 (100%)');

html = html.replace(/<span class="lirea-ecom-price-orig">₹349<\/span>/g, '<span class="lirea-ecom-price-orig">₹199</span>');
html = html.replace(/Save ₹349 \(100%\)/g, 'Save ₹199 (100%)');

fs.writeFileSync('index.html', html, 'utf8');
console.log('Successfully updated index.html prices');
