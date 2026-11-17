const { execSync } = require('child_process');

const GIT = '"C:\\Users\\story\\AppData\\Local\\github-copilot-git-2.53.0-4\\cmd\\git.exe"';

function run(cmd) {
  console.log(`> ${cmd}`);
  const out = execSync(`${GIT} ${cmd}`, {
    stdio: 'pipe',
    encoding: 'utf-8',
    env: { ...process.env, GIT_PAGER: '', GIT_TERMINAL_PROMPT: '0' }
  });
  if (out && out.trim()) console.log(out.trim());
  return out;
}

try {
  console.log('Staging files...');
  run('add categories.html style.css public/style.css book.html browse.html scripts/ package.json sw.js public/sw.js');
  
  console.log('Status:');
  run('status --short -uno');
  
  console.log('Committing...');
  try {
    run('commit -m "feat(ui): exact replica of Surfeit desktop gallery and mobile bookstore app reference theme"');
  } catch (e) {
    console.log('Commit note:', e.message);
  }
  
  console.log('Pushing to origin main...');
  const pushOut = run('push origin main');
  console.log('Push result:\n', pushOut);
  
  console.log('SUCCESS: Deployed to GitHub origin main!');
} catch (err) {
  console.error('Error during git execution:', err.stderr ? err.stderr.toString() : err.message);
  process.exit(1);
}
