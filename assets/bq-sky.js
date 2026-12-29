/* Bardeque · bq-sky.js: ο ουρανός της αρχικής. Κινείται και αλλάζει συνέχεια αποχρώσεις, ήρεμα και ομαλά. Μόνο στην αρχική, οι άλλες σελίδες μένουν όπως είναι.
   Ήταν στην αρχική ως τις 30/12/2026, πριν από την «Έκλειψη» (assets/bq-light.js). Φορτώνει μόνο με bardeque.gr/?color=9 και 5.
   9, από τις 28/12/2026: νύχτα πάνω, φωτιά κάτω. Τα χρώματα είναι της φωτογραφίας με τον φούρνο κάτω από την Ακρόπολη: μπλε της νύχτας, δαμασκηνί, κεραμιδί και το πορτοκαλί του φούρνου. Χαμηλά το φως ανασαίνει σαν κάρβουνο και ανεβαίνουν λίγες σπίθες.
   Ο προηγούμενος, όλος σε παστέλ (25 ως 28/12/2026), είναι ακόμα εδώ και φαίνεται με bardeque.gr/?color=5.
   Τα χρώματα αλλάζουν, η φωτεινότητα σχεδόν όχι: όπου υπάρχουν λόγια μένει σκούρος, οπότε τα ανοιχτά κείμενα διαβάζονται όποιο χρώμα κι αν περνά. Το scroll τον κάνει να τρέχει για λίγο πιο γρήγορα (event «bq:gust», από το assets/bq-fall.js).
   Ζωγραφίζεται με WebGL σε μικρή ανάλυση, 30 φορές το δευτερόλεπτο, και σταματά όταν δεν φαίνεται. Χωρίς WebGL, ή με «μείωση κίνησης», μένει ο ακίνητος ουρανός του assets/fall.css. */
