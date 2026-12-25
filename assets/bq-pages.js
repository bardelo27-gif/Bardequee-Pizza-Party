/* Bardeque · bq-pages.js: όλο το site τρέχει από μία αρχική.
   Κάθε ενότητα (.pg) ανοίγει σαν δική της σελίδα: δική της διεύθυνση (bardeque.gr/#story), τίτλο, «πίσω» και θέση στο scroll.
   Ποια φαίνεται το λέει το <html data-page="…">. Το βάζει ένα μικρό script στο <head>, πριν ζωγραφιστεί οτιδήποτε· τις υπόλοιπες τις κρύβει το assets/home.css.
   Χωρίς JavaScript φαίνονται όλες, η μία κάτω από την άλλη.
   Από αλλού: BQPages.go('story') ανοίγει σελίδα, BQPages.now() λέει ποια είναι ανοιχτή, και το event «bq:page» ειδοποιεί όταν αλλάξει. */
(function () {
  'use strict';
  var W = window, D = document, H = D.documentElement, L = W.location, nav = D.getElementById('nav');
  var calm = !!(W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var T = {
    home: [D.title, 'Pizza catering in Athens, baked live at your venue | Bardeque'],
    how: ['Η εμπειρία: πώς ψήνουμε στον χώρο σου | Bardeque', 'The experience: how we bake at your place | Bardeque'],
    story: ['Η ιστορία μας | Bardeque', 'Our story | Bardeque'],
    corporate: ['Πίτσα για εταιρικές εκδηλώσεις | Bardeque', 'Pizza for corporate events | Bardeque'],
    faq: ['Συχνές ερωτήσεις | Bardeque', 'Frequently asked questions | Bardeque'],
    contact: ['Επικοινωνία | Bardeque', 'Contact | Bardeque'],
    book: ['Ζήτησε προσφορά | Bardeque', 'Request a quote | Bardeque']
  };
  var now = H.getAttribute('data-page') || 'home', key = Date.now(), pos = {};      /* pos: πού ήταν το scroll σε κάθε βήμα του «πίσω» */

  function has(p) { return p === 'home' || !!(T[p] && D.querySelector('.pg-' + p)); }
  function pageOf(hash) { var p = String(hash || '').replace(/^#/, ''); return has(p) ? p : 'home'; }
  function url(p) { return L.pathname + L.search + (p === 'home' ? '' : '#' + p); }      /* ολόκληρη διεύθυνση: η αγγλική σελίδα έχει <base href="../"> */
  function manual() { try { if (W.ScrollTrigger && ScrollTrigger.clearScrollMemory) ScrollTrigger.clearScrollMemory('manual'); else history.scrollRestoration = 'manual'; } catch (e) {} }
  function jump(y, soft) { var l = W.__lenis; if (l) l.scrollTo(y, soft && !calm ? {} : { immediate: true, force: true }); else W.scrollTo({ top: y, behavior: soft && !calm ? 'smooth' : 'instant' }); }

  /* τίτλος, ποιος σύνδεσμος είναι ο τρέχων, μπάρα: στην πρώτη οθόνη εμφανίζεται μόλις κυλήσεις, στις άλλες σελίδες υπάρχει από την αρχή */
  function dress() {
    D.title = T[now][/^en/.test(H.lang) ? 1 : 0];
    D.querySelectorAll('.links a[href*="#"],.mtabs a[href*="#"]').forEach(function (a) { if (a.hash === '#' + now) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (nav && now !== 'home') nav.classList.add('solid');
    if (nav) nav.querySelectorAll('[data-book],[data-home]').forEach(function (e) { if (!e._was) e._was = e.textContent; e.textContent = e.getAttribute('data-' + now) || e._was; });      /* data-book, data-home: όσα γράφουν κάτι άλλο στην κράτηση ή στην αρχική */
    var tint = D.querySelector('meta[name=theme-color]'); if (tint) tint.content = now === 'home' && getComputedStyle(H).getPropertyValue('--h-bg').trim() || '#0b0a08';      /* η μπάρα του κινητού παίρνει το φόντο της σελίδας */
  }
  function swap(p, y, then, still) {
    now = p;      /* αμέσως, γιατί το «πίσω» στέλνει δύο ειδοποιήσεις μαζί (popstate, hashchange) */
    function act() {
      if (now !== p) return; H.setAttribute('data-page', p); dress(); var links = D.getElementById('links'); if (links) links.classList.remove('open');
      W.dispatchEvent(new CustomEvent('bq:page', { detail: p }));
      if (W.__lenis) W.__lenis.resize(); if (W.ScrollTrigger) ScrollTrigger.refresh(); manual();
      jump(y); if (then) then(); W.dispatchEvent(new Event('scroll'));
      var h = p !== 'home' && D.querySelector('.pg-' + p + ' h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }      /* όσοι ακούν τη σελίδα, ακούν τον νέο τίτλο */
    }
    if (calm || still || D.hidden) act();
    else if (D.startViewTransition) { var t = D.startViewTransition(act), no = function () {}; t.ready.catch(no); t.finished.catch(no); t.updateCallbackDone.catch(no); }      /* το ίδιο σβήσιμο με αυτό ανάμεσα σε Gallery και Μενού (assets/bq.css) */
    else { act(); H.classList.add('pg-in'); setTimeout(function () { H.classList.remove('pg-in'); }, 700); }
    D.dispatchEvent(new CustomEvent('bq:track', { detail: 'page_' + p }));
  }
  function go(p, then) {
    if (!has(p)) p = 'home'; if (p === now) { if (then) then(); else jump(0, true); return; }
    pos[key] = W.pageYOffset; key++; try { history.pushState({ bqk: key }, '', url(p)); } catch (e) {}
    swap(p, 0, then);
  }

  /* κάθε σύνδεσμος προς ενότητα ανοίγει τη σελίδα της. Το #book το πιάνει η ίδια η φόρμα (index.html), για να ανοίγει στο σωστό βήμα */
  D.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || a.target === '_blank' || !a.hash || a.origin !== L.origin || a.pathname !== L.pathname) return;
    var p = a.hash.slice(1); if (p === 'top') p = 'home'; if (p === 'book' && W.bookTop || !has(p)) return;
    e.preventDefault(); e.stopPropagation(); go(p);
  }, true);
  /* «πίσω» και «μπροστά». e.bqPage: άλλαξε σελίδα, όχι βήμα της κράτησης */
  function moved(e) {
    var p = pageOf(L.hash), st = e && e.state || null; if (p === now) return; if (e) e.bqPage = true;
    pos[key] = W.pageYOffset; key = st && st.bqk || Date.now(); if (!st || !st.bqk) try { history.replaceState(Object.assign({}, st, { bqk: key }), ''); } catch (x) {}
    swap(p, pos[key] || 0, p === 'book' && W.bookTop ? function () { W.bookTop(true); } : null, !!(e && e.hasUAVisualTransition));
  }
  W.addEventListener('popstate', moved); W.addEventListener('hashchange', function () { moved(null); });

  /* οι πρώτες εικόνες μιας σελίδας κατεβαίνουν μόλις πας να πατήσεις τον σύνδεσμό της, ώστε να ανοίγει γεμάτη */
  function warm(e) { var a = e.target.closest && e.target.closest('a[href*="#"]'), g = a && a.hash.length > 1 && D.querySelectorAll('.pg-' + a.hash.slice(1).replace(/\W/g, '') + ' img[loading=lazy]'); if (g) for (var i = 0; i < g.length && i < 3; i++) g[i].loading = 'eager'; }
  D.addEventListener('pointerover', warm, { passive: true }); D.addEventListener('touchstart', warm, { passive: true }); D.addEventListener('focusin', warm);

  /* ---- ξεκίνημα ---- */
  if (/index\.html$/.test(L.pathname)) try { history.replaceState(history.state, '', L.pathname.replace(/index\.html$/, '') + L.search + L.hash); } catch (e) {}      /* καθαρή διεύθυνση */
  if (now === 'book' && !/^#book/.test(L.hash) && has('book')) try { history.replaceState(history.state, '', url('book')); } catch (e) {}      /* σύνδεσμος προκράτησης από το email (?hold=…) */
  try { history.replaceState(Object.assign({}, history.state, { bqk: history.state && history.state.bqk || key }), ''); key = history.state.bqk; } catch (e) {}
  dress();
  /* μέσα στη σελίδα τη θέση τη θυμόμαστε εμείς· σε ανανέωση ή επιστροφή από άλλη σελίδα, ο browser */
  W.addEventListener('load', function () { setTimeout(manual, 0); }); W.addEventListener('pageshow', function (e) { if (e.persisted) manual(); });
  W.addEventListener('pagehide', function () { try { history.scrollRestoration = 'auto'; } catch (e) {} });
  W.BQPages = { go: go, now: function () { return now; } };
})();
