const https = require('https');

https.get('https://lireabooks.me/categories.html?_t=' + Date.now(), res => {
  let d = '';
  res.on('data', c => d += c);
  res.on('end', () => {
    console.log('categories.html length:', d.length);
    console.log('has data-sub:', d.includes('data-sub'));
    console.log('has folio-pedestal-book-art:', d.includes('folio-pedestal-book-art'));
    console.log('has folio-pedestal-frame:', d.includes('folio-pedestal-frame'));
    console.log('has category-visual-strip:', d.includes('category-visual-strip'));
    
    // find all css links
    const links = d.split('<link').filter(s => s.includes('.css'));
    links.forEach(l => console.log('Link:', l.split('>')[0]));
  });
});