(function () {
  'use strict';
  var W = window, D = document, H = D.documentElement, cv = D.getElementById('sky'), hero = cv && cv.closest('.hero'), film = D.getElementById('heroVideo'), tint = D.querySelector('meta[name=theme-color]');
  var soft = H.getAttribute('data-color') === '5';      /* ο προηγούμενος, παστέλ */
  if (!cv || H.classList.contains('pz-run') || H.hasAttribute('data-color') && !soft || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  /* κάθε σειρά είναι ένας ουρανός, από την κορυφή (0) ως κάτω (100). Για να αλλάξει ένα χρώμα, αλλάζει μόνο εδώ. Η φωτεινότητα είναι της πρώτης σειράς, από τις άλλες παίρνει μόνο την απόχρωση */
  var AT = [0, 14, 27, 37, 48, 57, 65, 76, 89, 100], SKIES = soft ? [
    ['#bdd8f7', '#c3dbfb', '#ccdeff', '#d7e0ff', '#e4e2fc', '#f6e5f0', '#ffe6dc', '#ffe2d1', '#ffdac4', '#fed3bf'],      /* γαλάζιο */
    ['#d5cff8', '#dad2fa', '#e1d7fc', '#e8dafc', '#efddfb', '#fae1fa', '#fee3f2', '#ffdfe6', '#fed7db', '#ffd0d1'],      /* λεβάντα */
    ['#eec8e0', '#f3cce2', '#f8d1e4', '#fcd5e4', '#ffdae3', '#fee3e4', '#ffe5e0', '#ffe1d8', '#ffd9ce', '#fed1c9'],      /* ροζ */
    ['#f6c8c6', '#facdc6', '#fed2c6', '#ffd8c6', '#fedec8', '#fee6ce', '#fee8cc', '#ffe4c4', '#fedbbc', '#fed4b6'],      /* ροδακινί */
    ['#e7d2b1', '#ead6b4', '#ecdcb8', '#eee1bc', '#f0e5c0', '#f5ebc2', '#f9ecbd', '#fce7b5', '#fbdeae', '#fbd7ab'],      /* βανίλια */
    ['#b5dfda', '#bae3dc', '#c0e7dd', '#c7ebdd', '#cfeedc', '#dbf2dc', '#e6f1d3', '#ecebc5', '#ede3b9', '#eddcb1']      /* μέντα */
  ] : [
    ['#070a16', '#0a0e1f', '#101329', '#191831', '#2b1c35', '#451f2f', '#612627', '#883720', '#b4501d', '#d96f29'],      /* νύχτα στην Ακρόπολη */
    ['#090914', '#0e0d1a', '#161022', '#241226', '#391525', '#521a22', '#6e241c', '#8f381a', '#b6521c', '#dc7328'],      /* κάρβουνο */
    ['#0a0914', '#0f0c1c', '#1a1026', '#29122c', '#3f152c', '#591a2a', '#732323', '#90361d', '#b7511e', '#db7029'],      /* κρασί */
    ['#090a13', '#0e0e19', '#17121e', '#25161f', '#3a1b1e', '#521f1a', '#6e2c18', '#8e4218', '#b85d1c', '#dd7f28'],      /* χαλκός */
    ['#080a18', '#0c0f22', '#13132f', '#1f1838', '#331b39', '#4d1f33', '#692728', '#8c391f', '#b7531d', '#da7129']      /* σούρουπο */
  ];
  var ROUND = 78, SPREAD = 8;      /* ROUND: πόσα δευτερόλεπτα θέλει για να περάσει από όλους · SPREAD: πόσο πιο μπροστά είναι η δεξιά άκρη από την αριστερή */
  var TURN = soft ? .20 : .07, WARP = soft ? 26 : 14;      /* πόσο γυρίζει η απόχρωση και πόσο ανακατεύονται πάνω κάτω τα χρώματα. Στη φωτιά λιγότερο, για να μη γίνεται ροζ ή μωβ */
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
  var FS = 'precision highp float;uniform sampler2D pal;uniform vec2 size;uniform float t,heat;' +
    'float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}' +
    'float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y)*2.-1.;}' +
    'float flow(vec2 p){return noise(p)*.7+noise(p*2.03+7.1)*.3;}' +
    'vec3 at(float p,float r){return texture2D(pal,vec2((clamp(p,0.,100.)/100.*63.+.5)/64.,(r*2.+.5)/3.)).xyz;}' +
    /* σπίθες: μία το πολύ σε κάθε τετράγωνο ενός πλέγματος που ανεβαίνει αργά. k: πόσο πυκνό είναι, u: πόσο γρήγορα ανεβαίνει */
    'float spark(vec2 q,vec2 k,float u){vec2 g=q/size.y*k+vec2(0.,t*u),i=floor(g),f=fract(g);float h=hash(i+.37),e=hash(i+7.71);vec2 o=vec2(.5+.3*sin(t*(.35+.5*e)+h*40.),.3+.4*e);return step(.5,h)*smoothstep(2.3,.2,length((f-o)/k*size.y)/(.8+.5*e))*(.55+.45*sin(t*(1.6+e)+h*90.));}' +
    'void main(){vec2 q=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y),v=q/max(size.x,size.y);float p=100.*q.y/size.y;' +
    /* w: μεγάλα, μαλακά κύματα που μετακινούν τις αποχρώσεις πάνω κάτω και δεξιά αριστερά */
    'vec2 w=vec2(flow(v*vec2(1.7,2.3)+vec2(t*.064,-t*.044)),flow(v*vec2(1.5,1.7)+vec2(-t*.052,t*.038)+31.));' +
    'float row=clamp(.5+.34*(q.x/size.x*2.-1.)+.62*w.y-.12*(q.y/size.y-.5),0.,1.);' +
    /* heat: 1 στη φωτιά, 0 στα παστέλ. Χαμηλά η φωτεινότητα ανεβοκατεβαίνει αργά, σαν κάρβουνο που το φυσάς */
    'float low=heat*smoothstep(46.,100.,p),L=at(p,row).x;if(low>0.)L+=low*.066*noise(v*vec2(3.4,2.2)+vec2(w.x*.6,t*.13));vec2 h=(at(p+w.x*' + WARP + '.,row).yz-.5)/3.4;' +
    'float a=L+.3963377774*h.x+.2158037573*h.y,b=L-.1055613458*h.x-.0638541728*h.y,g=L-.0894841775*h.x-1.291485548*h.y;a=a*a*a;b=b*b*b;g=g*g*g;' +
    'vec3 o=clamp(vec3(4.0767416621*a-3.3077115913*b+.2309699292*g,-1.2684380046*a+2.6097574011*b-.3413193965*g,-.0041960863*a-.7034186147*b+1.707614701*g),0.,1.);' +
    'o=mix(12.92*o,1.055*pow(max(o,vec3(.0031308)),vec3(1./2.4))-.055,step(vec3(.0031308),o));' +
    /* οι σπίθες: μόνο χαμηλά. Στον υπολογιστή μακριά από τα λόγια στα αριστερά, στο κινητό πάνω από τη μπάρα με το κουμπί */
    'if(heat>.5){float z=smoothstep(52.,80.,p)*(size.x>size.y?smoothstep(.24,.42,q.x/size.x):1.-smoothstep(80.,86.,p));if(z>0.)o+=vec3(1.,.64,.28)*z*.85*(spark(q,vec2(4.6,3.),.075)+.7*spark(q+91.,vec2(6.4,4.2),.12));}' +
    'gl_FragColor=vec4(o+(hash(gl_FragCoord.xy+fract(t)*61.)-.5)/160.,1.);}';      /* λίγος κόκκος, για να μη φαίνονται σκαλοπάτια ανάμεσα στις αποχρώσεις */
  function make() {
    var o = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true }, pr, s; gl = cv.getContext('webgl', o); if (!gl) { slow = true; o.failIfMajorPerformanceCaveat = false; gl = cv.getContext('webgl', o); } if (!gl) return false;
    function sh(k, src) { s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false; gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var a = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); }); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    ['size', 't', 'heat'].forEach(function (n) { u[n] = gl.getUniformLocation(pr, n); }); gl.uniform1f(u.heat, soft ? 0 : 1); return true;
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
      z = T + (j - 1) * SPREAD * on; w = mix(z); r = on * TURN * wave(z, 29, 3); c = Math.cos(r); s = Math.sin(r); z = 1 + on * .10 * wave(z, 23, 4);      /* r: μικρή στροφή της απόχρωσης · z: λίγο πιο έντονα, λίγο πιο απαλά */
      for (k = 0; k < N; k++) {
        a = b = f = 0; for (i = 0; i < w.length; i++) if (w[i]) { a += w[i] * TINT[i].a[k]; b += w[i] * TINT[i].b[k]; f += w[i] * FULL[i][k]; }
        f = z * clamp(.82 * f / Math.max(.004, Math.hypot(a, b)), 1, 1.5); x = (a * c - b * s) * f; b = (a * s + b * c) * f; a = x;      /* δύο αντίθετα χρώματα μαζί δεν γίνονται γκρι: κρατούν την έντασή τους */
        i = (j * N + k) * 4; buf[i] = Math.round(LIGHT[k] * 255); buf[i + 1] = Math.round(clamp(.5 + a * 3.4) * 255); buf[i + 2] = Math.round(clamp(.5 + b * 3.4) * 255); buf[i + 3] = 255; if (j === 1 && k === 3) top = [a, b];
      }
    }
  }
  function clamp(v, a, b) { return Math.max(a || 0, Math.min(b || 1, v)); }

  /* ---- μέτρα και καρέ ---- */
  var w = 0, h = 0, raf = 0, last = 0, lastBar = 0, seen = true, live = false, rush = 0;
  function fit() {
    var x = hero.offsetWidth, y = hero.offsetHeight, k; if (!x || !y || x === w && y === h && live) return; w = x; h = y; k = Math.min(.5, (slow ? 400 : 720) / Math.max(w, h));
    cv.width = Math.max(2, Math.round(w * k)); cv.height = Math.max(2, Math.round(h * k)); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(u.size, cv.width, cv.height); draw(); run();
  }
  function draw() {
    dye(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, ROWS, 0, gl.RGBA, gl.UNSIGNED_BYTE, buf); gl.uniform1f(u.t, (T + seed) % 4000); gl.drawArrays(gl.TRIANGLES, 0, 3); if (!live) { live = true; cv.classList.add('on'); }
    if (tint && (T - lastBar > 1.2 || T < lastBar)) { lastBar = T; tint.content = css(LIGHT[1], top[0], top[1]); }      /* η μπάρα του κινητού πάνω από τη σελίδα παίρνει το χρώμα της στιγμής */
  }
  function frame(now) {
    raf = 0; if (!seen || D.hidden || gl.isContextLost()) { last = 0; return; } raf = requestAnimationFrame(frame); if (film && film.getAttribute('aria-hidden') === 'false') { last = 0; return; } if (last && now - last < (slow ? 48 : 31)) return;      /* όσο παίζει το βίντεο από πάνω, περιμένει */
    var dt = last ? Math.min(.1, (now - last) / 1000) : .033; last = now; T += dt * (1 + rush); rush *= Math.exp(-dt / .7); draw();
  }
  function run() { if (!raf && live) { last = 0; raf = requestAnimationFrame(frame); } }

  /* τα γράμματα (assets/bq-fall.js) παίρνουν από εδώ την ώρα του ουρανού, ποιος ουρανός περνά, και φτιάχνουν τα δικά τους χρώματα */
  function css(L, a, b) {      /* όσο πιο έντονο γίνεται, χωρίς να βγαίνει από τα χρώματα της οθόνης */
    for (var n = 0, c; n < 14; n++) { c = rgb(L, a, b); if (Math.min(c[0], c[1], c[2]) > -.002 && Math.max(c[0], c[1], c[2]) < 1.002) break; a *= .92; b *= .92; }
    return 'rgb(' + c.map(function (v) { v = clamp(v); return Math.round(255 * (v <= .0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - .055)); }) + ')';
  }
  W.BQSky = { t: function () { return T; }, mix: mix, lab: lab, css: css };
  if (!make()) { cv.remove(); var t0 = performance.now(); W.BQSky.t = function () { return (performance.now() - t0) / 1000; }; return; }
  new ResizeObserver(fit).observe(hero); fit();
  W.addEventListener('bq:gust', function (e) { rush = Math.min(2, Math.max(rush, e.detail / 9)); });
  /* αν το κινητό πάρει πίσω τη μνήμη των γραφικών, μένει ο ακίνητος ουρανός από κάτω, ώσπου να την ξαναδώσει */
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); live = false; cv.classList.remove('on'); }); cv.addEventListener('webglcontextrestored', function () { if (make()) fit(); });
  new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen) run(); }).observe(hero); D.addEventListener('visibilitychange', function () { if (!D.hidden) run(); }); W.addEventListener('pageshow', run);
  Object.assign(W.BQSky, { _seed: function (s) { seed = s; }, _at: function (s) { T = s; if (raf) cancelAnimationFrame(raf); raf = 1; lastBar = -9; draw(); }, _t: function () { return T; }, _mix: function () { return mix(T).map(function (v) { return +v.toFixed(2); }); }, _slow: function () { return slow; } });
})();
