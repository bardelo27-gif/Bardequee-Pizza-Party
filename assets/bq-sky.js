/* Bardeque · bq-sky.js: ο ουρανός της αρχικής κινείται και αλλάζει συνέχεια αποχρώσεις (ζητήθηκε 25/12/2026). Μόνο στην αρχική, οι άλλες σελίδες μένουν όπως είναι.
   Ξεκινά από το μπλε που διάλεξε ο ιδιοκτήτης και περνά από βιολετί, ροζ, φωτιά, χρυσό και πετρόλ. Η διαδρομή έχει μικρές τυχαίες αποκλίσεις, οπότε δεν βγαίνει ποτέ δύο φορές ίδιος.
   Τα χρώματα αλλάζουν, η φωτεινότητα όχι: σκούρα πίσω από τα άσπρα κείμενα, ανοιχτή πίσω από τη λίστα και τη φράση. Έτσι διαβάζονται όλα, όποιο χρώμα κι αν περνά.
   Πού αρχίζει και πού τελειώνει το φως το μετρά το assets/bq-fall.js (event «bq:sky»). Το scroll τον κάνει να τρέχει για λίγο πιο γρήγορα (event «bq:gust»).
   Ζωγραφίζεται με WebGL στη μισή ανάλυση, 30 φορές το δευτερόλεπτο, και σταματά όταν δεν φαίνεται. Χωρίς WebGL, ή με «μείωση κίνησης», μένει ο ακίνητος ουρανός του assets/fall.css. */
