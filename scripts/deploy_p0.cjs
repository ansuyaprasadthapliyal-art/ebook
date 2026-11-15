const { execFileSync } = require('child_process');

const gitExe = 'C:\\Users\\story\\AppData\\Local\\github-copilot-git-2.53.0-4\\cmd\\git.exe';

function runGit(args) {
  console.log(`> git ${args.join(' ')}`);
  const t0 = Date.now();
  const res = execFileSync(gitExe, args, { encoding: 'utf8', maxBuffer: 1024 * 1024 * 50 });
  console.log(`Completed in ${Date.now() - t0}ms`);
  return res;
}

async function deploy() {
  console.log('🚀 Deploying P0 Supabase Purchases Schema Fix & Offline Vault Sync...');

  runGit(['add', 'src/billing/razorpay-checkout.js', 'app.js', 'sw.js', 'public/sw.js', 'scripts/']);

  const commitMsg = 'feat(security-p0): fix Supabase purchases schema columns, enable background cloud library sync, and preserve offline vault resilience';
  try {
    const out = runGit(['commit', '-m', commitMsg]);
    console.log(out);
  } catch (err) {
    if (err.stdout && err.stdout.includes('nothing to commit')) {
      console.log('ℹ️ Clean working tree.');
    } else {
      console.error(err.stdout || err.message);
      throw err;
    }
  }

  const pushOut = runGit(['push', 'origin', 'main']);
  console.log(pushOut);
  console.log('✅ Successfully pushed to origin main!');
}

deploy().catch(err => {
  console.error('❌ Push error:', err);
  process.exit(1);
});
