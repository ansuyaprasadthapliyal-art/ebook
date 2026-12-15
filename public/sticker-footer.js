/* Sticker slap footer adapted from React Bits StickerSlapFooter for vanilla JS.
   Script alphabet, sticker art and storyboard timings come from that component.
   No drag handling: stickers stay put, wordmark click replays the draw-in. */
(function () {
  var STROKE = 3.3;
  var SLANT = 0.1584;
  var SX = 1.22;
  var TRACK = 1;
  var WORD_GAP = 6;
  var CUT = -1.2;

  var SCRIPT = {
    a: [10.2, "M0 -1C1.4 -1.4 1.4 -9.6 4.3 -10C2.5 -10 1 -7.8 1 -5C1 -2.2 2.5 0 4.3 0C6.1 0 7.6 -2.2 7.6 -5L7.8 -10L7.8 -3C7.8 -0.8 8.8 -1 10.2 -1"],
    e: [9.4, "M0 -1C3.4 -2.4 8 -4.4 8 -7.6C8 -9.4 6.6 -10.4 4.8 -10.4C2.2 -10.4 0.8 -7.8 0.8 -5C0.8 -1.8 2.6 0 5 0C6.8 0 8 -1 9.4 -1"],
    h: [10, "M0 -1C2.8 -3 6.2 -12 6 -16.4C5.8 -19.8 1.8 -20 1.8 -16.4L1.8 -1L1.8 -5.6C2.6 -8.6 4 -10 5.6 -10C7.2 -10 7.8 -8.8 7.8 -7L7.8 -3C7.8 -0.8 8.8 -1 10 -1"],
    i: [5, "M0 -1C1.2 -1.4 2 -6 2.2 -10L2.2 -3C2.2 -0.8 3.4 -1 5 -1", "M2.4 -15.2L2.5 -15.3"],
    l: [6.4, "M0 -1C2.8 -3 6.2 -12 6 -16.4C5.8 -19.8 1.8 -20 1.8 -16.4L1.8 -3.2C1.8 -0.6 4 -1 6.4 -1"],
    o: [9, "M0 -1C1.4 -1.4 1.4 -9.6 4.3 -10C2.5 -10 1 -7.8 1 -5C1 -2.2 2.5 0 4.3 0C6.1 0 7.6 -2.2 7.6 -5C7.6 -7.8 6.1 -10 4.3 -10C6 -10 7.4 -9.2 9 -9", "", 1],
    r: [8.6, "M0 -1C1.2 -1.6 1.6 -6 1.8 -9.6L1.8 -1L1.8 -5.6C2.6 -8.6 4.2 -10 5.8 -10C6.8 -10 7.6 -9.6 8.2 -8.8", "", 1],
    w: [12.6, "M0 -1C1.2 -1.6 1.6 -6 1.6 -9.6L1.6 -3.6C1.6 -1 2.6 0 4 0C5.4 0 6.2 -1 6.2 -3.6L6.2 -8L6.2 -3.6C6.2 -1 7 0 8.4 0C9.8 0 10.8 -1 10.8 -3.6L10.8 -9.6C11.2 -9 11.8 -8.8 12.6 -8.8", "", 1],
    "!": [4, "M2 -16L2 -4.4", "M2 -0.6L2.1 -0.7", 1]
  };

  function hash(n) {
    var x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }
  function round(v) { return Math.round(v * 100) / 100; }
  function clamp(v, lo, hi) { return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo; }

  function place(d, dx, sx) {
    sx = sx === undefined ? SX : sx;
    var k = 0;
    return d.replace(/-?\d*\.?\d+/g, function (n) {
      var out = (k++ % 2 === 0) ? round(+n * sx + dx) : n;
      return String(out);
    });
  }

  function extent(d) {
    var n = (d.match(/-?\d*\.?\d+/g) || []).map(Number);
    return n.filter(function (_, i) { return i % 2 === 1; });
  }

  function layoutScript(text) {
    var clean = String(text || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    var x = 0, main = "", extra = [], boxes = [], lift = true, top = 0, bottom = 0;
    clean.split("").forEach(function (ch) {
      var g = SCRIPT[ch];
      if (!g) {
        if (main) x += WORD_GAP;
        lift = true;
        return;
      }
      var d = place(g[1], x);
      main += lift ? d : "L" + d.slice(1);
      if (g[2]) extra.push(place(g[2], x));
      var ys = extent(g[1] + (g[2] || ""));
      top = Math.min.apply(null, [top].concat(ys));
      bottom = Math.max.apply(null, [bottom].concat(ys));
      boxes.push({ x0: round(x), x1: round(x + g[0] * SX), top: Math.min.apply(null, ys) });
      lift = !!g[3];
      x += g[0] * SX + TRACK;
    });
    return { main: main, extra: extra, width: boxes.length ? round(x - TRACK) : 0, top: top, bottom: bottom, boxes: boxes };
  }

  function starPath(points, outer, inner, cx, cy, wobble, seed) {
    cx = cx || 0; cy = cy || 0; wobble = wobble || 0; seed = seed || 0;
    var n = Math.max(3, Math.floor(points) || 3);
    var pts = [];
    for (var i = 0; i < n * 2; i++) {
      var a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
      var r = i % 2 ? inner : outer * (1 + (hash(i * 9.7 + seed) - 0.5) * wobble);
      pts.push(round(cx + Math.cos(a) * r) + " " + round(cy + Math.sin(a) * r));
    }
    return "M" + pts.join("L") + "Z";
  }

  function stickerSpots(word, count, seed) {
    seed = seed || 0;
    if (!count || !word.width) return [];
    var lifts = [1.5, -5, -1, -7, 0.5, -4, -2];
    var out = [];
    for (var i = 0; i < count; i++) {
      var x = ((i + 0.5) / count) * word.width;
      var box = null;
      for (var bi = 0; bi < word.boxes.length; bi++) {
        if (x >= word.boxes[bi].x0 && x <= word.boxes[bi].x1 + TRACK) { box = word.boxes[bi]; break; }
      }
      if (!box) box = word.boxes[word.boxes.length - 1];
      out.push({
        x: round(x + (hash(i * 4.1 + seed) - 0.5) * 3),
        y: round(clamp(box.top + 2.5 + lifts[i % 7], word.top - 4, -4)),
        size: round(6.4 + hash(i * 2.3 + seed + 1) * 2.4),
        rotate: round((hash(i * 7.7 + seed + 2) - 0.5) * 34),
        depth: round(0.4 + hash(i * 5.5 + seed + 3) * 0.8)
      });
    }
    return out;
  }

  function scriptText(text, cx, cy, w, color, stroke) {
    stroke = stroke || STROKE;
    var laid = layoutScript(text);
    if (!laid.width) return "";
    var s = w / (laid.width + stroke);
    var h = (-laid.top + 1) * s;
    return '<g transform="translate(' + round(cx - (laid.width * s) / 2) + ' ' + round(cy + h / 2 - s) + ') scale(' + round(s) + ')">'
      + '<path d="' + laid.main + laid.extra.join("") + '" fill="none" stroke="' + color + '" stroke-width="' + stroke + '" stroke-linecap="round" stroke-linejoin="round"/></g>';
  }

  function sparkle(cx, cy, r) {
    return "M" + cx + " " + (cy - r) + "Q" + cx + " " + cy + " " + (cx + r) + " " + cy + "Q" + cx + " " + cy + " " + cx + " " + (cy + r) + "Q" + cx + " " + cy + " " + (cx - r) + " " + cy + "Q" + cx + " " + cy + " " + cx + " " + (cy - r) + "Z";
  }

  var BURST = starPath(13, 54, 39, 60, 60, 0.2, 4);
  var HEART = "M60 100C22 76 10 56 18 38C26 20 50 18 60 38C70 18 94 20 102 38C110 56 98 76 60 100Z";
  var BUBBLE = "M24 22H96A14 14 0 0 1 110 36V70A14 14 0 0 1 96 84H56L34 102L38 84H24A14 14 0 0 1 10 70V36A14 14 0 0 1 24 22Z";

  function stickerArt(kind, text) {
    if (kind === "burst") {
      return {
        shape: '<path d="' + BURST + '"/>',
        art: '<path d="' + BURST + '" fill="#ff6a2b"/><path d="' + starPath(13, 44, 33, 60, 60, 0.2, 4) + '" fill="#ff8a4c"/>' + scriptText(text || "wow", 60, 58, 62, "#1b1230", 3.4)
      };
    }
    if (kind === "smiley") {
      return {
        shape: '<circle cx="60" cy="60" r="50"/>',
        art: '<circle cx="60" cy="60" r="50" fill="#9ab8ff"/><circle cx="60" cy="60" r="40" fill="none" stroke="#fff" stroke-width="3" opacity=".9"/>'
          + '<ellipse cx="47" cy="50" rx="4" ry="7.5" fill="#fff"/><ellipse cx="73" cy="50" rx="4" ry="7.5" fill="#fff"/>'
          + '<path d="M36 66Q60 92 84 66M32 63L39 69M88 63L81 69" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'
      };
    }
    if (kind === "heart") {
      return {
        shape: '<path d="' + HEART + '"/><path d="' + sparkle(100, 20, 14) + '"/><path d="' + sparkle(18, 92, 10) + '"/>',
        art: '<path d="' + HEART + '" fill="#b0245e"/><path d="M30 42Q32 30 45 29" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round" opacity=".9"/>'
          + '<path d="' + sparkle(100, 20, 14) + '" fill="#ffd0e3"/><path d="' + sparkle(18, 92, 10) + '" fill="#ffd0e3"/>'
      };
    }
    if (kind === "bubble") {
      return {
        shape: '<path d="' + BUBBLE + '"/>',
        art: '<path d="' + BUBBLE + '" fill="#ffb6e1"/>' + scriptText(text || "hi!", 60, 53, text ? 76 : 44, "#8a1550", 3.6)
      };
    }
    if (kind === "daisy") {
      var petals = "";
      for (var i = 0; i < 9; i++) petals += '<ellipse cx="60" cy="31" rx="13" ry="22" transform="rotate(' + i * 40 + ' 60 60)"/>';
      return {
        shape: '<g>' + petals + '</g>',
        art: '<g fill="#ffd23f">' + petals + '</g><circle cx="60" cy="60" r="19" fill="#ff6a2b"/>'
          + '<circle cx="53.5" cy="57" r="2.6" fill="#1b1230"/><circle cx="66.5" cy="57" r="2.6" fill="#1b1230"/>'
          + '<path d="M53 65Q60 71 67 65" fill="none" stroke="#1b1230" stroke-width="3" stroke-linecap="round"/>'
      };
    }
    return {
      shape: '<rect x="12" y="36" width="96" height="66" rx="16"/><rect x="38" y="24" width="36" height="20" rx="6"/>',
      art: '<rect x="12" y="36" width="96" height="66" rx="16" fill="#1d1c22"/><rect x="38" y="24" width="36" height="20" rx="6" fill="#1d1c22"/>'
        + '<circle cx="60" cy="70" r="24" fill="#fff"/><circle cx="60" cy="70" r="17" fill="#1d1c22"/><circle cx="60" cy="70" r="11" fill="#5b7cff"/>'
        + '<circle cx="55" cy="65" r="4" fill="#fff"/><rect x="86" y="46" width="12" height="7" rx="3" fill="#ffd23f"/>'
        + '<path d="M22 50H30" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>'
    };
  }

  var LABELS = { burst: "Wow burst sticker", smiley: "Smiley sticker", heart: "Heart sticker", bubble: "Speech bubble sticker", daisy: "Daisy sticker", camera: "Camera sticker" };
  var KINDS = ["burst", "smiley", "heart", "daisy", "bubble", "camera"];
  var maskCount = 0;

  function stickerSvg(kind, text) {
    var id = "ssf" + (maskCount += 1);
    var parts = stickerArt(kind, text);
    return '<svg viewBox="-6 -6 132 132" aria-hidden="true" focusable="false"><defs>'
      + '<clipPath id="' + id + 'c">' + parts.shape + '</clipPath>'
      + '<linearGradient id="' + id + 'g" x1="0" x2="1" y1="0" y2="0"><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset=".65" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>'
      + '<g fill="#fff" stroke="#fff" stroke-width="11" stroke-linejoin="round">' + parts.shape + '</g>'
      + parts.art
      + '<g clip-path="url(#' + id + 'c)"><g transform="rotate(20 60 60)"><rect class="ssf-sheen" x="-30" y="-30" width="180" height="180" fill="url(#' + id + 'g)"/></g></g></svg>';
  }

  function setStrokeLengths(root) {
    root.querySelectorAll('path[data-draw]').forEach(function (p) {
      try { p.style.setProperty("--l", Math.ceil(p.getTotalLength()) + 1 + "px"); } catch (e) {}
    });
  }

  function init(root) {
    if (!root || root.dataset.ssfReady) return;
    root.dataset.ssfReady = "1";

    var word = layoutScript("lirea");
    var pad = STROKE / 2 + 0.6;
    var vbX = -1.4 - pad;
    var vbY = word.top - pad;
    var vbW = Math.max(word.width, 1) + 2.8 + pad * 2 - word.top * SLANT;
    var vbH = word.bottom + pad - vbY;
    var cutH = CUT - vbY;
    var drawDur = clamp(0.7 + word.width / 45, 1.1, 2.6);
    var writeAt = 1.05;

    var navPath = root.querySelector(".ssf-nav path");
    if (navPath) navPath.setAttribute("d", starPath(11, 48, 30, 0, 0, 0.3, 7));

    var smallVb = [-pad - 1, word.top - pad, Math.max(word.width, 1) + pad * 2 + 2 - word.top * SLANT, -word.top + pad * 2 + 1].map(round).join(" ");
    var logoSvg = root.querySelector("[data-ssf-logo]");
    if (logoSvg) {
      logoSvg.setAttribute("viewBox", smallVb);
      logoSvg.innerHTML = '<path data-draw d="' + word.main + word.extra.join("") + '" transform="skewX(-9)"/>';
    }

    var stageIn = root.querySelector("[data-ssf-stage]");
    var wmSvg = root.querySelector("[data-ssf-wm]");
    if (stageIn) stageIn.style.marginBottom = round(-((vbH - cutH) / vbW) * 100) + "%";
    root.style.setProperty("--ssf-ar", String(round(vbW / cutH)));
    if (wmSvg) {
      wmSvg.setAttribute("viewBox", [vbX, vbY, vbW, vbH].map(round).join(" "));
      var extraPaths = word.extra.map(function (d, k) {
        return '<path data-draw d="' + d + '" style="--dur:.28s;--at:' + round(writeAt + drawDur + k * 0.16) + 's"/>';
      }).join("");
      wmSvg.innerHTML = '<g transform="skewX(-9)"><path data-draw d="' + word.main + '" style="--dur:' + drawDur + 's;--at:' + writeAt + 's"/>' + extraPaths + "</g>";
    }

    if (stageIn) {
      var spots = stickerSpots(word, KINDS.length, 3);
      KINDS.forEach(function (kind, i) {
        var spot = spots[i] || { x: 0, y: 0, size: 11, rotate: 0, depth: 1 };
        var px = ((spot.x - spot.y * SLANT - vbX) / vbW) * 100;
        var py = ((spot.y - vbY) / vbH) * 100;
        var xf = clamp(((px / 100) * vbW + vbX) / Math.max(word.width, 1), 0, 1);
        var delay = writeAt + drawDur * Math.pow(xf, 0.92) + 0.08;
        var host = document.createElement("div");
        host.className = "ssf-st";
        host.style.left = round(px) + "%";
        host.style.top = round(py) + "%";
        host.style.width = "max(" + round((spot.size / vbW) * 100) + "cqw, 46px)";
        host.style.zIndex = String(3 + i);
        host.style.setProperty("--r", spot.rotate + "deg");
        host.style.setProperty("--d", String(spot.depth));
        host.style.setProperty("--at", round(delay) + "s");
        host.innerHTML = '<button type="button" class="ssf-st-btn" aria-label="' + LABELS[kind] + '" tabindex="-1"><span class="ssf-st-slap"><span class="ssf-st-lift">' + stickerSvg(kind) + '</span></span></button><span class="ssf-ring" aria-hidden="true"></span>';
        stageIn.appendChild(host);
      });
    }

    setStrokeLengths(root);

    if (typeof IntersectionObserver !== "undefined") {
      var io = new IntersectionObserver(function (entries) {
        if (entries.some(function (e) { return e.isIntersecting; })) {
          root.classList.add("is-in");
          io.disconnect();
        }
      }, { threshold: 0.2 });
      io.observe(root);
    } else {
      root.classList.add("is-in");
    }

    var raf = 0;
    var updateScroll = function () {
      raf = 0;
      var r = root.getBoundingClientRect();
      var vh = document.documentElement.clientHeight || r.height;
      var span = Math.min(r.height, vh) || 1;
      var p = clamp((vh - r.top) / span, 0, 1);
      root.style.setProperty("--ssf-sp", (1 - Math.pow(1 - p, 2)).toFixed(4));
    };
    var onScroll = function () { if (!raf) raf = requestAnimationFrame(updateScroll); };
    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("resize", onScroll);

    var replayBtn = root.querySelector("[data-ssf-replay]");
    if (replayBtn) {
      replayBtn.addEventListener("click", function () {
        root.classList.remove("is-in");
        void root.offsetWidth;
        setStrokeLengths(root);
        root.classList.add("is-in");
      });
    }
  }

  function scan() {
    document.querySelectorAll("[data-ssf-root]").forEach(init);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", scan, { once: true });
  } else {
    scan();
  }
  if (document.body) {
    var mo = new MutationObserver(function () {
      scan();
      var root = document.querySelector("[data-ssf-root]");
      if (root && root.dataset.ssfReady) mo.disconnect();
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }
})();