(function () {
  'use strict';
  var W = window, D = document, H = D.documentElement, cv = D.getElementById('sky'), hero = cv && cv.closest('.hero'), bar = hero && hero.querySelector('.hero-cta'), film = D.getElementById('heroVideo');
  if (!cv || H.classList.contains('pz-run') || H.hasAttribute('data-color') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  /* κάθε σειρά είναι ένας ουρανός, από την κορυφή (0) ως κάτω από το πάτωμα (100). Για να αλλάξει ένα χρώμα, αλλάζει μόνο εδώ */
  var AT = [0, 14, 27, 37, 48, 57, 65, 76, 89, 100], SKIES = [
    ['#070d1c', '#0d1730', '#1f3157', '#3e5680', '#8798b4', '#e3cdb4', '#f2b273', '#d0763c', '#7a3a2c', '#33192a'],      /* μπλε ώρα */
    ['#0d0a20', '#1a1240', '#3a2470', '#64429c', '#a78bd0', '#f0c8dc', '#f8a3ae', '#dd5f7c', '#85305f', '#381640'],      /* βιολετί */
    ['#140a1c', '#2c1238', '#5c2458', '#93406f', '#cf86a4', '#fbd0c4', '#ffb190', '#ec6f5c', '#983a48', '#40182e'],      /* ροζ */
    ['#170808', '#320c0c', '#651712', '#a0301a', '#da7a4c', '#ffd49a', '#ffb347', '#f0731f', '#9e3412', '#40140f'],      /* φωτιά */
    ['#0a0f1c', '#1c1c30', '#4a3448', '#86584a', '#cf9f66', '#ffe7ac', '#ffcd52', '#f09a26', '#a5561b', '#472313'],      /* χρυσό */
    ['#04131c', '#062733', '#0a4c5a', '#1c7880', '#76b8b8', '#dfeacb', '#f8d48c', '#e9964f', '#94503a', '#352631']       /* πετρόλ */
  ];
  var ROUND = 66, SPREAD = 7;      /* ROUND: πόσα δευτερόλεπτα θέλει για να περάσει από όλους · SPREAD: πόσο πιο μπροστά είναι η δεξιά άκρη από την αριστερή */
  var N = 64, ROWS = 3, TAU = Math.PI * 2;

  /* ---- χρώμα (OKLab: ίση απόσταση φαίνεται ίση στο μάτι) ---- */
  function lin(c) { c /= 255; return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }
  function lab(h) {
    var n = parseInt(h.slice(1), 16), r = lin(n >> 16), g = lin(n >> 8 & 255), b = lin(n & 255), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
    return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
  }
  function rgb(L, a, b) {
    var l = Math.pow(L + .3963377774 * a + .2158037573 * b, 3), m = Math.pow(L - .1055613458 * a - .0638541728 * b, 3), s = Math.pow(L - .0894841775 * a - 1.291485548 * b, 3);
    return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
  }
  /* ομαλή καμπύλη από όλα τα χρώματα της σειράς, χωρίς να φαίνεται πού αρχίζει το επόμενο */
  function curve(v) {
    var n = AT.length, d = [], m = [], i, out = [];
    for (i = 0; i < n - 1; i++) d.push((v[i + 1] - v[i]) / (AT[i + 1] - AT[i])); m[0] = d[0]; m[n - 1] = d[n - 2];
    for (i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
    for (var k = 0; k < N; k++) { var p = 100 * k / (N - 1), h, t; i = 0; while (i < n - 2 && p > AT[i + 1]) i++; h = AT[i + 1] - AT[i]; t = (p - AT[i]) / h; out.push((2 * t * t * t - 3 * t * t + 1) * v[i] + (t * t * t - 2 * t * t + t) * h * m[i] + (3 * t * t - 2 * t * t * t) * v[i + 1] + (t * t * t - t * t) * h * m[i + 1]); }
    return out;
  }
  var LIGHT = curve(SKIES[0].map(function (h) { return lab(h)[0]; })), TINT = SKIES.map(function (s) { var q = s.map(lab); return { a: curve(q.map(function (c) { return c[1]; })), b: curve(q.map(function (c) { return c[2]; })) }; }), FULL = TINT.map(function (q) { return q.a.map(function (a, k) { return Math.hypot(a, q.b[k]); }); });

  /* ---- ζωγραφική ---- */
  var gl = null, u = {}, tex = null, buf = new Uint8Array(N * ROWS * 4), slow = false;      /* slow: υπολογιστής χωρίς κάρτα γραφικών, ζωγραφίζει με λιγότερα pixel και λιγότερα καρέ */
  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FS = 'precision highp float;uniform sampler2D pal;uniform vec2 size;uniform vec3 sk;uniform vec4 glow;uniform vec4 text;uniform float t;uniform float lit;' +
    'float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}' +
    'float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y)*2.-1.;}' +
    'float flow(vec2 p){return noise(p)*.66+noise(p*2.03+7.1)*.34;}' +
    'vec3 at(float p,float r){return texture2D(pal,vec2((clamp(p,0.,100.)/100.*63.+.5)/64.,(r*2.+.5)/3.)).xyz;}' +
    'void main(){vec2 q=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y);float y=q.y,p;' +
    'if(y<sk.x)p=41.*y/sk.x;else if(y<sk.y)p=41.+5.5*(y-sk.x)/(sk.y-sk.x);else p=46.5+53.5*(y-sk.y)/(sk.z-sk.y);' +
    'float m=max(size.x,size.y);vec2 v=q/m;' +
    /* μακριά από τα κείμενα κινείται πολύ, δίπλα τους λίγο */
    'float free=max(smoothstep(text.x,text.x+text.z,q.x),smoothstep(text.y,text.y+text.w,y));' +
    'vec2 w=vec2(flow(v*vec2(1.9,2.7)+vec2(t*.105,-t*.070)),flow(v*vec2(1.6,1.9)+vec2(-t*.082,t*.060)+31.));' +
    'float d=flow(v*vec2(1.5,2.9)+w*.6+vec2(t*.120,t*.045)+11.);' +
    /* λάμψη πίσω από τη φράση, για να ξεχωρίζουν τα σκούρα γράμματα εκεί που ο ουρανός είναι ακόμα σκοτεινός. Στον υπολογιστή ανεβαίνει ψηλότερα και σβήνει πριν από τα άσπρα κείμενα. lit: ανάβει όταν βγαίνει η φράση, χαμηλώνει όταν τα γράμματα είναι κάτω */
    'float pc=step(text.x,size.x);vec2 o1=(q-glow.xy)/max(glow.zw,vec2(1.));o1.y+=.26*pc;o1.y*=mix(1.,.80,pc);o1.x=mix(abs(o1.x),pow(abs(o1.x),2.1),pc);' +
    'float e=glow.w>1.?smoothstep(1.,0.,length(o1))*(1.-.45*smoothstep(-.1,.8,(y-glow.y)/glow.w))*mix(1.,smoothstep(text.x-text.z*.08,text.x+text.z*mix(1.,.33+.22*w.y,smoothstep(glow.y-glow.w*1.02,glow.y-glow.w*.56,y)),q.x),pc)*lit:0.;' +
    'float row=clamp(.5+.34*(q.x/size.x*2.-1.)+.62*w.y-.12*(y/size.y-.5),0.,1.);' +
    'float L=at(p+d*mix(1.5,9.,free)*(1.-.6*e)*smoothstep(0.,14.,p),row).x;vec3 c=at(p+w.x*mix(9.,24.,free)*smoothstep(0.,22.,p)*(1.-.7*smoothstep(56.,84.,p)),row);' +
    'float up=max(0.,.86-L)*mix(.64,min(1.,1.25*e+.1),pc)*e;L+=up;vec2 h=(c.yz-.5)/1.4*(1.-.25*up);' +
    'float a=L+.3963377774*h.x+.2158037573*h.y,b=L-.1055613458*h.x-.0638541728*h.y,g=L-.0894841775*h.x-1.291485548*h.y;a=a*a*a;b=b*b*b;g=g*g*g;' +
    'vec3 o=clamp(vec3(4.0767416621*a-3.3077115913*b+.2309699292*g,-1.2684380046*a+2.6097574011*b-.3413193965*g,-.0041960863*a-.7034186147*b+1.707614701*g),0.,1.);' +
    'o=mix(12.92*o,1.055*pow(max(o,vec3(.0031308)),vec3(1./2.4))-.055,step(vec3(.0031308),o));' +
    'gl_FragColor=vec4(o+(hash(gl_FragCoord.xy+fract(t)*61.)-.5)/200.,1.);}';
  function make() {
    var o = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true }, pr, s; gl = cv.getContext('webgl', o); if (!gl) { slow = true; o.failIfMajorPerformanceCaveat = false; gl = cv.getContext('webgl', o); } if (!gl) return false;
    function sh(k, src) { s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false; gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var a = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); }); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    ['size', 'sk', 'glow', 'text', 't', 'lit'].forEach(function (n) { u[n] = gl.getUniformLocation(pr, n); }); return true;
  }

  /* ---- ποιος ουρανός περνά τώρα ---- */
  var T = 0, seed = Math.random() * 1000, top = [0, 0, 0];
  function wave(t, p, k) { return Math.sin(TAU * t / p + seed * k); }
  function mix(t) {      /* πόσο μετράει ο καθένας τη στιγμή t. Ο ρυθμός ανεβοκατεβαίνει λίγο, για να μην είναι ποτέ ίδια η διαδρομή */
    var n = SKIES.length, x = t / ROUND * n + (wave(t, 41, 1) - wave(0, 41, 1)) * .32 + (wave(t, 67, 2) - wave(0, 67, 2)) * .24, w = [], sum = 0, i, d;
    for (i = 0; i < n; i++) { d = ((x - i) % n + n) % n; d = Math.min(d, n - d); w.push(d < 1.25 ? Math.pow(Math.cos(d / 1.25 * Math.PI / 2), 2) : 0); sum += w[i]; } for (i = 0; i < n; i++) w[i] /= sum; return w;
  }
  function dye() {
    var j, k, i, w, a, b, x, r, c, s, z, f, on = Math.min(1, T / 14);
    for (j = 0; j < ROWS; j++) {
      z = T + (j - 1) * SPREAD * on; w = mix(z); r = on * .20 * wave(z, 29, 3); c = Math.cos(r); s = Math.sin(r); z = 1 + on * .10 * wave(z, 23, 4);      /* r: μικρή στροφή της απόχρωσης · z: λίγο πιο έντονα, λίγο πιο απαλά */
      for (k = 0; k < N; k++) {
        a = b = f = 0; for (i = 0; i < w.length; i++) if (w[i]) { a += w[i] * TINT[i].a[k]; b += w[i] * TINT[i].b[k]; f += w[i] * FULL[i][k]; }
        f = z * clamp(.82 * f / Math.max(.004, Math.hypot(a, b)), 1, 1.7); x = (a * c - b * s) * f; b = (a * s + b * c) * f; a = x;      /* δύο αντίθετα χρώματα μαζί δεν γίνονται γκρι: κρατούν την έντασή τους */
        i = (j * N + k) * 4; buf[i] = Math.round(LIGHT[k] * 255); buf[i + 1] = Math.round(clamp(.5 + a * 1.4) * 255); buf[i + 2] = Math.round(clamp(.5 + b * 1.4) * 255); buf[i + 3] = 255; if (j === 1 && k === 3) top = [a, b];
      }
    }
  }
  function clamp(v, a, b) { return Math.max(a || 0, Math.min(b || 1, v)); }

  /* ---- μέτρα και καρέ ---- */
  var K = .5, w = 0, h = 0, M = null, raf = 0, last = 0, lastBar = 0, seen = true, live = false, rush = 0, lit = 1;
  function fit(q) {
    var same = w === q.w && h === q.h; M = q; w = q.w; h = q.h; if (!same) { K = Math.min(.5, (slow ? 400 : 820) / Math.max(w, h)); cv.width = Math.max(2, Math.round(w * K)); cv.height = Math.max(2, Math.round(h * K)); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(u.size, cv.width, cv.height); }
    gl.uniform3f(u.sk, q.a * K, q.b * K, q.c * K); gl.uniform4f(u.glow, q.sx * K, q.sy * K, q.sw * K, q.sh * K); gl.uniform4f(u.text, q.tx * K, q.ty * K, q.tw * K, q.th * K); if (!same || !live) draw();      /* ίδιο μέγεθος: άνοιξε ή έκλεισε η λίστα, φτάνει το επόμενο καρέ */
  }
  function draw() {
    dye(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, ROWS, 0, gl.RGBA, gl.UNSIGNED_BYTE, buf); gl.uniform1f(u.t, (T + seed) % 4000); gl.uniform1f(u.lit, lit); gl.drawArrays(gl.TRIANGLES, 0, 3); if (!live) { live = true; cv.classList.add('on'); }
    if (T - lastBar > .3 || T < lastBar) { lastBar = T; var c = M.phone ? rgb(.17, top[0] * .9, top[1] * .9).map(function (v) { v = clamp(v); return Math.round(255 * (v <= .0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - .055)); }) : null; bar.style.backgroundColor = c ? 'rgba(' + c + ',.996)' : ''; }      /* κινητό: η μπάρα με το κουμπί παίρνει το σκούρο χρώμα της στιγμής. Το .996: με τελείως αδιαφανή μπάρα από πάνω, ο Chrome χωρίς κάρτα γραφικών έκοβε μια λωρίδα του ουρανού */
  }
  function frame(now) {
    raf = 0; if (!seen || D.hidden || !M || gl.isContextLost()) { last = 0; return; } raf = requestAnimationFrame(frame); if (film && film.getAttribute('aria-hidden') === 'false') { last = 0; return; } if (last && now - last < (slow ? 48 : 31)) return;      /* όσο παίζει το βίντεο από πάνω, περιμένει */
    var dt = last ? Math.min(.1, (now - last) / 1000) : .033; last = now; T += dt * (1 + rush); rush *= Math.exp(-dt / .55); lit += ((W.BQFall && !W.BQFall.high() ? .12 : 1) - lit) * (1 - Math.exp(-dt / (W.BQFall && W.BQFall.low() ? .22 : .8))); draw();
  }
  function run() { if (!raf && live) { last = 0; raf = requestAnimationFrame(frame); } }

  /* τα γράμματα (assets/bq-fall.js) παίρνουν από εδώ την ώρα του ουρανού, ποιος ουρανός περνά, και φτιάχνουν τα δικά τους χρώματα */
  function css(L, a, b) {      /* όσο πιο έντονο γίνεται, χωρίς να βγαίνει από τα χρώματα της οθόνης */
    for (var n = 0, c; n < 14; n++) { c = rgb(L, a, b); if (Math.min(c[0], c[1], c[2]) > -.002 && Math.max(c[0], c[1], c[2]) < 1.002) break; a *= .92; b *= .92; }
    return 'rgb(' + c.map(function (v) { v = clamp(v); return Math.round(255 * (v <= .0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - .055)); }) + ')';
  }
  W.BQSky = { t: function () { return T; }, mix: mix, lab: lab, css: css };
  if (!make()) { cv.remove(); var t0 = performance.now(); W.BQSky.t = function () { return (performance.now() - t0) / 1000; }; return; }
  function set(q) { if (q && q.w) { fit(q); run(); } }
  W.addEventListener('bq:sky', function (e) { set(e.detail); }); set(W.BQSkyAt);
  W.addEventListener('bq:gust', function (e) { rush = Math.min(3, Math.max(rush, e.detail / 7)); });
  /* αν το κινητό πάρει πίσω τη μνήμη των γραφικών, μένει ο ακίνητος ουρανός από κάτω, ώσπου να την ξαναδώσει */
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); live = false; cv.classList.remove('on'); bar.style.backgroundColor = ''; }); cv.addEventListener('webglcontextrestored', function () { w = 0; if (make()) set(M); });
  new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen) run(); }).observe(hero); D.addEventListener('visibilitychange', function () { if (!D.hidden) run(); }); W.addEventListener('pageshow', run);
  Object.assign(W.BQSky, { _lit: function (v) { if (v !== undefined) lit = v; return lit; }, _seed: function (s) { seed = s; }, _at: function (s) { T = s; if (raf) cancelAnimationFrame(raf); raf = 1; lastBar = -9; draw(); }, _t: function () { return T; }, _mix: function () { return mix(T).map(function (v) { return +v.toFixed(2); }); }, _slow: function () { return slow; } });
})();
