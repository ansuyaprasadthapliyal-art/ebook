const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

const ghostScript = `
  <!-- Liréa Game-Style Frame-0 Deep-Link Router & Ghost Stubs -->
  <script>
    (function() {
      var search = window.location.search || '';
      var params = new URLSearchParams(search);
      var bookParam = params.get('book') || params.get('id');
      var viewParam = params.get('view');
      
      window.__LIREA_ROUTER = {
        deepLinkBook: bookParam,
        deepLinkView: viewParam,
        isDeepLink: Boolean(bookParam || (viewParam && viewParam !== 'home')),
        pendingActions: []
      };

      if (!window.openBookInReader) {
        window.openBookInReader = function(bookId, page) {
          window.__LIREA_ROUTER.pendingActions.push({ type: 'openReader', bookId: bookId, page: page });
        };
      }

      if (!window.addToCart) {
        window.addToCart = function(bookId) {
          window.__LIREA_ROUTER.pendingActions.push({ type: 'addToCart', bookId: bookId });
        };
      }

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
`;

const target = '<meta charset="UTF-8">';
if (html.includes(target) && !html.includes('__LIREA_ROUTER')) {
  html = html.replace(target, ghostScript + '\n  ' + target);
  fs.writeFileSync('index.html', html, 'utf8');
  console.log('Successfully inserted Ghost Router before meta charset!');
} else {
  console.log('Target already inserted or not found.');
}
