/* Bardeque · rb.js — the two React Bits effects of the site, in plain JavaScript.
   • data-rb="heading": BlurText — every word rises out of a blur, word after word, when the line comes into view.
   • data-rb="shine":   ShinyText — a soft light sweeps over the eyebrow text every few seconds.
   It reproduces assets/react-bits.js (React + Motion, ~360 KB) with the same settings, timing and markup classes,
   so the look is unchanged while the page loads ~350 KB less JavaScript. The React source stays in tools/react-bits. */
(function () {
  'use strict';
  var D = document, H = D.documentElement;
  var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var SR = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;user-select:none';

  /* ================= BlurText (delay 110ms, step .45s, blur 9px, distance 34px, from below, threshold .25) ================= */
  var STAGGER = 110, DURATION = 900, BLUR = 9, DIST = 34, THRESHOLD = 0.25;

  /* the rise uses the same spring as Motion (visualDuration .45s, bounce .35), sampled into a CSS linear() easing */
  var RISE = (function () {
    var root = 2 * Math.PI / (0.45 * 1.2), k = root * root, w0 = Math.sqrt(k), z = (2 * 0.65 * w0) / (2 * w0), wd = w0 * Math.sqrt(1 - z * z);
    var x = function (t) { return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + (z * w0 / wd) * Math.sin(wd * t)); };
    var T = 0.1; while (T < 3 && Math.exp(-z * w0 * T) * 1.32 > 0.0015) T += 0.01;   /* settle time */
    var pts = [], n = 48;
    for (var i = 0; i <= n; i++) { var u = i / n; pts.push((i === n ? 1 : x(u * T)).toFixed(4) + ' ' + (u * 100).toFixed(2) + '%'); }
    var lin = 'linear(' + pts.join(', ') + ')';
    var ok = false; try { ok = !!(window.CSS && CSS.supports && CSS.supports('animation-timing-function', 'linear(0, 1)')); } catch (e) {}
    return { ms: Math.round(T * 1000), easing: ok ? lin : 'cubic-bezier(.3,1.42,.55,1)' };
  })();

  function readParts(el) {
    var parts = [], br = false;
    Array.prototype.forEach.call(el.childNodes, function (n) {
      if (n.nodeName === 'BR') { br = true; return; }
      var text = (n.textContent || '').trim();
      if (!text) return;
      parts.push({ text: text, em: n.nodeName === 'EM', br: br });
      br = false;
    });
    return parts;
  }

  function play(line) {
    var pieces = line._pieces; if (!pieces) return; line._pieces = null;
    pieces.forEach(function (p, rank) {
      var delay = rank * STAGGER, s = p.style;
      if (!p.animate) { s.filter = s.opacity = s.transform = ''; return; }
      var a = p.animate([{ filter: 'blur(' + BLUR + 'px)', opacity: 0 }, { filter: 'blur(0px)', opacity: 1 }], { duration: DURATION, delay: delay, easing: 'linear', fill: 'both' });
      var b = p.animate([{ transform: 'translateY(' + DIST + 'px)' }, { transform: 'translateY(0px)' }], { duration: RISE.ms, delay: delay, easing: RISE.easing, fill: 'both' });
      s.filter = 'blur(0px)'; s.opacity = '1'; s.transform = 'none';   /* the end state; the animations above draw the way there */
      var done = 0, end = function () { if (++done < 2) return; s.willChange = 'auto'; try { a.cancel(); b.cancel(); } catch (e) {} };
      a.onfinish = end; b.onfinish = end;
    });
  }

  var io = ('IntersectionObserver' in window && !reduce) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); play(e.target); } });
  }, { threshold: THRESHOLD }) : null;

  function heading(el) {
    var parts = readParts(el);
    if (!parts.length) return;
    var wrap = D.createElement('span');
    wrap.className = 'rb-heading';
    parts.forEach(function (part) {
      if (part.br) { var b = D.createElement('span'); b.className = 'rb-br'; wrap.appendChild(b); }
      var line = D.createElement('span');
      line.className = 'rb-line' + (part.em ? ' rb-em' : '');
      line.style.display = 'flex'; line.style.flexWrap = 'wrap';
      var sr = D.createElement('span'); sr.style.cssText = SR; sr.textContent = part.text; line.appendChild(sr);
      var words = part.text.split(' '), pieces = [];
      words.forEach(function (w, i) {
        var word = D.createElement('span'); word.style.display = 'inline-flex';
        var piece = D.createElement('span');
        piece.setAttribute('aria-hidden', 'true');
        piece.style.display = 'inline-block';
        piece.textContent = i === words.length - 1 ? w : w + ' ';
        if (io) { piece.style.willChange = 'transform, filter, opacity'; piece.style.filter = 'blur(' + BLUR + 'px)'; piece.style.opacity = '0'; piece.style.transform = 'translateY(' + DIST + 'px)'; }
        word.appendChild(piece); line.appendChild(word); pieces.push(piece);
      });
      wrap.appendChild(line);
      if (io) { line._pieces = pieces; io.observe(line); }
    });
    el.textContent = '';
    el.appendChild(wrap);
  }

  /* ================= ShinyText (speed 2.6s, pause 4s, width 44%, softness .7, glow .6, angle 120°, sweeping to the left) ================= */
  var SPEED = 2600, PAUSE = 4000, WIDTH = 44, SOFT = 0.7, GLOW = 0.6, ANGLE = 120, SIGN = -1, FALLOFF = [0, 0.2, 0.4, 0.6, 0.8, 1];
  var EXTENT = WIDTH / 2 + 2, ENTRY = SIGN > 0 ? -EXTENT : 100 + EXTENT, EXIT = SIGN > 0 ? 100 + EXTENT : -EXTENT;
  var ease = function (t) { return 0.5 - Math.cos(Math.PI * t) / 2; };
  var paint = null;
  function parseColor(v) {
    var m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(v).trim());
    if (m) { var h = m[1].length === 3 ? m[1].replace(/./g, '$&$&') : m[1]; return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }).concat(1); }
    if (!paint) { try { paint = D.createElement('canvas').getContext('2d'); } catch (e) {} }
    if (!paint) return null;
    paint.fillStyle = '#000000'; paint.fillStyle = v;
    var r = String(paint.fillStyle);
    if (r.charAt(0) === '#') return [1, 3, 5].map(function (i) { return parseInt(r.slice(i, i + 2), 16); }).concat(1);
    var p = r.match(/[\d.]+/g); if (!p || p.length < 3) return null;
    return [+p[0], +p[1], +p[2], p.length > 3 ? +p[3] : 1];
  }
  function blend(from, to, amount) {
    var ch = function (a, b) { return Math.round(Math.pow(Math.pow(a / 255, 2.2) * (1 - amount) + Math.pow(b / 255, 2.2) * amount, 1 / 2.2) * 255); };
    var alpha = from[3] * (1 - amount) + to[3] * amount;
    if (alpha <= 0) return 'rgba(0, 0, 0, 0)';
    var weigh = function (a, b) { return (a * from[3] * (1 - amount) + b * to[3] * amount) / alpha; };
    var same = from[3] === to[3];
    var r = same ? ch(from[0], to[0]) : Math.round(weigh(from[0], to[0]));
    var g = same ? ch(from[1], to[1]) : Math.round(weigh(from[1], to[1]));
    var b = same ? ch(from[2], to[2]) : Math.round(weigh(from[2], to[2]));
    return 'rgba(' + r + ', ' + g + ', ' + b + ', ' + Math.round(alpha * 1000) / 1000 + ')';
  }
  function gradient(pos, fill, shine) {
    var half = WIDTH / 2, core = half * (1 - SOFT), fade = half - core, stops = [];
    [-1, 1].forEach(function (side) {
      FALLOFF.forEach(function (f) { stops.push([pos + side * (core + fade * (1 - f)), f * f * (3 - 2 * f)]); });
    });
    stops.sort(function (a, b) { return a[0] - b[0]; });
    var list = stops.map(function (s) { return blend(fill, shine, s[1]) + ' ' + s[0].toFixed(2) + '%'; });
    return 'linear-gradient(' + ANGLE + 'deg, ' + blend(fill, shine, 0) + ' 0%, ' + list.join(', ') + ', ' + blend(fill, shine, 0) + ' 100%)';
  }

  var shines = [], raf = 0;
  function draw(st) {
    if (st.pos === null) { st.el.style.backgroundImage = 'linear-gradient(' + st.color + ', ' + st.color + ')'; st.glow.style.backgroundImage = 'none'; return; }
    st.el.style.backgroundImage = gradient(st.pos, st.base, st.shine);
    st.glow.style.backgroundImage = gradient(st.pos, st.clear, st.shine);
    st.glow.style.opacity = String(GLOW);
  }
  function sweep(st, now) { st.phase = 'sweep'; st.start = now; }
  function tick(now) {
    raf = 0;
    var more = false;
    shines.forEach(function (st) {
      if (st.phase === 'sweep') {
        var t = Math.min(1, Math.max(0, (now - st.start) / SPEED));
        st.pos = ENTRY + (EXIT - ENTRY) * ease(t);
        draw(st);
        if (t < 1) { more = true; return; }
        st.pos = null; draw(st); st.phase = 'wait'; st.resume = now + PAUSE;
      }
      if (st.phase === 'wait' && st.visible) {
        if (now >= st.resume) { sweep(st, now); more = true; }
        else if (!st.timer) st.timer = setTimeout(function () { st.timer = 0; wake(); }, st.resume - now);
      }
    });
    if (more) raf = requestAnimationFrame(tick);
  }
  function wake() { if (!raf) raf = requestAnimationFrame(tick); }

  var sio = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { var st = e.target._shine; if (!st) return; st.visible = e.isIntersecting; if (st.visible) wake(); });
  }) : null;

  function shiny(el) {
    var text = (el.textContent || '').trim();
    if (!text) return;
    var color = el.getAttribute('data-rb-color') || '#C9A44D', shineC = el.getAttribute('data-rb-shine') || '#FFF4CF';
    var root = D.createElement('span'); root.className = 'shiny-text';
    root.style.backgroundImage = 'linear-gradient(' + color + ', ' + color + ')';
    root.appendChild(D.createTextNode(text));
    var glow = D.createElement('span'); glow.className = 'shiny-text__glow'; glow.setAttribute('aria-hidden', 'true'); glow.textContent = text;
    root.appendChild(glow);
    el.textContent = ''; el.appendChild(root);
    var base = parseColor(color), shine = parseColor(shineC);
    if (reduce || !base || !shine) return;
    var st = { el: root, glow: glow, color: color, base: base, shine: shine, clear: [shine[0], shine[1], shine[2], 0], pos: null, phase: 'idle', start: 0, resume: 0, visible: true, timer: 0 };
    root._shine = st; shines.push(st);
    sweep(st, performance.now());
    if (sio) sio.observe(root);
  }

  function mount() {
    Array.prototype.forEach.call(D.querySelectorAll('[data-rb="heading"]'), heading);
    Array.prototype.forEach.call(D.querySelectorAll('[data-rb="shine"]'), shiny);
    H.classList.remove('rb-wait');
    if (shines.length) wake();
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', mount); else mount();
})();
