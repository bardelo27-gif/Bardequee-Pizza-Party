/* Bardeque · motion.js — μικρές, διακριτικές κινήσεις σε όλο το site.
   «Κουρτίνα» στις φωτογραφίες, μαγνητικά κουμπιά, σταδιακή εμφάνιση.
   Δεν τρέχει τίποτα αν ο επισκέπτης έχει ζητήσει «μειωμένη κίνηση». */
(function () {
'use strict';
if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
var D = document, H = D.documentElement, FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
var $$ = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
H.classList.add('mv');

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

if (!FINE) return;

/* 3. μαγνητικά κουμπιά: το κουμπί «τραβιέται» λίγο προς τον δείκτη */
$$('.game-full').forEach(function (el) {
  el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); el.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .16).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * .28).toFixed(1) + 'px)'; });
  el.addEventListener('pointerleave', function () { el.style.transform = ''; });
});
})();
