const fs = require('fs');

function addCspToHtml(filePath) {
  if (!fs.existsSync(filePath)) return;
  let html = fs.readFileSync(filePath, 'utf8');
  if (html.includes('http-equiv="Content-Security-Policy"')) {
    console.log('CSP already exists in', filePath);
    return;
  }
  
  const csp = '  <meta http-equiv="Content-Security-Policy" content="default-src \'self\' https: data: blob: \'unsafe-inline\' \'unsafe-eval\'; script-src \'self\' https: data: blob: \'unsafe-inline\' \'unsafe-eval\' https://accounts.google.com https://checkout.razorpay.com https://cdnjs.cloudflare.com; style-src \'self\' https: \'unsafe-inline\'; font-src \'self\' https: data:; img-src \'self\' https: data: blob:; media-src \'self\' https: data: blob:; connect-src \'self\' https: wss: data: blob:;">';

  if (html.includes('<meta charset="UTF-8">')) {
    html = html.replace('<meta charset="UTF-8">', '<meta charset="UTF-8">\n' + csp);
    fs.writeFileSync(filePath, html, 'utf8');
    console.log('Added CSP to', filePath);
  }
}

addCspToHtml('index.html');
addCspToHtml('book.html');
addCspToHtml('categories.html');
addCspToHtml('browse.html');
