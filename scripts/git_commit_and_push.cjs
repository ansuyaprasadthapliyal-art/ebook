const { execFileSync } = require('child_process');

const gitExe = 'C:\\Users\\story\\AppData\\Local\\github-copilot-git-2.53.0-4\\cmd\\git.exe';

function runGit(args) {
  console.log(`> git ${args.join(' ')}`);
  const t0 = Date.now();
  const res = execFileSync(gitExe, args, { encoding: 'utf8', maxBuffer: 1024 * 1024 * 50 });
  console.log(`Completed in ${Date.now() - t0}ms`);
  return res;
}

try {
  console.log('--- Step 1: Staging files ---');
  // Add core HTML & JS files
  runGit(['add', 'categories.html', 'index.html', 'book.html', 'browse.html', 'app.js', 'server.js', 'sw.js']);
  runGit(['add', 'src/billing/regional-cart.js', 'src/billing/razorpay-checkout.js']);
  runGit(['add', 'public/lirea_master_catalog.json', 'public/sw.js']);
  runGit(['add', 'public/books/pdp_catalog_micro.json', 'public/books/pdp_catalog_micro.js']);
  runGit(['add', 'scripts/']);
  runGit(['add', 'covers/']);
  runGit(['add', 'public/covers/']);
  // dist/ is ignored and built automatically by GitHub Actions workflow

  console.log('--- Step 2: Committing ---');
  const commitMsg = 'feat(categories): live 648-book folio catalog with museum-grade covers and affordable pricing';
  try {
    const commitOut = runGit(['commit', '-m', commitMsg]);
    console.log(commitOut);
  } catch (err) {
    if (err.stdout && err.stdout.includes('nothing to commit')) {
      console.log('Nothing to commit (already up to date).');
    } else {
      throw err;
    }
  }

  console.log('--- Step 3: Pushing to origin main ---');
  const pushOut = runGit(['push', 'origin', 'main']);
  console.log(pushOut);
  console.log('SUCCESS: Pushed to GitHub origin main successfully!');
} catch (err) {
  console.error('Git error:', err.message);
  if (err.stdout) console.log('stdout:', err.stdout);
  if (err.stderr) console.error('stderr:', err.stderr);
  process.exit(1);
}
