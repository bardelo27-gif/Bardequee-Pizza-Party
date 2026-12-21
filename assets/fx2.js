/* Bardeque · motion layer v2 (design 2026-12). GSAP + ScrollTrigger + Lenis.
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
    var navIn = $('.nav-in'), hdrOff = navIn ? Math.round(navIn.getBoundingClientRect().height + 20) : 90;
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, anchors: { offset: -hdrOff } });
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

  /* =================== HERO · "Made by fire" ===================
     1. ignition: the scene starts dark, the oven fire catches, its light spills over the garden
     2. "fire." heats up from a dark ember to glowing gold
     3. firelight, embers, steam and the word's glow all pulse with the flames (same clock as the oven canvas)
     4. depth: the photo, the haze and the text move at different speeds with the mouse; scrolling dollies into the oven */
  var hero = $('.hero');
  var cam = $('.hero-cam'), night = $('.hero-night'), glowL = $('.hero-glow'), fireCv = $('#oven-fire');
  var intro = root.classList.contains('hero-intro');                 /* false if the safety net already revealed the page */
  var quick = root.classList.contains('hero-quick') || performance.now() > 2000;   /* seen this session, or a slow load */
  try { sessionStorage.setItem('bq-hero', '1'); } catch (e) {}

  var h1 = $('.hero h1'), fireT = null, fireG = null;
  if (h1) {
    h1.innerHTML = '<span class="ln"><span>Made</span></span><span class="ln"><span>by <em class="fire"><span class="fire-t">fire.</span><span class="fire-g" aria-hidden="true">fire.</span></em></span></span>';
    fireT = $('.fire-t', h1); fireG = $('.fire-g', h1);
  }

  var amb = intro ? { glow: 0, text: 0, steam: 0 } : { glow: 1, text: 1, steam: 1 };   /* light levels; the flicker multiplies them */
  var air = { mx: 0, my: 0, on: true };
  if (intro) {                              /* hold the dark until the first frame of the timeline */
    if (night) gsap.set(night, { autoAlpha: 1, '--r': -30 });
    if (glowL) glowL.style.opacity = 0;
  }
  var tl = gsap.timeline({ defaults: { ease: 'power4.out' }, paused: !intro });
  if (cam) tl.fromTo(cam, { scale: 1.08 }, { scale: 1, duration: 9, ease: 'power2.out' }, 0);
  if (night) {
    tl.set(night, { autoAlpha: 1, '--r': -30 }, 0)
      .to(night, { '--r': 15, duration: 0.9, ease: 'power2.out' }, 0.3)          /* the mouth lights up */
      .to(night, { '--r': 135, duration: 1.8, ease: 'power2.inOut' }, 0.85)       /* light spills over the scene */
      .set(night, { autoAlpha: 0 }, 2.7);
  }
  if (fireCv) tl.fromTo(fireCv, { opacity: 0 }, { keyframes: { opacity: [0.55, 0.15, 0.8, 0.45, 1] }, duration: 0.9, ease: 'none' }, 0.12);
  tl.to(amb, { glow: 1.3, duration: 0.9, ease: 'power2.out' }, 0.4)
    .to(amb, { glow: 1, duration: 1.4, ease: 'sine.inOut' }, 1.4)
    .to(amb, { steam: 1, duration: 1.6, ease: 'sine.inOut' }, 1.7)        /* steam shows once the light reaches the pizzas */
    .from('.hk-line', { scaleX: 0, duration: 1.1, ease: 'power3.inOut' }, 0.6)
    .from('.hk-dot', { scale: 0, opacity: 0, duration: 0.7, ease: 'back.out(3)' }, 1.2)
    .from('.hero-kicker .eyebrow', { x: -14, opacity: 0, duration: 1 }, 0.95)
    .from('.hero h1 .ln>span', { yPercent: 115, rotate: 2.5, duration: 1.3, stagger: 0.13, force3D: false }, 0.8);   /* 2D keeps Safari's gradient text crisp */
  if (fireT) {
    tl.fromTo(fireT, { backgroundPosition: '50% 100%' }, { backgroundPosition: '50% 0%', duration: 1.8, ease: 'power2.inOut' }, 1.0)
      .to(amb, { text: 1.45, duration: 0.6, ease: 'power2.in' }, 1.55)
      .to(amb, { text: 1, duration: 1.1, ease: 'sine.out' }, 2.15);
  }
  tl.from('.hero p', { y: 24, opacity: 0, duration: 1.1 }, 1.35)
    .fromTo('.hero-cta>*', { y: 22, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, stagger: 0.12, clearProps: 'transform' }, 1.5)
    .from('.hero-scroll', { opacity: 0, duration: 1 }, 2.1)
    .from('.hero-avail', { opacity: 0, y: 22, duration: 1.1, ease: 'power3.out' }, 2.0)
    .add(function () { $$('.hero h1 .ln').forEach(function (l) { l.classList.add('open'); }); }, 2.4);
  if (quick) tl.timeScale(2.4);
  else if (window.innerWidth < 760) tl.timeScale(1.8);              /* phones: the words and the button come up sooner */
  if (!intro) { tl.progress(1); if (fireT) fireT.style.backgroundPosition = '50% 0%'; }
  root.classList.remove('hero-intro');      /* timeline start states are already in place: no flash */

  /* firelight: one flicker for the light, the flames (oven canvas uses the same formula and clock) and the word */
  function flick(t) { return 0.92 + 0.08 * Math.sin(t * 9.3) * Math.sin(t * 4.1 + 1) + 0.05 * Math.sin(t * 17.7); }
  var phone = window.innerWidth < 760, gf = 0;
  gsap.ticker.add(function () {
    if (!air.on || (phone && (gf++ & 1))) return;
    var k = (flick(performance.now() / 1000) - 0.79) / 0.26;   /* 0..1 */
    if (glowL) glowL.style.opacity = (amb.glow * (0.6 + 0.4 * k)).toFixed(3);
    if (fireG) fireG.style.opacity = (amb.text * (0.42 + 0.38 * k)).toFixed(3);
  });

  /* depth: photo and haze drift against the mouse, the text drifts with it */
  if (fine && cam && hero) {
    var hin = $('.hero-in');
    var cx = gsap.quickTo(cam, 'x', { duration: 1.4, ease: 'power3.out' }), cy = gsap.quickTo(cam, 'y', { duration: 1.4, ease: 'power3.out' });
    var ix = gsap.quickTo(hin, 'x', { duration: 1.8, ease: 'power3.out' }), iy = gsap.quickTo(hin, 'y', { duration: 1.8, ease: 'power3.out' });
    hero.addEventListener('pointermove', function (e) {
      var nx = e.clientX / window.innerWidth - 0.5, ny = e.clientY / window.innerHeight - 0.5;
      cx(nx * -26); cy(ny * -16); ix(nx * 10); iy(ny * 6);
      air.mx = nx; air.my = ny;
    });
    hero.addEventListener('pointerleave', function () { cx(0); cy(0); ix(0); iy(0); air.mx = air.my = 0; });
  }

  /* scroll: dolly into the oven while the words lift away */
  gsap.to('.hero-bg', {
    yPercent: 7, scale: 1.1, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
  });
  gsap.to('.hero-in', {
    yPercent: -14, opacity: 0.1, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: '25% top', end: 'bottom top', scrub: true }
  });

  /* ---------- Atmosphere: embers from the oven, steam off the pizzas, out-of-focus sparks near the lens ---------- */
  (function atmosphere() {
    if (!cam || !fireCv) return;
    var cv = document.createElement('canvas');
    cv.className = 'hero-air';
    cv.setAttribute('aria-hidden', 'true');
    cam.appendChild(cv);
    var ctx = cv.getContext('2d');
    if (!ctx) return;
    var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var small = window.innerWidth < 760;
    var IMG_W = 1536, IMG_H = 1024, ox = 0, oy = 0, sc = 1;
    function layout() {
      small = window.innerWidth < 760;
      W = cam.offsetWidth; H = cam.offsetHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sc = Math.max(W / IMG_W, H / IMG_H);
      var px = small ? 0.78 : 0.72, py = small ? 0.40 : 0.55;   /* same placement as .hero-stage */
      ox = (W - IMG_W * sc) * px; oy = (H - IMG_H * sc) * py;
      var stg = $('.hero-stage');                               /* phones frame the photo differently: read the real box */
      if (small && stg && stg.offsetWidth) { ox = stg.offsetLeft; oy = stg.offsetTop; sc = stg.offsetWidth / IMG_W; }
    }
    layout();
    var rz = 0;
    window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(layout, 120); });

    function sprite(size, draw) { var c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size); return c; }
    var EMBER = sprite(48, function (g, s) {
      var r = g.createRadialGradient(24, 24, 0, 24, 24, 24);
      r.addColorStop(0, 'rgba(255,235,170,1)'); r.addColorStop(0.25, 'rgba(255,160,60,.85)'); r.addColorStop(1, 'rgba(255,90,20,0)');
      g.fillStyle = r; g.fillRect(0, 0, s, s);
    });
    var BOKEH = sprite(96, function (g, s) {
      var r = g.createRadialGradient(48, 48, 0, 48, 48, 48);
      r.addColorStop(0, 'rgba(255,196,120,.55)'); r.addColorStop(0.6, 'rgba(255,170,90,.42)'); r.addColorStop(0.82, 'rgba(255,150,70,.16)'); r.addColorStop(1, 'rgba(255,140,60,0)');
      g.fillStyle = r; g.fillRect(0, 0, s, s);
    });
    var STEAM = [0, 1, 2, 3].map(function (n) {
      return sprite(256, function (g, s) {          /* a soft, slightly curling column of vapour, dense at its foot */
        var seed = n * 1.7 + Math.random();
        for (var i = 0; i < 22; i++) {
          var t = i / 21;
          var y = s * (0.9 - t * 0.74);
          var x = s / 2 + Math.sin(t * 4.2 + seed) * s * 0.09 * (0.3 + t) + (Math.random() - 0.5) * s * 0.05;
          var r0 = s * (0.07 + 0.13 * t + Math.random() * 0.03);
          var r = g.createRadialGradient(x, y, 0, x, y, r0);
          var a = 0.15 * (1 - t * 0.6);
          r.addColorStop(0, 'rgba(255,247,236,' + a.toFixed(3) + ')'); r.addColorStop(1, 'rgba(255,247,236,0)');
          g.fillStyle = r; g.fillRect(0, 0, s, s);
        }
      });
    });

    var rnd = Math.random;
    /* embers: born in the oven mouth (photo coordinates) */
    var E = [], NE = small ? 16 : 34;
    function ember(p, init) {
      p.x0 = 1130 + rnd() * 195; p.y = 468 + rnd() * 24; p.vy = 30 + rnd() * 66;
      p.life = 2.4 + rnd() * 3.6; p.age = init ? rnd() * p.life : 0;
      p.r = 0.35 + rnd() * 0.8; p.ph = rnd() * 6.283; p.sw = 8 + rnd() * 28; p.fl = 3 + rnd() * 7; p.drift = 4 + rnd() * 16;
    }
    for (var i = 0; i < NE; i++) { var e = {}; ember(e, true); E.push(e); }
    /* steam: rising off the two pizzas (ellipses in photo coordinates) */
    var PIZ = [{ x: 1003, y: 798, rx: 215, ry: 88 }, { x: 637, y: 700, rx: 160, ry: 52 }];
    var S = [], NS = small ? 9 : 18;
    function steam(p, init) {
      var z = PIZ[rnd() < 0.62 ? 0 : 1], a = rnd() * 6.283, d = Math.sqrt(rnd()) * 0.78;
      p.x0 = z.x + Math.cos(a) * z.rx * d; p.y0 = z.y + Math.sin(a) * z.ry * d;
      p.life = 3.2 + rnd() * 2.8; p.age = init ? rnd() * p.life : 0;
      p.vy = 14 + rnd() * 14; p.s0 = 90 + rnd() * 50; p.s1 = 210 + rnd() * 120;
      p.a = 0.42 + rnd() * 0.36; p.rot = (rnd() - 0.5) * 0.25; p.vr = (rnd() - 0.5) * 0.12; p.sw = 6 + rnd() * 14; p.ph = rnd() * 6.283;
      p.fx = rnd() < 0.5 ? -1 : 1;
      p.img = STEAM[(rnd() * 4) | 0];
    }
    for (i = 0; i < NS; i++) { var s0 = {}; steam(s0, true); S.push(s0); }
    /* bokeh: big soft sparks close to the camera, in screen space, strongest parallax */
    var B = [], NB = small ? 4 : 7;
    function bokeh(p, init) {
      p.x = (0.3 + rnd() * 0.75) * W; p.y = init ? rnd() * H : H + 60; p.vy = 7 + rnd() * 12;
      p.r = 10 + rnd() * 30; p.a = 0.07 + rnd() * 0.13; p.ph = rnd() * 6.283; p.d = 30 + rnd() * 50; p.sw = 12 + rnd() * 26;
    }
    for (i = 0; i < NB; i++) { var b = {}; bokeh(b, true); B.push(b); }

    var nf = 0;
    gsap.ticker.add(function (time, dt) {
      if (!air.on) return;
      if (small && (nf++ & 1)) return;                     /* phones: 30 fps is plenty for smoke and sparks */
      dt = Math.min(dt / 1000 * (small ? 2 : 1), 0.08);
      ctx.clearRect(0, 0, W, H);
      var lit = Math.min(1, amb.glow);                     /* nothing glows before the fire is lit */
      if (lit <= 0.01) return;
      var k = (flick(performance.now() / 1000) - 0.79) / 0.26;
      var i, q, u, a, s, x, y;

      ctx.globalCompositeOperation = 'source-over';
      for (i = 0; i < S.length; i++) {
        q = S[i]; q.age += dt;
        if (q.age >= q.life) { steam(q, false); continue; }
        u = q.age / q.life;
        a = Math.sin(Math.PI * Math.min(1, u * 1.15)) * q.a * amb.steam * (0.88 + 0.12 * k);   /* swell, then thin out */
        if (a < 0.01) continue;
        s = (q.s0 + (q.s1 - q.s0) * Math.sqrt(u)) * sc;
        x = ox + (q.x0 + Math.sin(q.age * 0.8 + q.ph) * q.sw * u + 6 * q.age) * sc;
        y = oy + (q.y0 - q.vy * q.age) * sc;
        ctx.globalAlpha = Math.min(1, a);
        ctx.save(); ctx.translate(x, y); ctx.rotate(q.rot + q.vr * q.age); ctx.scale(q.fx * (0.75 + 0.35 * u), 1);
        ctx.drawImage(q.img, -s / 2, -s * 0.9, s, s); ctx.restore();          /* anchored at its foot on the pizza */
      }

      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < E.length; i++) {
        q = E[i]; q.age += dt;
        if (q.age >= q.life) { ember(q, false); continue; }
        u = q.age / q.life;
        q.y -= q.vy * dt * (1 - u * 0.45);
        x = q.x0 + Math.sin(q.age * 1.6 + q.ph) * q.sw * u + q.drift * q.age;
        a = (u < 0.08 ? u / 0.08 : 1) * (1 - u) * (1 - u) * (0.65 + 0.35 * Math.sin(time * q.fl + q.ph)) * lit;
        if (a < 0.02) continue;
        s = q.r * (1 - u * 0.6) * 20 * sc;
        ctx.globalAlpha = Math.min(1, a * 1.25);
        ctx.drawImage(EMBER, ox + x * sc - s / 2, oy + q.y * sc - s / 2, s, s);
      }

      for (i = 0; i < B.length; i++) {
        q = B[i]; q.y -= q.vy * dt;
        if (q.y < -80) { bokeh(q, false); continue; }
        x = q.x + Math.sin(time * 0.35 + q.ph) * q.sw - air.mx * q.d;
        y = q.y - air.my * q.d * 0.6;
        ctx.globalAlpha = q.a * lit * (0.7 + 0.3 * Math.sin(time * 1.3 + q.ph)) * (0.8 + 0.2 * k);
        s = q.r * 2;
        ctx.drawImage(BOKEH, x - q.r, y - q.r, s, s);
      }
      ctx.globalAlpha = 1;
    });
  })();

  /* everything above rests while the hero is off screen or the tab is hidden */
  ScrollTrigger.create({ trigger: '.hero', start: 'top bottom', end: 'bottom top', onToggle: function (self) { air.on = self.isActive && !document.hidden; } });
  document.addEventListener('visibilitychange', function () { air.on = !document.hidden && window.scrollY < window.innerHeight * 1.2; });

  /* ---------- Story section ---------- */
  var frameImg = $('.story-img .frame img');
  if (frameImg) {
    gsap.fromTo('.story-img .frame', { clipPath: 'inset(12% 12% 12% 12% round 30px)' },
      { clipPath: 'inset(0% 0% 0% 0% round 30px)', duration: 1.6, ease: 'power3.out',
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

  /* ---------- Footer: the big line rises, the logo rolls in ---------- */
  if ($('.foot-brand img')) gsap.from('.foot-brand img', {
    scale: 0.7, opacity: 0, rotate: -60, duration: 1.4, ease: 'power3.out',
    scrollTrigger: { trigger: '.foot-grid', start: 'top 92%', once: true }
  });

  /* ---------- Moments: a gentle parallax inside each photo ---------- */
  if (fine) $$('.bento figure img').forEach(function (im) {
    gsap.fromTo(im, { yPercent: -5, scale: 1.12 }, { yPercent: 5, scale: 1.12, ease: 'none',
      scrollTrigger: { trigger: im.parentNode, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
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
