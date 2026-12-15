/* Gooey nav adapted from React Bits GooeyNav for vanilla JS.
   Design pass follows unslop by Damir Sokolovsky, CC BY 4.0. */
(function () {
  var inited = new WeakSet();

  function init(nav) {
    if (!nav || inited.has(nav)) return;
    var links = Array.prototype.slice.call(nav.querySelectorAll('[data-gooey-item]'));
    if (!links.length) return;
    var layer = nav.querySelector('.gooey-layer');
    var pill = nav.querySelector('.gooey-pill');
    if (!layer || !pill) return;
    inited.add(nav);

    var clone = document.createElement('span');
    clone.className = 'gooey-clone';
    clone.setAttribute('aria-hidden', 'true');
    links.forEach(function (link) {
      var c = link.cloneNode(true);
      c.removeAttribute('id');
      c.removeAttribute('aria-current');
      c.setAttribute('aria-hidden', 'true');
      c.setAttribute('tabindex', '-1');
      clone.appendChild(c);
    });
    nav.appendChild(clone);

    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var current = links.findIndex(function (l) { return l.getAttribute('aria-current') === 'page'; });
    if (current < 0) current = 0;
    var x = 0, w = 0, vx = 0, vw = 0, tx = 0, tw = 0, raf = 0, last = 0;

    function measure(i) {
      var l = links[i];
      return { x: l.offsetLeft, w: l.offsetWidth };
    }

    function render() {
      pill.style.transform = 'translateX(' + (x - 4) + 'px)';
      pill.style.width = w + 'px';
      var navW = nav.clientWidth;
      clone.style.clipPath = 'inset(4px ' + Math.max(0, navW - (x + w)) + 'px 4px ' + Math.max(0, x) + 'px)';
    }

    function settle(i) {
      var m = measure(i);
      if (m.w <= 0) return;
      tx = m.x; tw = m.w; x = tx; w = tw; vx = 0; vw = 0;
      render();
    }

    function spawnDrops(fromCenter, fromWidth, toCenter) {
      if (reduced || typeof layer.animate !== 'function') return;
      var count = 10;
      for (var k = 0; k < count; k++) {
        var d = document.createElement('span');
        d.className = 'gooey-drop';
        layer.appendChild(d);
        var sx = fromCenter - 4 - 6 + (Math.random() - 0.5) * Math.max(8, fromWidth * 0.6);
        var ex = toCenter - 4 - 6 + (Math.random() - 0.5) * 20;
        var mx = (sx + ex) / 2;
        var lift = 10 + Math.random() * 14;
        var anim = d.animate([
          { transform: 'translate(' + sx + 'px, 0) scale(0.5)' },
          { transform: 'translate(' + mx + 'px, ' + (-lift) + 'px) scale(1)', offset: 0.45 },
          { transform: 'translate(' + ex + 'px, 0) scale(0.3)' }
        ], { duration: 520 + Math.random() * 180, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', delay: Math.random() * 60 });
        anim.onfinish = function () { d.remove(); };
      }
    }

    function step(now) {
      raf = 0;
      var dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      var omega = 18;
      var zeta = reduced ? 1 : 0.64;
      var steps = Math.max(1, Math.ceil(dt / (1 / 240)));
      var h = dt / steps;
      for (var n = 0; n < steps; n++) {
        vx += (omega * omega * (tx - x) - 2 * zeta * omega * vx) * h;
        x += vx * h;
        vw += (omega * omega * (tw - w) - 2 * zeta * omega * vw) * h;
        w += vw * h;
      }
      render();
      if (Math.abs(tx - x) > 0.1 || Math.abs(vx) > 0.1 || Math.abs(tw - w) > 0.1 || Math.abs(vw) > 0.1) {
        raf = requestAnimationFrame(step);
      } else {
        x = tx; w = tw; vx = 0; vw = 0;
        render();
      }
    }

    function wake() {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(step);
    }

    function select(i) {
      if (i === current) return;
      var from = measure(current);
      var to = measure(i);
      if (to.w <= 0) return;
      if (!reduced && from.w > 0) spawnDrops(from.x + from.w / 2, from.w, to.x + to.w / 2);
      current = i;
      if (reduced) {
        settle(i);
        return;
      }
      tx = to.x; tw = to.w;
      wake();
    }

    links.forEach(function (link, i) {
      link.addEventListener('click', function () {
        links.forEach(function (l, j) {
          if (j === i) l.setAttribute('aria-current', 'page');
          else l.removeAttribute('aria-current');
        });
        select(i);
      });
    });

    settle(current);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { if (!raf) settle(current); });
    }
    if (typeof ResizeObserver === 'function') {
      new ResizeObserver(function () { if (!raf) settle(current); }).observe(nav);
    }
  }

  function tryInit() {
    var navs = document.querySelectorAll('[data-gooey-nav]');
    navs.forEach(init);
    return navs.length && Array.prototype.every.call(navs, function (n) { return inited.has(n); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', tryInit, { once: true });
  } else {
    tryInit();
  }
  if (document.body) {
    var mo = new MutationObserver(function () {
      if (tryInit()) mo.disconnect();
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }
})();
