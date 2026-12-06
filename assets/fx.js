/* Bardeque · motion layer. GSAP + ScrollTrigger + Lenis.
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
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, anchors: { offset: -80 } });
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
    gsap.set(rv, { opacity: 0, y: 46 });
    ScrollTrigger.batch(rv, {
      start: 'top 88%', once: true,
      onEnter: function (els) {
        gsap.to(els, { opacity: 1, y: 0, duration: 1.15, ease: 'power3.out', stagger: 0.14, overwrite: true, clearProps: 'transform' });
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

  /* ---------- Hero intro ---------- */
  var h1 = $('.hero h1');
  var em = h1 && $('em', h1);
  if (h1) {
    h1.innerHTML = '<span class="ln"><span>Made</span></span><span class="ln"><span>by <em>fire.</em></span></span>';
    em = $('em', h1);
  }
  var tl = gsap.timeline({ defaults: { ease: 'power4.out' }, delay: 0.15 });
  tl.from('.nav', { yPercent: -100, opacity: 0, duration: 1, clearProps: 'transform,opacity' }, 0)
    .from('.hero .eyebrow', { y: 18, opacity: 0, duration: 0.9 }, 0.2)
    .from('.hero h1 .ln>span', { yPercent: 115, rotate: 2.5, duration: 1.3, stagger: 0.14 }, 0.3)
    .from('.hero p', { y: 24, opacity: 0, duration: 1 }, 0.95)
    .fromTo('.hero-cta', { y: 22, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, clearProps: 'transform' }, 1.1)
    .from('.hero .scroll', { opacity: 0, duration: 1 }, 1.5);

  /* ---------- Flickering firelight on the word "fire." ---------- */
  var flickerOn = true, flicking = false;
  function flick() {
    if (!em || flicking) return;
    flicking = true;
    gsap.to(em, {
      '--glow': gsap.utils.random(0.22, 1), duration: gsap.utils.random(0.08, 0.34), ease: 'sine.inOut',
      onComplete: function () { flicking = false; if (flickerOn) flick(); }
    });
  }
  flick();

  /* ---------- Hero parallax: the oven drifts slower than the page ---------- */
  gsap.to('.hero-bg', {
    yPercent: 9, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
  });
  gsap.to('.hero-in', {
    yPercent: -12, opacity: 0.15, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: '30% top', end: 'bottom top', scrub: true }
  });

  /* ---------- Rising embers (canvas, additive, drawn from a pre-rendered sprite) ---------- */
  (function embers() {
    var bg = $('.hero-bg');
    var host = $('#oven-fire');
    if (!bg || !host) return;
    var cv = document.createElement('canvas');
    cv.className = 'fx-embers';
    cv.setAttribute('aria-hidden', 'true');
    bg.appendChild(cv);
    var ctx = cv.getContext('2d');
    var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var small = window.innerWidth < 760;
    var N = small ? 14 : 30;
    var IMG_W = 1536, IMG_H = 1024;

    /* soft glowing dot, drawn once */
    var sp = document.createElement('canvas'); sp.width = sp.height = 48;
    var sx = sp.getContext('2d');
    var g = sx.createRadialGradient(24, 24, 0, 24, 24, 24);
    g.addColorStop(0, 'rgba(255,235,170,1)');
    g.addColorStop(0.25, 'rgba(255,160,60,.85)');
    g.addColorStop(1, 'rgba(255,90,20,0)');
    sx.fillStyle = g; sx.fillRect(0, 0, 48, 48);

    var ox = 0, oy = 0, sc = 1;
    function layout() {
      W = bg.offsetWidth; H = bg.offsetHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sc = Math.max(W / IMG_W, H / IMG_H);
      var px = small ? 0.78 : 0.72, py = small ? 0.40 : 0.55;   /* same object-position as the hero photo */
      ox = (W - IMG_W * sc) * px; oy = (H - IMG_H * sc) * py;
    }
    layout();
    window.addEventListener('resize', function () { small = window.innerWidth < 760; layout(); });

    var P = [];
    function spawn(p, initial) {
      p.x = 1130 + Math.random() * 190;            /* oven mouth, in photo coordinates */
      p.y = 470 + Math.random() * 20;
      p.vy = 28 + Math.random() * 62;              /* px/s in photo space */
      p.life = 2.4 + Math.random() * 3.4;
      p.age = initial ? Math.random() * p.life : 0;
      p.r = 0.35 + Math.random() * 0.75;
      p.ph = Math.random() * 6.283;
      p.sw = 8 + Math.random() * 26;               /* sideways wander */
      p.fl = 3 + Math.random() * 6;                /* flicker speed */
      p.drift = 4 + Math.random() * 14;            /* wind to the right */
      p.x0 = p.x;
    }
    for (var i = 0; i < N; i++) { var p = {}; spawn(p, true); P.push(p); }

    var on = true;
    function tick(time, dt) {
      if (!on) return;
      dt = Math.min(dt / 1000, 0.05);
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < P.length; i++) {
        var q = P[i];
        q.age += dt;
        if (q.age >= q.life) { spawn(q, false); continue; }
        var u = q.age / q.life;
        q.y -= q.vy * dt * (1 - u * 0.45);
        var x = q.x0 + Math.sin(q.age * 1.6 + q.ph) * q.sw * u + q.drift * q.age;
        var fade = (u < 0.08 ? u / 0.08 : 1) * (1 - u) * (1 - u);
        var flick = 0.65 + 0.35 * Math.sin(time * q.fl + q.ph);
        var a = fade * flick;
        if (a < 0.02) continue;
        var s = q.r * (1 - u * 0.6) * 14 * sc;
        ctx.globalAlpha = Math.min(1, a);
        ctx.drawImage(sp, ox + x * sc - s / 2, oy + q.y * sc - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
    }
    gsap.ticker.add(tick);
    ScrollTrigger.create({
      trigger: '.hero', start: 'top bottom', end: 'bottom top',
      onToggle: function (self) { on = self.isActive; flickerOn = self.isActive; if (self.isActive) flick(); }
    });
    document.addEventListener('visibilitychange', function () { on = !document.hidden; });
  })();

  /* ---------- Story section ---------- */
  var frameImg = $('.story-img .frame img');
  if (frameImg) {
    gsap.fromTo('.story-img .frame', { clipPath: 'inset(14% 14% 14% 14%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'power3.out',
        scrollTrigger: { trigger: '.story-img', start: 'top 85%', once: true } });
    gsap.fromTo(frameImg, { yPercent: -7, scale: 1.18 },
      { yPercent: 7, scale: 1.18, ease: 'none',
        scrollTrigger: { trigger: '.story-img', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
  }
  gsap.from('.badge', {
    scale: 0, rotate: -120, duration: 1.4, ease: 'back.out(1.6)',
    scrollTrigger: { trigger: '.story-img', start: 'top 65%', once: true }
  });
  gsap.from('#story .rule', {
    scaleX: 0, transformOrigin: 'left center', duration: 1.2, ease: 'power3.out',
    scrollTrigger: { trigger: '#story .rule', start: 'top 92%', once: true }
  });

  /* count-up: 96h, 2 ... (non-numeric items such as "Live" stay as they are) */
  $$('.stats b').forEach(function (b) {
    var m = /^(\d+)(.*)$/.exec((b.textContent || '').trim());
    if (!m) return;
    var end = +m[1], suffix = m[2], o = { v: 0 };
    b.textContent = '0' + suffix;
    gsap.to(o, {
      v: end, duration: 2.2, ease: 'power2.out',
      onUpdate: function () { b.textContent = Math.round(o.v) + suffix; },
      scrollTrigger: { trigger: '.stats', start: 'top 90%', once: true }
    });
  });

  /* ---------- Marquee leans into the scroll speed ---------- */
  var mq = $('.marquee');
  if (mq) {
    var skew = gsap.quickTo(mq, 'skewX', { duration: 0.5, ease: 'power3.out' });
    ScrollTrigger.create({
      onUpdate: function (self) { skew(gsap.utils.clamp(-5, 5, self.getVelocity() / -450)); }
    });
  }

  /* ---------- Footer logo ---------- */
  gsap.from('.foot-big img', {
    scale: 0.82, opacity: 0, rotate: -25, duration: 1.4, ease: 'power3.out',
    scrollTrigger: { trigger: '.foot-big', start: 'top 92%', once: true }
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
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
