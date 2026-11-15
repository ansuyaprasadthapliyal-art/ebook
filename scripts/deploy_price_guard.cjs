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
  console.log('🚀 Deploying Client & Server Authoritative Price Guards to GitHub origin main...');

  // 1. Stage specific files
  runGit(['add', 'src/billing/razorpay-checkout.js', 'book.html', 'scripts/']);

  // 2. Commit
  const commitMsg = 'feat(security): enforce immutable price authority and sanitize PDP local edits against DevTools tampering';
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

  // 3. Push
  const pushOut = runGit(['push', 'origin', 'main']);
  console.log(pushOut);
  console.log('✅ Successfully pushed to origin main!');
}

deploy().catch(err => {
  console.error('❌ Push error:', err);
  process.exit(1);
});
