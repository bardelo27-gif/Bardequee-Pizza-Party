/* Bardeque · motion layer v2 (design v3, 2026-12). GSAP + ScrollTrigger + Lenis.
   Safe by design: if a library fails to load or the visitor prefers reduced motion,
   nothing here runs and the page keeps its original CSS behaviour. */
(function () {
  'use strict';
  var root = document.documentElement;
  if (!window.gsap || !window.ScrollTrigger) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  gsap.registerPlugin(ScrollTrigger);
  root.classList.add('fx');

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var fine = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;
  var isIndex = !!$('#story');

  /* ---------- Lenis smooth scroll (index only, desktop wheel; touch stays native) ---------- */
  var lenis = null;
  if (isIndex && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, anchors: true });
    window.__lenis = lenis;              /* the hero video lightbox pauses scrolling while it is open */
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    var links = $('#links');
    if (links) links.setAttribute('data-lenis-prevent', '');
    /* freeze scrolling under the mobile menu */
    var burger = $('#burger');
    if (burger && links) {
      new MutationObserver(function () {
        links.classList.contains('open') ? lenis.stop() : lenis.start();
      }).observe(links, { attributes: true, attributeFilter: ['class'] });
    }
  }

  /* ---------- Generic reveals (replaces the CSS .rv fade) ---------- */
  var rv = $$('.rv');
  if (rv.length) {
    gsap.set(rv, { opacity: 0, y: 18 });
    ScrollTrigger.batch(rv, {
      start: 'top 88%', once: true,
      onEnter: function (els) {
        gsap.to(els, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1, overwrite: true, clearProps: 'transform' });
      }
    });
  }

  /* ---------- Gallery page: staggered, slightly scaled entrance ---------- */
  var figs = $$('#pgrid figure');
  if (figs.length) {
    gsap.set(figs, { opacity: 0, y: 36, scale: 0.97 });
    ScrollTrigger.batch(figs, {
      start: 'top 94%', once: true,
      onEnter: function (els) {
        gsap.to(els, { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: 'power3.out', stagger: 0.08, overwrite: true, clearProps: 'transform' });
      }
    });
  }

  if (!isIndex) return;

  /* =================== HERO · "Made by fire" ===================
     Η φωτιά είναι βίντεο (assets/bq-home.js). Εδώ κινούνται μόνο διαφάνειες και μετακινήσεις, που τις κάνει η κάρτα γραφικών:
     1. σκοτάδι, ανάβει ο φούρνος, το φως απλώνεται στον κήπο
     2. η λέξη "fire." παίρνει φωτιά
     3. βάθος: η εικόνα και τα γράμματα κινούνται διαφορετικά με το ποντίκι και με το scroll */
  var hero = $('.hero'), cam = $('.hero-cam');
  var intro = root.classList.contains('hero-intro');                 /* false if the safety net already revealed the page */
  var quick = root.classList.contains('hero-quick') || performance.now() > 2000;   /* seen this session, or a slow load */
  try { sessionStorage.setItem('bq-hero', '1'); } catch (e) {}

  var h1 = $('.hero h1'), fireT = null;
  if (h1 && !h1.classList.contains('hf-name')) {
    h1.innerHTML = '<span class="ln">Made by </span><span class="ln"><em class="fire"><span class="fire-t">fire.</span><span class="fire-g" aria-hidden="true">fire.</span></em></span>';
    fireT = $('.fire-t', h1);
  }
  if (intro && !(h1 && h1.classList.contains('hf-name'))) {      /* στην αρχική με τα γράμματα τα λόγια φαίνονται από το πρώτο καρέ: αν τα κατέβαζε και τα ξανανέβαζε, το όνομα έπεφτε για λίγο πάνω στο κείμενο */
    var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.fromTo('.hero-black', { opacity: 1 }, { opacity: 0, duration: 1.1, ease: 'power1.inOut' }, 0.05)      /* ανάβει ο φούρνος */
      .fromTo('.hero-dark', { opacity: 1 }, { opacity: 0, duration: 2, ease: 'power1.inOut' }, 0.75)        /* το φως απλώνεται */
      .fromTo(cam, { scale: 1.07 }, { scale: 1, duration: 5.5, ease: 'power2.out' }, 0)
      .fromTo('.hero-in', { opacity: 0 }, { opacity: 1, duration: 1.1, ease: 'power1.out' }, 0.7)
      .fromTo('.hero h1', { y: 46 }, { y: 0, duration: 1.5 }, 0.7)
      .fromTo('.hero p, .hf-links, .hero-cta', { y: 26 }, { y: 0, duration: 1.4, stagger: 0.1, clearProps: 'transform' }, 0.85);
    if (fireT) tl.fromTo(fireT, { backgroundPosition: '50% 100%' }, { backgroundPosition: '50% 0%', duration: 1.7, ease: 'power2.inOut' }, 0.8);
    if (quick) tl.timeScale(2.2); else if (window.innerWidth < 760) tl.timeScale(1.5);      /* phones: the words and the button come up sooner */
  }
  root.classList.remove('hero-intro');      /* timeline start states are already in place: no flash */

  /* depth: the photo drifts against the mouse, the text with it */
  if (fine && cam && hero && window.innerWidth > 760) {
    var hin = $('.hero-in');
    var cx = gsap.quickTo(cam, 'x', { duration: 1.4, ease: 'power3.out' }), cy = gsap.quickTo(cam, 'y', { duration: 1.4, ease: 'power3.out' });
    var ix = gsap.quickTo(hin, 'x', { duration: 1.8, ease: 'power3.out' });
    hero.addEventListener('pointermove', function (e) {
      var nx = e.clientX / window.innerWidth - 0.5, ny = e.clientY / window.innerHeight - 0.5;
      cx(nx * -22); cy(ny * -16); ix(nx * 8);
    });
    hero.addEventListener('pointerleave', function () { cx(0); cy(0); ix(0); });
  }

  /* scroll: the photo stays behind while the page moves on */
  if (fine) gsap.to('.hero-bg', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* ---------- Story: the photo opens and drifts inside its frame ---------- */
  var frameImg = $('.story-img .frame img');
  if (frameImg) {
    gsap.fromTo('.story-img .frame', { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'power3.inOut', scrollTrigger: { trigger: '.story-img', start: 'top 80%', once: true } });
    gsap.fromTo(frameImg, { yPercent: -3, scale: 1.07 }, { yPercent: 3, scale: 1.07, ease: 'none', scrollTrigger: { trigger: '.story-img', start: 'top bottom', end: 'bottom top', scrub: true } });
  }

  /* ---------- Corporate photo: same quiet drift ---------- */
  if (fine && $('.corp-pic img')) gsap.fromTo('.corp-pic img', { yPercent: -5, scale: 1.12 }, { yPercent: 5, scale: 1.12, ease: 'none', scrollTrigger: { trigger: '.corp-pic', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* ---------- Moments: a gentle parallax inside each photo ---------- */
  if (fine) $$('.bento figure img').forEach(function (im) {
    gsap.fromTo(im, { yPercent: -5, scale: 1.12 }, { yPercent: 5, scale: 1.12, ease: 'none',
      scrollTrigger: { trigger: im.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* ---------- Magnetic primary buttons (mouse only) ---------- */
  if (fine) {
    $$('.btn.solid').forEach(function (btn) {
      var qx = gsap.quickTo(btn, 'x', { duration: 0.5, ease: 'power3.out' });
      var qy = gsap.quickTo(btn, 'y', { duration: 0.5, ease: 'power3.out' });
      btn.addEventListener('mousemove', function (e) {
        var r = btn.getBoundingClientRect();
        qx((e.clientX - (r.left + r.width / 2)) * 0.22);
        qy((e.clientY - (r.top + r.height / 2)) * 0.32);
      });
      btn.addEventListener('mouseleave', function () { qx(0); qy(0); });
    });
  }

  /* images and fonts change layout height: let ScrollTrigger re-measure */
  /* Σύνδεσμος που δείχνει σε ενότητα (π.χ. #faq): μόλις φορτώσουν όλα, σιγουρεύεται ότι η σελίδα είναι εκεί, εκτός αν ο επισκέπτης έχει ήδη κυλήσει.
     Το #book έχει δικό του κώδικα στην αρχική */
  var moved = false;
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (n) { window.addEventListener(n, function () { moved = true; }, { passive: true, once: true }); });
  function toHash() {
    if (root.hasAttribute('data-page')) return;      /* στην αρχική κάθε #ενότητα είναι δική της σελίδα (assets/bq-pages.js) */
    var id = location.hash.slice(1), e = id && id !== 'book' && id !== 'top' && document.getElementById(id); if (!e || moved) return;
    var gap = e.getBoundingClientRect().top - (parseFloat(getComputedStyle(e).scrollMarginTop) || 0); if (Math.abs(gap) < 4) return;
    if (lenis) lenis.scrollTo(window.pageYOffset + gap, { immediate: true, force: true }); else window.scrollTo({ top: window.pageYOffset + gap, behavior: 'instant' });
  }
  window.addEventListener('load', function () { ScrollTrigger.refresh(); setTimeout(toHash, 60); setTimeout(toHash, 900); });
})();
