/* FadeContent adapted from React Bits FadeContent-JS-CSS for vanilla JS.
   Defaults kept: threshold 0.1, once, about 0.9s ease-out. No GSAP dependency. */
(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var inited = new WeakSet();
  var found = 0;
  var io = null;

  function observer() {
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add('fade-in');
            io.unobserve(e.target);
          }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -8% 0px' });
    }
    return io;
  }

  function init(el, i) {
    if (!el || inited.has(el)) return;
    inited.add(el);
    found += 1;
    el.style.transitionDelay = ((i % 3) * 90) + 'ms';
    observer().observe(el);
  }

  function scan() {
    var els = document.querySelectorAll('[data-fade-content]');
    els.forEach(function (el, i) { init(el, i); });
    return els.length;
  }

  function start() {
    document.documentElement.classList.add('fade-ready');
    scan();
    if (found >= 4) return;
    var mo = new MutationObserver(function () {
      scan();
      if (found >= 4) mo.disconnect();
    });
    if (document.body) mo.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
