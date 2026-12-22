/* Bardeque · bq-home.js: η φωτιά (βίντεο), η ταινία «From dough to fire» και το μενού της αρχικής.
   Δεν χρειάζεται βιβλιοθήκες. Αν κάτι δεν φορτώσει, μένουν οι εικόνες και τα κείμενα. */
(function () {
'use strict';
var D = document, W = window, H = D.documentElement;
var $ = function (id) { return D.getElementById(id); };
var calm = !!(W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
var net = navigator.connection || {}, poor = !!net.saveData || /(^|-)2g$/.test(net.effectiveType || '');
var phone = matchMedia('(max-width:760px)'), stacked = matchMedia('(max-width:900px)');
var after = function (fn) { if (D.readyState === 'complete') fn(); else W.addEventListener('load', fn, { once: true }); };
/* παίξε, και αν ο browser δεν το επιτρέπει ακόμη (π.χ. εξοικονόμηση μπαταρίας), ξαναδοκίμασε στο πρώτο άγγιγμα */
var again = [];
function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () { if (again.indexOf(v) < 0) again.push(v); }); }
/* το βίντεο φαίνεται μόνο αφού ζωγραφιστεί το πρώτο του καρέ, ώστε να μην αναβοσβήνει */
function reveal(v, cls) { var go = function () { v.classList.add(cls); }; if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(go); else v.addEventListener('playing', function () { setTimeout(go, 90); }, { once: true }); }
D.addEventListener('touchend', function () { var l = again; again = []; l.forEach(function (v) { if (v._want) play(v); }); }, { passive: true });

/* ---------- 1. Το βίντεο στο hero: μπαίνει η ωμή, ψήνεται, βγαίνει (κλείνει εκεί που αρχίζει) ---------- */
(function () {
  var v = $('heroFire'); if (!v || calm || poor) return;
  var seen = true;
  function sync() { v._want = seen && !D.hidden; if (!v.src) return; if (v._want) play(v); else v.pause(); }
  function load() { v.classList.remove('on'); reveal(v, 'on'); v.src = phone.matches ? 'assets/hero-fire-m.mp4?v=3' : 'assets/hero-fire.mp4?v=3'; sync(); }
  after(function () { setTimeout(load, 60); });
  if (phone.addEventListener) phone.addEventListener('change', load);
  if ('IntersectionObserver' in W) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; sync(); }).observe(v);
  D.addEventListener('visibilitychange', sync); W.addEventListener('pageshow', function (e) { if (e.persisted) sync(); });
})();

