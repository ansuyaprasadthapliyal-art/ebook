const fs = require('fs');

function findInFiles(terms) {
  const files = ['index.html', 'app.js', 'src/auth.js', 'src/billing/razorpay-checkout.js'];
  for (const f of files) {
    if (fs.existsSync(f)) {
      const content = fs.readFileSync(f, 'utf8');
      for (const t of terms) {
        if (content.includes(t)) {
          console.log(`Found "${t}" in ${f}`);
        }
      }
    }
  }
}

findInFiles(['Welcome back', 'Sign in to access', 'yourname@gmail.com', 'google-auth-modal', 'login-overlay', 'mandatory-auth-modal']);
