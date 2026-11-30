const cluster = require('node:cluster');
const os = require('node:os');
const path = require('node:path');

if (cluster.isPrimary) {
  const workers = Math.max(2, Math.min(os.cpus().length, 8));
  console.log(`[Cluster] Spawning ${workers} HTTP workers for Shutabug/Liréa Gallery...`);
  for (let i = 0; i < workers; i++) {
    cluster.fork();
  }
  cluster.on('exit', (worker, code) => {
    console.warn(`[Cluster] Worker ${worker.process.pid} exited (${code}). Respawning...`);
    cluster.fork();
  });
} else {
  require(path.join(__dirname, 'serve_shutabug.cjs'));
}
