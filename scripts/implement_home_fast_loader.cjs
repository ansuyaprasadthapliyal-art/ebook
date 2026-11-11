const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

// 1. Ensure Favicon references the optimized 2.53 KB icon and SVG
html = html.replace(
  '<link rel="icon" type="image/x-icon" href="/favicon.ico">',
  '<link rel="icon" type="image/svg+xml" href="/logo-seal.svg">\n  <link rel="icon" type="image/png" sizes="32x32" href="/icon-seal-32.png">\n  <link rel="icon" type="image/x-icon" href="/favicon.ico">'
);

// 2. Install Frame-0 Deep-Link Router & Ghost Stubs right after error boundary
const headMarker = '</script>\n\n  <meta charset="UTF-8">';
const headMarkerCRLF = '</script>\r\n\r\n  <meta charset="UTF-8">';

const ghostRouterScript = `</script>

  <!-- Liréa Game-Style Frame-0 Deep-Link Router & Ghost Stubs -->
  <script>
    (function() {
      // 1. Deep-Link Router Interceptor
      var search = window.location.search || '';
      var params = new URLSearchParams(search);
      var bookParam = params.get('book') || params.get('id');
      var viewParam = params.get('view');
      
      window.__LIREA_ROUTER = {
        deepLinkBook: bookParam,
        deepLinkView: viewParam,
        isDeepLink: Boolean(bookParam || (viewParam && viewParam !== 'home')),
        homeRenderedAt: null,
        pendingActions: []
      };

      // 2. Ghost Stubs to prevent dead clicks before heavy business logic arrives
      if (!window.openBookInReader) {
        window.openBookInReader = function(bookId, page) {
          console.log('[Liréa Ghost Router]: Queued openBookInReader for ' + bookId);
          window.__LIREA_ROUTER.pendingActions.push({ type: 'openReader', bookId: bookId, page: page });
          if (typeof window.showGpbToast === 'function') {
            window.showGpbToast('Opening your reading sanctuary...');
          }
        };
      }

      if (!window.addToCart) {
        window.addToCart = function(bookId) {
          console.log('[Liréa Ghost Router]: Queued addToCart for ' + bookId);
          window.__LIREA_ROUTER.pendingActions.push({ type: 'addToCart', bookId: bookId });
          if (typeof window.showGpbToast === 'function') {
            window.showGpbToast('Adding to your bag...');
          }
        };
      }

      // Replay queued actions when core engine mounts
      window.__LIREA_REPLAY_QUEUED_ACTIONS = function() {
        if (!window.__LIREA_ROUTER || !window.__LIREA_ROUTER.pendingActions) return;
        var queue = window.__LIREA_ROUTER.pendingActions;
        window.__LIREA_ROUTER.pendingActions = [];
        queue.forEach(function(action) {
          try {
            if (action.type === 'openReader' && typeof window.openBookInReader === 'function') {
              window.openBookInReader(action.bookId, action.page);
            } else if (action.type === 'addToCart' && typeof window.addToCart === 'function') {
              window.addToCart(action.bookId);
            }
          } catch (e) {
            console.warn('[Liréa Replay Error]:', e);
          }
        });
      };
    })();
  </script>

  <meta charset="UTF-8">`;

if (html.includes(headMarker)) {
  html = html.replace(headMarker, ghostRouterScript);
  console.log('Frame-0 Deep-Link Router & Ghost Stubs installed (LF)!');
} else if (html.includes(headMarkerCRLF)) {
  html = html.replace(headMarkerCRLF, ghostRouterScript);
  console.log('Frame-0 Deep-Link Router & Ghost Stubs installed (CRLF)!');
} else {
  console.warn('Could not find head marker for Ghost Router script!');
}

// 3. Remove 20MB of blocking scripts from initial HTML and replace with an idle pre-warmer
const oldScriptBlockStart = html.indexOf('<script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js');
const oldScriptBlockEnd = html.indexOf('<script src="/books/pdp_catalog_micro.js"></script>');

if (oldScriptBlockStart !== -1 && oldScriptBlockEnd !== -1) {
  const idleLoaderBlock = `<!-- Deferred Heavy Catalogs & Engines: Loaded during browser IDLE cycles only -->
  <script>
    (function() {
      // Lazy load PDF.js only on demand
      window.__lireaEnsurePdfJs = function() {
        return new Promise(function(resolve, reject) {
          if (window.pdfjsLib) return resolve(window.pdfjsLib);
          var s = document.createElement('script');
          s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
          s.crossOrigin = 'anonymous';
          s.onload = function() { resolve(window.pdfjsLib); };
          s.onerror = reject;
          document.head.appendChild(s);
        });
      };

      // Idle Pre-warmer for background catalogs (Game Level-1 Background Stream)
      function streamBackgroundCatalogs() {
        var catalogs = [
          '/books/trending_100_catalog.js',
          '/books/illustrated_100_catalog.js',
          '/books/new_100_bestsellers_catalog.js'
        ];
        var idx = 0;
        function loadNext() {
          if (idx >= catalogs.length) return;
          var url = catalogs[idx++];
          var s = document.createElement('script');
          s.src = url;
          s.async = true;
          s.onload = function() {
            setTimeout(loadNext, 200); // 200ms stagger between files to prevent CPU spikes
          };
          s.onerror = function() { loadNext(); };
          document.head.appendChild(s);
        }
        setTimeout(loadNext, 1000); // Wait 1 second after home render before background streaming
      }

      if (window.requestIdleCallback) {
        requestIdleCallback(streamBackgroundCatalogs, { timeout: 3000 });
      } else {
        setTimeout(streamBackgroundCatalogs, 2000);
      }
    })();
  </script>
  `;

  html = html.substring(0, oldScriptBlockStart) + idleLoaderBlock + html.substring(oldScriptBlockEnd);
  console.log('Successfully replaced 20MB blocking scripts with staggered idle pre-warmer!');
} else {
  console.warn('Could not locate script block bounds in index.html!');
}

// 4. Ensure receipt-printer.js is only loaded on demand
html = html.replace('<script src="/components/receipt-printer.js" defer></script>', '<!-- receipt-printer loaded on demand -->');

fs.writeFileSync('index.html', html, 'utf8');
console.log('index.html updated successfully with Level-0 Home-Only Progressive Architecture!');
