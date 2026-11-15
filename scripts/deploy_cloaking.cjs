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
  console.log('🚀 Deploying Source Code Cloaking, Anti-Inspect Shield & Catalog Content Lockdown...');

  const files = [
    'vite.config.js',
    'src/security/anti-inspect.js',
    'src/main.js',
    'index.html',
    'book.html',
    'browse.html',
    'categories.html',
    'profile.html',
    'admin.html',
    'books/new_100_bestsellers_catalog.js',
    'books/bestsellers_100_catalog.js',
    'books/free_paid_catalog.js',
    'public/books/new_100_bestsellers_catalog.js',
    'public/books/bestsellers_100_catalog.js',
    'public/books/free_paid_catalog.js',
    'sw.js',
    'public/sw.js',
    'scripts/'
  ];

  runGit(['add', ...files]);

  const commitMsg = 'feat(security-cloak): disable sourcemaps, inject anti-inspect tripwire, and strip full chapters from public catalogs';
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
  console.log('✅ Successfully pushed cloaking deployment to origin main!');
}

deploy().catch(err => {
  console.error('❌ Push error:', err);
  process.exit(1);
});