/* ---------- 2. Η ταινία: η σκηνή αλλάζει με το scroll ---------- */
(function () {
  var sec = $('how'), strip = $('filmStrip'), bar = $('filmBar'), ch = $('filmCh'); if (!sec || !strip || calm) return;
  var F = [].slice.call(strip.querySelectorAll('.film-f:not(.still)')), L = [].slice.call(ch.children), B = [].slice.call(bar.children), n = F.length;
  var V = F.map(function (f) { return f.querySelector('video'); }), cur = 0, near = false, on = false, raf = 0, top = 0, len = 1, step = 0;
  function need(i) { var v = V[i]; if (v && near && !poor && !v.src) { reveal(v, 'go'); v.preload = 'auto'; v.src = v.dataset.src; } }
  function roll() {
    V.forEach(function (v, i) { v._want = on && i === cur && !D.hidden; if (!v.src) return; if (v._want) play(v); else if (i !== cur) setTimeout(function () { if (!v._want) v.pause(); }, 650); else v.pause(); });
  }
  function measure() { var r = sec.getBoundingClientRect(); top = r.top + W.pageYOffset; len = Math.max(1, sec.offsetHeight - strip.parentNode.offsetHeight); step = stacked.matches ? 0 : F[1].offsetLeft - F[0].offsetLeft; draw(); }
  function draw() {
    raf = 0;
    var p = Math.min(1, Math.max(0, (W.pageYOffset - top) / len)) * n, i = Math.min(n - 1, Math.floor(p)), t = p - i;
    B.forEach(function (b, k) { b.style.setProperty('--f', k < i ? 1 : k > i ? 0 : Math.min(1, t).toFixed(3)); });
    if (step) { var u = i < n - 1 ? Math.max(0, (t - .62) / .38) : 0; u = u * u * (3 - 2 * u); strip.style.transform = 'translate3d(' + (-(i + u) * step).toFixed(1) + 'px,0,0)'; if (u > .5) i++; }
    if (i !== cur) { F[cur].classList.remove('on'); L[cur].classList.remove('on'); cur = i; F[i].classList.add('on'); L[i].classList.add('on'); F.forEach(function (f, k) { f.classList.toggle('past', k < i); }); strip.classList.toggle('all', i === n - 1); strip.parentNode.classList.toggle('later', i > 0); need(i); need(i + 1); roll(); }
  }
  W.addEventListener('scroll', function () { if (on && !raf) raf = requestAnimationFrame(draw); }, { passive: true });
  W.addEventListener('resize', measure); after(measure); if (W.ResizeObserver) new ResizeObserver(function () { measure(); }).observe(D.body);
  /* τα πλάνα κατεβαίνουν μόνο όταν αρχίσεις να κατεβαίνεις τη σελίδα */
  function warm() { if (near || W.pageYOffset < 8) return; near = true; W.removeEventListener('scroll', warm); after(function () { need(cur); need(cur + 1); roll(); }); }
  W.addEventListener('scroll', warm, { passive: true }); after(warm);
  new IntersectionObserver(function (e) { on = e[0].isIntersecting; if (on) { need(cur); measure(); } roll(); }).observe(sec);
  D.addEventListener('visibilitychange', roll);
})();

/* ---------- Κουμπιά επικοινωνίας: φαίνονται όταν ανεβαίνεις, κρύβονται όσο διαβάζεις προς τα κάτω (όπου θα σκέπαζαν κείμενο) ---------- */
(function () {
  var d = $('fDock'), last = W.pageYOffset; if (!d || !matchMedia('(max-width:1439px)').matches) return;
  if (matchMedia('(max-width:760px)').matches) d.classList.add('hide-read');
  W.addEventListener('scroll', function () { var y = W.pageYOffset; if (Math.abs(y - last) < 10) return; d.classList.toggle('hide-read', y > last); last = y; }, { passive: true });
})();

/* ---------- 3. Το μενού: η φωτογραφία ακολουθεί την πίτσα που δείχνεις ---------- */
(function () {
  var list = $('mlList'); if (!list) return; var li = [].slice.call(list.children);
  function pick(x) { if (x.classList.contains('on') || !x.querySelector('.ml-pic')) return; li.forEach(function (y) { y.classList.toggle('on', y === x); }); }
  li.forEach(function (x) { x.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') pick(x); }); x.addEventListener('click', function () { pick(x); }); });
  /* οι φωτογραφίες κατεβαίνουν λίγο πριν φανεί η ενότητα, ώστε η αλλαγή να είναι άμεση */
  if ('IntersectionObserver' in W) { var io = new IntersectionObserver(function (e) { if (!e[0].isIntersecting) return; io.disconnect(); list.querySelectorAll('img').forEach(function (m) { m.loading = 'eager'; }); }, { rootMargin: '60% 0px' }); io.observe(list); }
  /* τα υλικά έρχονται από το ίδιο μενού με την κράτηση, στη γλώσσα της σελίδας */
  W.bqMenuHome = function (get) { li.forEach(function (x) { var d = get(x.dataset.id); if (d) x.querySelector('p').textContent = d.split('·').map(function (t) { return t.trim(); }).join(', '); }); };
  if (W.bqMenuText) W.bqMenuHome(W.bqMenuText);
})();
})();
