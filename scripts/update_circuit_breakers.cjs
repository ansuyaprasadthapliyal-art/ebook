const fs = require('fs');
const files = ['about.html', 'book.html', 'browse.html', 'categories.html', 'contact.html', 'index.html', 'profile.html'];

const oldSnippetRegex = /<script>\s*\/\/ Liréa Zero-Disruption Live Update & ChunkLoadError Recovery[\s\S]*?<\/script>/;

const newSnippet = `<script>
    // Liréa Hardened Error Boundary & Single-Shot Recovery Circuit Breaker
    window.addEventListener('error', function(e) {
      var msg = (e && e.message) || '';
      var isChunkError = /Loading chunk [\\d]+ failed|Failed to fetch dynamically imported module/i.test(msg);
      if (isChunkError) {
        var key = 'lirea_reload_circuit_breaker';
        var attempts = parseInt(sessionStorage.getItem(key) || '0', 10);
        if (attempts < 1) {
          sessionStorage.setItem(key, String(attempts + 1));
          console.warn('[Liréa Circuit Breaker]: Recovering missing bundle once...');
          window.location.reload(true);
        } else {
          console.error('[Liréa Circuit Breaker]: Reload limit reached. Suppressing reload loop.', msg);
        }
      }
    }, true);
  </script>`;

for (const f of files) {
  let content = fs.readFileSync(f, 'utf8');
  if (oldSnippetRegex.test(content)) {
    content = content.replace(oldSnippetRegex, newSnippet);
    fs.writeFileSync(f, content, 'utf8');
    console.log('Updated circuit breaker in ' + f);
  }
}
