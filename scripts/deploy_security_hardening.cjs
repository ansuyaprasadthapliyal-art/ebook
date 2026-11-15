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
  console.log('🚀 Starting Deployment of Price Tampering & Security Hardening...');

  // 1. Stage files
  console.log('\n--- Step 1: Staging files ---');
  const filesToStage = [
    'api/price-authority.js',
    'api/create-order.js',
    'server.js',
    'src/billing/razorpay-checkout.js',
    'src/billing/regional-cart.js',
    'app.js',
    'sw.js',
    'public/sw.js',
    'scripts/'
  ];
  runGit(['add', ...filesToStage]);

  // 2. Commit
  console.log('\n--- Step 2: Committing changes ---');
  const commitMsg = 'feat(security): enforce server-side price authority, immutable catalog lookup, and ownership tampering guards';
  try {
    const commitOut = runGit(['commit', '-m', commitMsg]);
    console.log(commitOut);
  } catch (err) {
    if (err.stdout && err.stdout.includes('nothing to commit')) {
      console.log('ℹ️ Working tree clean (already committed).');
    } else {
      console.error(err.stdout || err.message);
      throw err;
    }
  }

  // 3. Push to origin main
  console.log('\n--- Step 3: Pushing to GitHub origin main ---');
  const pushOut = runGit(['push', 'origin', 'main']);
  console.log(pushOut);
  console.log('✅ Pushed to origin main successfully!');
}

deploy().catch(err => {
  console.error('❌ Deployment script failed:', err.message);
  process.exit(1);
});
