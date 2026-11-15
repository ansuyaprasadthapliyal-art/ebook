const { execFileSync } = require('child_process');

const gitExe = 'C:\\Users\\story\\AppData\\Local\\github-copilot-git-2.53.0-4\\cmd\\git.exe';

try {
  const status = execFileSync(gitExe, ['status', '-s'], { encoding: 'utf8' });
  console.log('--- GIT STATUS ---');
  console.log(status);
} catch (e) {
  console.error('Git error:', e.message);
}
