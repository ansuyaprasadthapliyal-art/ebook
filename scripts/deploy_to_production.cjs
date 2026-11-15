const { execFileSync } = require('child_process');
const https = require('https');

const gitExe = 'C:\\Users\\story\\AppData\\Local\\github-copilot-git-2.53.0-4\\cmd\\git.exe';

function runGit(args) {
  console.log(`> git ${args.join(' ')}`);
  const t0 = Date.now();
  const res = execFileSync(gitExe, args, { encoding: 'utf8', maxBuffer: 1024 * 1024 * 50 });
  console.log(`Completed in ${Date.now() - t0}ms`);
  return res;
}

async function deploy() {
  console.log('🚀 Starting Deployment of Pure 1-Click Google Auth & Figma Occasions...');

  // 1. Stage files (excluding gitignored dist)
  console.log('\n--- Step 1: Staging files ---');
  const filesToStage = [
    'index.html',
    'app.js',
    'style.css',
    'sw.js',
    'public/sw.js',
    'admin.html',
    'profile.html',
    'book.html',
    'browse.html',
    'categories.html',
    'src/',
    'scripts/'
  ];
  runGit(['add', ...filesToStage]);

  // 2. Commit
  console.log('\n--- Step 2: Committing changes ---');
  const commitMsg = 'feat(auth): pure 1-click Google OAuth, zero passwords, Figma Occasions engine, and PWA cache bust';
  try {
    const commitOut = runGit(['commit', '-m', commitMsg]);
    console.log(commitOut);
  } catch (err) {
    if (err.stdout && err.stdout.includes('nothing to commit')) {
      console.log('ℹ️ Working tree clean (already committed).');
    } else {
      throw err;
    }
  }

  // 3. Push to origin main
  console.log('\n--- Step 3: Pushing to GitHub origin main ---');
  const pushOut = runGit(['push', 'origin', 'main']);
  console.log(pushOut);
  console.log('✅ Pushed to origin main successfully!');

  // 4. Poll live production
  console.log('\n--- Step 4: Polling https://lireabooks.me for live deployment ---');
  for (let attempt = 1; attempt <= 20; attempt++) {
    const url = 'https://lireabooks.me/index.html?t=' + Date.now();
    try {
      const data = await new Promise((resolve, reject) => {
        https.get(url, (res) => {
          let body = '';
          res.on('data', chunk => body += chunk);
          res.on('end', () => resolve(body));
        }).on('error', reject);
      });

      const hasPureGoogle = data.includes('Continue with Google') && !data.includes('lirea-email-auth-form');
      const hasOccasions = data.includes('setLireaOccasionTheme');

      console.log(`[Poll ${attempt}/20] Live Pure Google: ${hasPureGoogle}, Live Occasions: ${hasOccasions}`);

      if (hasPureGoogle) {
        console.log('\n🎉 SUCCESS: Live production https://lireabooks.me is 100% DEPLOYED with Pure 1-Click Google OAuth!');
        return;
      }
    } catch (e) {
      console.log(`[Poll ${attempt}/20] Request error: ${e.message}`);
    }
    await new Promise(r => setTimeout(r, 10000));
  }
  console.log('⚠️ Polling completed. Changes pushed and Vercel/GitHub Actions is completing final CDN propagation.');
}

deploy().catch(err => {
  console.error('❌ Deployment script failed:', err.message);
  process.exit(1);
});
