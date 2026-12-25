/* Bardeque · bq-list.js: η λίστα της αρχικής ανοίγει εκεί που πατάς (ζητήθηκε 25/12/2026).
   Πατάς «Μενού» και από κάτω εμφανίζονται Pizza, Pinsa Romana, Διατροφικά. Ανοιχτό μένει ένα κάθε φορά· το ίδιο πάτημα ή το Esc το κλείνει. Η «Κράτηση» πάει κατευθείαν στη φόρμα.
   Τι έχει μέσα το καθένα γράφεται στην index.html (class="hf-links"), η όψη του στο assets/fall.css. Με Ctrl, Cmd ή τη ροδέλα του ποντικιού ανοίγει η σελίδα του, όπως κάθε σύνδεσμος.
   Τα γράμματα και ο ουρανός κάνουν χώρο σε ό,τι ανοίγει: το event «bq:list» το ακούει το assets/bq-fall.js. */
(function () {
  'use strict';
  var W = window, D = document, nav = D.querySelector('.hf-links'), open = null; if (!nav) return;
  var L = [].slice.call(nav.querySelectorAll('.hl')); function panel(a) { return a.nextElementSibling; }
  L.forEach(function (a, i) { panel(a).id = 'hl' + (i + 1); a.setAttribute('role', 'button'); a.setAttribute('aria-expanded', 'false'); a.setAttribute('aria-controls', 'hl' + (i + 1)); });

  function show(a) { L.forEach(function (b) { b.setAttribute('aria-expanded', b === a ? 'true' : 'false'); panel(b).classList.toggle('on', b === a); }); }
  function still(f) { nav.classList.add('hl-still'); f(); void nav.offsetHeight; nav.classList.remove('hl-still'); }
  function set(a) {      /* πρώτα πάει μια στιγμή στην τελική του θέση, για να μετρηθεί πόσο χώρο θα πιάσει, και μετά ανοίγει με κίνηση */
    var was = open; open = a; still(function () { show(a); W.dispatchEvent(new CustomEvent('bq:list', { detail: a ? panel(a) : null })); show(was); }); show(a);
  }
  function shut() { if (open) { open = null; still(function () { show(null); }); } }      /* αμέσως, χωρίς κίνηση */

  /* στο window, για να προλάβει το assets/bq-pages.js, που ανοίγει κάθε σύνδεσμο #… σαν σελίδα */
  W.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !e.target.closest) return;
    var a = e.target.closest('.hf-links>.hl'), q = !a && e.target.closest('.hl-p a[data-q]');
    if (a) { e.preventDefault(); e.stopPropagation(); set(a === open ? null : a); }
    else if (q && W.BQPages) { e.preventDefault(); e.stopPropagation(); W.BQPages.go('faq', function () { ask(q.getAttribute('data-q')); }); }
  }, true);
  nav.addEventListener('keydown', function (e) {
    var a = e.target.closest('.hl'); if (a && (e.key === ' ' || e.key === 'Enter' && !a.hasAttribute('href'))) { e.preventDefault(); set(a === open ? null : a); }
    if (e.key === 'Escape' && open) { a = open; set(null); a.focus(); }
  });
  /* συχνή ερώτηση: ανοίγει η απάντησή της, και αν πέφτει χαμηλά ανεβαίνει στη μέση της οθόνης */
  function ask(n) {
    var d = D.querySelectorAll('.pg-faq details')[n - 1]; if (!d) return; d.open = true; var r = d.getBoundingClientRect(), y = W.pageYOffset + r.top - Math.max(110, (W.innerHeight - r.height) / 2); if (r.bottom < W.innerHeight - 90) return;
    if (W.__lenis) W.__lenis.scrollTo(y, { immediate: true, force: true }); else W.scrollTo({ top: y, behavior: 'instant' });
  }
  W.addEventListener('bq:page', function (e) { if (e.detail !== 'home') shut(); });
  W.BQList = { shut: shut, set: function (i) { set(L[i] || null); }, open: function () { return L.indexOf(open); } };
})();
