/* Bardeque · Fire Stage
   Οι φωτογραφίες εναλλάσσονται «καίγοντας» η μία μέσα από την άλλη: ένα μέτωπο φωτιάς με πυρωμένη χρυσή άκρη
   περνάει πάνω από την εικόνα και αποκαλύπτει την επόμενη (WebGL). Χωρίς WebGL ή με «μειωμένη κίνηση» γίνεται απλό fade.
   Χρήση: BQFireStage(element, {items:[{src, full, alt}], onChange(i,item){}, hold, dur, swipe, autoplay}) */
(function () {
'use strict';
var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
var SAVE = !!(navigator.connection && navigator.connection.saveData);

var VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
var FS = [
'precision highp float;',
'varying vec2 v;',
'uniform sampler2D uA,uB;',
'uniform vec2 uRes,uO;',
'uniform float uIA,uIB,uP,uT,uZA,uZB,uSeed,uD;',
'float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
'float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
' return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}',
'float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*noise(p);p=p*2.03+vec2(17.1,9.2);a*=.5;}return s;}',
'vec2 cover(vec2 uv,float ia,float z){float ca=uRes.x/uRes.y;vec2 s=ia>ca?vec2(ca/ia,1.):vec2(1.,ia/ca);return (uv-.5)*s/z+.5;}',
'void main(){',
' vec2 uv=vec2(v.x,1.-v.y);',
' if(uP<=0.){gl_FragColor=vec4(texture2D(uA,cover(uv,uIA,uZA)).rgb,1.);return;}',
' float asp=uRes.x/uRes.y;vec2 q=vec2(uv.x*asp,uv.y);',
' float n=fbm(q*3.1+uSeed),fine=fbm(q*15.+uSeed*1.7);',
' float d=distance(q,vec2(uO.x*asp,uO.y))/uD;',
' float field=d*.86+n*.44+fine*.07;',
' float front=uP*1.52-.12;',
' float act=smoothstep(0.,.05,uP)*(1.-smoothstep(.92,1.,uP));',
' float burned=1.-smoothstep(front-.012,front+.012,field);',
/* θερμικός κυματισμός στην παλιά εικόνα, λίγο πριν φτάσει η φωτιά */
' float ahead=(1.-smoothstep(front,front+.2,field))*(1.-burned)*act;',
' vec2 wob=vec2(noise(q*18.+uT*2.2),noise(q*18.-uT*2.2+7.))-.5;',
' vec3 A=texture2D(uA,cover(uv+wob*.014*ahead,uIA,uZA)).rgb;',
' vec3 B=texture2D(uB,cover(uv,uIB,uZB)).rgb;',
/* η παλιά εικόνα μαυρίζει πριν καεί */
' float ch=(1.-smoothstep(front+.004,front+.1,field))*act;',
' A=mix(A,A*vec3(.1,.055,.035),ch*.94);',
/* η νέα εικόνα βγαίνει ζεστή πίσω από το μέτωπο και μετά «κρυώνει» */
' float behind=smoothstep(front-.17,front,field)*burned*act;',
' B+=vec3(1.,.42,.1)*behind*.38;',
' vec3 col=mix(A,B,burned);',
/* πυρωμένη γραμμή + σπίθες */
' float df=abs(field-front);',
' float e=1.-smoothstep(0.,.04,df),core=1.-smoothstep(0.,.011,df);',
' float fl=.72+.28*noise(q*42.+uT*7.);',
' col+=(mix(vec3(.95,.22,.03),vec3(1.,.7,.24),e)*e*fl*1.3+vec3(1.,.94,.74)*core)*act;',
' float sp=step(.9935,hash(floor(q*170.)+floor(uT*16.)*.37))*(1.-smoothstep(0.,.16,df));',
' col+=vec3(1.,.66,.22)*sp*act*1.4;',
' gl_FragColor=vec4(col,1.);',
'}'].join('\n');

var ORIGINS = [[0, 1], [1, .15], [.08, 0], [1, .9], [.5, 1.05], [0, .4]];

/* οι φωτογραφίες από τη βάση έρχονται από άλλο domain: χωρίς CORS το WebGL δεν τις δέχεται και χάνεται το εφέ */
function put(im, u) { try { if (new URL(u, location.href).origin !== location.origin) im.crossOrigin = 'anonymous'; } catch (e) {} im.src = u; }

function BQFireStage(root, opt) {
  opt = opt || {};
  var items = opt.items || [], n = items.length;
  if (!root || !n) return null;
  var hold = opt.hold || 4600, dur = RM ? 500 : (opt.dur || 1500), auto = opt.autoplay !== false && !RM && n > 1;
  var idx = Math.max(0, Math.min(n - 1, opt.start || 0)), nxt = -1, p = 0, tStart = 0, aT0 = 0, bT0 = 0, acc = 0, held = 0, pending = null;
  var origin = [0, 1], oi = 0, seed = Math.random() * 40;
  var raf = 0, running = false, inView = true, last = 0, dead = false, busy = false;

  root.classList.add('fs');
  var cv = document.createElement('canvas'); cv.className = 'fs-cv'; cv.setAttribute('aria-hidden', 'true');
  var la = new Image(), lb = new Image(); la.className = 'fs-im a'; lb.className = 'fs-im b'; la.decoding = lb.decoding = 'async';
  function pic(im, i) { im.alt = items[i].alt || ''; put(im, items[i].src); }      /* μαζί με κάθε φωτογραφία αλλάζει και η περιγραφή της */
  pic(la, idx); lb.setAttribute('aria-hidden', 'true');
  root.insertBefore(lb, root.firstChild); root.insertBefore(la, root.firstChild); root.insertBefore(cv, root.firstChild);

  /* ---------- WebGL ---------- */
  var gl = null, U = {}, tex = [];
  if (!RM) { try { gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }) || cv.getContext('experimental-webgl'); } catch (e) { gl = null; } }
  if (gl) {
    var sh = function (type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
    var vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS), pr = gl.createProgram();
    if (vs && fs) { gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr); }
    if (!vs || !fs || !gl.getProgramParameter(pr, gl.LINK_STATUS)) gl = null;
    else {
      gl.useProgram(pr);
      var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      ['uA', 'uB', 'uRes', 'uO', 'uIA', 'uIB', 'uP', 'uT', 'uZA', 'uZB', 'uSeed', 'uD'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
      gl.uniform1i(U.uA, 0); gl.uniform1i(U.uB, 1);
      cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); gl = null; root.classList.remove('fs-gl'); pic(la, idx); lb.style.opacity = 0; });
    }
  }
  function upload(i, img, q) {
    if (!gl) return;
    var t = tex[i] || (tex[i] = { t: gl.createTexture(), q: 0, ia: 1 });
    if (q <= t.q) return;
    try {
      gl.bindTexture(gl.TEXTURE_2D, t.t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      t.q = q; t.ia = img.naturalWidth / Math.max(1, img.naturalHeight);
    } catch (e) { /* π.χ. μολυσμένη εικόνα: μένουμε στο fade */ gl = null; root.classList.remove('fs-gl'); }
  }
  /* φορτώνει πρώτα τη μικρή εικόνα (γρήγορα) και μετά, αθόρυβα, τη μεγάλη */
  var loading = {};
  function load(i, cb) {
    if (!gl) { var im0 = new Image(); im0.onload = im0.onerror = function () { cb && cb(); }; put(im0, items[i].src); return; }
    if (tex[i] && tex[i].q) { cb && cb(); if (tex[i].q < 2) full(i); return; }
    if (loading[i]) { loading[i].push(cb); return; }
    loading[i] = [cb];
    var im = new Image(); im.decoding = 'async';
    im.onload = function () { upload(i, im, 1); var l = loading[i] || []; loading[i] = null; l.forEach(function (f) { f && f(); }); full(i); };
    im.onerror = function () { var l = loading[i] || []; loading[i] = null; l.forEach(function (f) { f && f(); }); };
    put(im, items[i].src);
  }
  function full(i) {
    var it = items[i]; if (!gl || SAVE || !it.full || it.full === it.src || it._f) return; it._f = 1;
    var im = new Image(); im.decoding = 'async';
    im.onload = function () { var go = function () { if (dead) return; if (nxt >= 0) return setTimeout(go, 300); upload(i, im, 2); }; go(); };
    put(im, it.full);
  }

  /* ---------- μέγεθος ---------- */
  function size() {
    var r = root.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    var w = Math.max(2, Math.round(r.width * dpr)), h = Math.max(2, Math.round(r.height * dpr));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; if (gl) gl.viewport(0, 0, w, h); }
  }
  if ('ResizeObserver' in window) new ResizeObserver(function () { size(); if (!running) draw(performance.now()); }).observe(root); else window.addEventListener('resize', size);

  /* ---------- σχεδίαση ---------- */
  var ease = function (t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
  var zoom = function (t0, now) { return 1 + .065 * Math.min(1, Math.max(0, (now - t0) / (hold + dur))); };
  var drawn = false;
  function draw(now) {
    if (gl && tex[idx] && tex[idx].q) {
      var A = tex[idx], B = nxt >= 0 && tex[nxt] && tex[nxt].q ? tex[nxt] : A, asp = cv.width / cv.height;
      var ox = origin[0] * asp, oy = origin[1], D = Math.max(Math.hypot(ox, oy), Math.hypot(asp - ox, oy), Math.hypot(ox, 1 - oy), Math.hypot(asp - ox, 1 - oy));
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, A.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, B.t);
      gl.uniform2f(U.uRes, cv.width, cv.height); gl.uniform2f(U.uO, origin[0], origin[1]);
      gl.uniform1f(U.uIA, A.ia); gl.uniform1f(U.uIB, B.ia); gl.uniform1f(U.uP, nxt >= 0 ? ease(p) : 0); gl.uniform1f(U.uT, (now % 100000) / 1000);
      gl.uniform1f(U.uZA, zoom(aT0, now)); gl.uniform1f(U.uZB, zoom(bT0, now)); gl.uniform1f(U.uSeed, seed); gl.uniform1f(U.uD, D);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!drawn) { drawn = true; root.classList.add('fs-gl'); }
    } else if (!gl) {
      lb.style.opacity = nxt >= 0 ? ease(p) : 0;
    }
  }
  function frame(now) {
    raf = 0; if (!running) return;
    var dt = Math.min(64, now - last); last = now;
    if (nxt >= 0) { p = Math.min(1, (now - tStart) / dur); if (p >= 1) finish(now); }
    else if (auto && !held && !busy) { acc += dt; if (acc >= hold) { acc = 0; api.next(); } }
    root.style.setProperty('--fs-p', (nxt >= 0 || !auto ? 0 : Math.min(1, acc / hold)).toFixed(3));
    draw(now);
    raf = requestAnimationFrame(frame);
  }
  function start() { if (running || dead || !inView || document.hidden) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
  function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
  function finish(now) {
    idx = nxt; nxt = -1; p = 0; aT0 = bT0; acc = 0;
    if (!gl) { pic(la, idx); lb.style.opacity = 0; } else la.alt = items[idx].alt || '';
    if (pending) { var q = pending; pending = null; if (q[0] !== idx) return api.go(q[0], q[1]); }
    load((idx + 1) % n);
  }

  /* ---------- API ---------- */
  var api = {
    get index() { return nxt >= 0 ? nxt : idx; },
    get count() { return n; },
    go: function (i, o) {
      i = ((i % n) + n) % n;
      if (busy || nxt >= 0) { pending = i === nxt ? null : [i, o]; return; }
      if (i === idx) return;
      acc = 0;
      var want = i, org = o || ORIGINS[oi++ % ORIGINS.length];
      busy = true; /* κλειδώνει μέχρι να φορτώσει η εικόνα */
      load(want, function () {
        busy = false; if (dead) return;
        origin = org; seed = Math.random() * 40; nxt = want; p = 0; tStart = performance.now(); bT0 = tStart;
        if (!gl) pic(lb, want);
        if (opt.onChange) try { opt.onChange(want, items[want]); } catch (e) {}
        start();
      });
    },
    next: function (o) { api.go(api.index + 1, o); },
    prev: function (o) { api.go(api.index - 1, o); },
    hold: function (v) { held = Math.max(0, held + (v ? 1 : -1)); },
    refresh: function () { size(); draw(performance.now()); },
    destroy: function () { dead = true; stop(); }
  };

  /* ---------- άγγιγμα / ποντίκι / πληκτρολόγιο ---------- */
  var pd = null;
  root.addEventListener('pointerdown', function (e) { if (e.button) return; pd = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  root.addEventListener('pointercancel', function () { pd = null; });
  root.addEventListener('pointerup', function (e) {
    if (!pd || (e.target.closest && e.target.closest('button,a'))) { pd = null; return; }
    var dx = e.clientX - pd.x, dy = e.clientY - pd.y, r = root.getBoundingClientRect(), oy = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)), quick = performance.now() - pd.t < 700; pd = null;
    if (opt.swipe !== false && Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.3) { if (dx < 0) api.next([1.02, oy]); else api.prev([-.02, oy]); }
    else if (opt.tap !== false && quick && Math.abs(dx) < 10 && Math.abs(dy) < 10) api.next([(e.clientX - r.left) / r.width, oy]);
    else return;
    root.classList.add('fs-used');
  });
  root.addEventListener('keydown', function (e) {
    if (e.target !== root) return;
    if (e.key === 'ArrowRight') { api.next([1.02, .5]); e.preventDefault(); } else if (e.key === 'ArrowLeft') { api.prev([-.02, .5]); e.preventDefault(); }
  });

  /* ---------- ζωή ---------- */
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { inView = es[0].isIntersecting; if (inView) start(); else stop(); }, { threshold: .12 }).observe(root);
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
  size(); aT0 = performance.now();
  load(idx, function () { if (dead) return; aT0 = performance.now(); draw(aT0); start(); load((idx + 1) % n); });
  return api;
}
window.BQFireStage = BQFireStage;
})();
