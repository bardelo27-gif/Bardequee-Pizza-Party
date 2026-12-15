/* Bardeque · motion.js — μικρές, διακριτικές κινήσεις σε όλο το site.
   Γραμμή προόδου στο scroll, «κουρτίνα» στις φωτογραφίες, κλίση/λάμψη στο hover, μαγνητικά κουμπιά, σταδιακή εμφάνιση.
   Δεν τρέχει τίποτα αν ο επισκέπτης έχει ζητήσει «μειωμένη κίνηση». */
(function () {
'use strict';
if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
var D = document, H = D.documentElement, FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
var $$ = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
H.classList.add('mv');

/* 1. γραμμή προόδου */
var bar = D.createElement('div'); bar.className = 'mv-prog'; bar.setAttribute('aria-hidden', 'true'); D.body.appendChild(bar);
var tick = 0;
function prog() { tick = 0; var m = H.scrollHeight - innerHeight; bar.style.transform = 'scaleX(' + (m > 0 ? Math.min(1, Math.max(0, (window.scrollY || H.scrollTop) / m)) : 0).toFixed(4) + ')'; }
addEventListener('scroll', function () { if (!tick) tick = requestAnimationFrame(prog); }, { passive: true });
addEventListener('resize', prog); prog();

/* 2. εμφάνιση όταν μπαίνει στην οθόνη: «κουρτίνα» για φωτογραφίες, απαλή άνοδος για κείμενα */
var seen = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
  es.forEach(function (e) {
    if (!e.isIntersecting) return; var el = e.target; seen.unobserve(el); el.classList.add('mv-in');
    if (el.classList.contains('mv-rise')) setTimeout(function () { el.classList.remove('mv-rise', 'mv-in'); }, 1150 + (parseFloat(el.style.getPropertyValue('--mv-d')) || 0) * 1000);
    if (el.classList.contains('mv-curtain')) setTimeout(function () { el.classList.add('mv-done'); }, 1400 + (parseFloat(el.style.getPropertyValue('--mv-d')) || 0) * 1000);
  });
}, { threshold: .14, rootMargin: '0px 0px -6% 0px' }) : null;
function reveal(list, cls, step) {
  list.forEach(function (el, i) {
    if (!seen) return;
    el.classList.add(cls); el.style.setProperty('--mv-d', ((i % 6) * (step || .09)).toFixed(2) + 's'); seen.observe(el);
  });
}
/* προσοχή: όχι «κουρτίνα» πάνω στα Fire Stage (το clip-path τα κάνει να φαίνονται «εκτός οθόνης» και παγώνουν) */
reveal($$('.bento > *').filter(function (el) { return el.id !== 'mStage'; }), 'mv-curtain', .1);
reveal($$('.gbanner'), 'mv-curtain', 0);
reveal($$('.fstage'), 'mv-rise', 0);
reveal($$('.fs-side > *'), 'mv-rise', .09);
reveal($$('.faq-i'), 'mv-rise', .06);

if (!FINE) return;

/* 3. κλίση + λάμψη στις φωτογραφίες (μόνο με ποντίκι) */
$$('.bento > figure').forEach(function (el) {
  var g = D.createElement('span'); g.className = 'mv-glare'; g.setAttribute('aria-hidden', 'true'); el.appendChild(g); el.classList.add('mv-tilt');
  var raf = 0, ev = null;
  function apply() {
    raf = 0; if (!ev) return; var r = el.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
    el.style.transform = 'perspective(900px) rotateX(' + ((.5 - y) * 5).toFixed(2) + 'deg) rotateY(' + ((x - .5) * 6).toFixed(2) + 'deg) translateZ(0)';
    el.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
  }
  el.addEventListener('pointerenter', function () { el.style.transition = 'transform .18s ease-out'; });
  el.addEventListener('pointermove', function (e) { ev = e; if (!raf) raf = requestAnimationFrame(apply); });
  el.addEventListener('pointerleave', function () { ev = null; el.style.transition = 'transform .7s cubic-bezier(.2,.7,.2,1)'; el.style.transform = ''; setTimeout(function () { if (!ev) el.style.transition = ''; }, 720); });
});

/* 4. μαγνητικά κουμπιά: το κουμπί «τραβιέται» λίγο προς τον δείκτη */
$$('.hero-cta .btn, .how-cta .btn.solid, .foot-cta .btn, .game-full').forEach(function (el) {
  el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); el.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .16).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * .28).toFixed(1) + 'px)'; });
  el.addEventListener('pointerleave', function () { el.style.transform = ''; });
});
})();
