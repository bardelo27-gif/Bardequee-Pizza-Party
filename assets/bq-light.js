/* Bardeque · bq-light.js: το φως της αρχικής στις τρεις προτάσεις του Δεκεμβρίου 2026. Φορτώνει μόνο με bardeque.gr/?color=6, 7 ή 8, η κανονική αρχική δεν το κατεβάζει.
   6 Έκλειψη: ο φούρνος σαν λεπτός κύκλος φωτιάς στο σκοτάδι, εκεί που είναι ο κύκλος του λογότυπου. Το πιο φωτεινό σημείο γυρίζει αργά και πλησιάζει το ποντίκι.
   7 Αυλή: ασβεστωμένος τοίχος στον ήλιο. Οι σκιές είναι κλαδιά ελιάς που τα κουνά ο αέρας. Τα γράμματα είναι σαν βαμμένα πάνω στον τοίχο (fall.css: multiply).
   8 Μετάξι: βαθύ μπορντό ύφασμα, οι πτυχές του περνούν αργά.
   Χρώματα κειμένων, κουμπιών και γραμμάτων: assets/fall.css. Ζωγραφίζει στον ίδιο καμβά με τον ουρανό (#sky), 30 φορές το δευτερόλεπτο, και σταματά όταν δεν φαίνεται. Με «μείωση κίνησης» ζωγραφίζει μία ακίνητη εικόνα. Χωρίς WebGL μένει το ακίνητο φόντο του fall.css. */
(function () {
  'use strict';
  var W = window, D = document, H = D.documentElement, cv = D.getElementById('sky'), hero = cv && cv.closest('.hero'), ring = hero && hero.querySelector('.hf-wm'), film = D.getElementById('heroVideo'), tint = D.querySelector('meta[name=theme-color]');
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var HEAD = 'precision highp float;uniform vec2 size,mouse;uniform vec3 disc;uniform float t,px;uniform sampler2D near,far;' +
    'float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}' +
    'float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y)*2.-1.;}' +
    'vec3 srgb(vec3 c){c=clamp(c,0.,1.);return mix(12.92*c,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(vec3(.0031308),c));}' +
    'float grain(){return hash(gl_FragCoord.xy+fract(t)*61.)+hash(gl_FragCoord.yx+fract(t)*37.)-1.;}';      /* κόκκος: για να μη φαίνονται σκαλοπάτια στις απαλές αποχρώσεις */

  var LOOKS = {
    /* ---------------- 6 · ΕΚΛΕΙΨΗ ---------------- disc: κέντρο και ακτίνα του κύκλου, σε pixel της οθόνης */
    '6': { bar: '#0a0908', sharp: 1.5, most: 1900, code:
      'void main(){vec2 q=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y)/px,v=size/px,d=q-disc.xy;float R=disc.z,l=length(d),e=(l-R)/R,p=abs(l-R);vec2 u=d/max(l,.001);' +
      'float th=mix(-.86,.62,step(v.x,760.))+.30*sin(t*.061)+.16*sin(t*.023+2.),kk;vec2 h=normalize(vec2(cos(th),sin(th))+mouse*.85);kk=.5+.5*dot(u,h);' +
      'float n=noise(u*2.6+vec2(t*.05,-t*.037)),f=noise(u*7.+vec2(-t*.11,t*.09)),hot=pow(kk,34.),warm=pow(kk,3.4);' +
      'float I=.050+.34*warm*(.80+.34*n+.16*f)+2.1*hot*(.94+.06*sin(t*.9));' +
      /* η γραμμή, το φως γύρω της, και η άλως προς τα έξω. Μέσα ο δίσκος κόβει το φως */
      'float s=mix(.62,2.1,hot)+.25*warm,core=exp(-p*p/(2.*s*s)),near_=exp(-p/(R*.013+3.*hot)),out_=step(0.,e),halo=out_*exp(-e*9.)+(1.-out_)*exp(e*46.)*.7,air=out_*exp(-e*3.1)+(1.-out_)*exp(e*38.)*.22,bead=length(q-disc.xy-h*R)/R;' +
      'float ray=.82+.30*noise(u*11.+vec2(e*2.2-t*.05,t*.03));' +
      'vec3 ember=vec3(1.,.215,.036),gold=vec3(1.,.50,.165),white=vec3(1.,.86,.66),c=vec3(.0019,.0017,.0017);' +
      'c+=vec3(.0030,.0014,.0007)*(1.+noise(q/v.y*1.7+vec2(t*.013,-t*.02)))*step(0.,e)*exp(-e*1.9)*(.25+warm);' +
      'c+=core*I*mix(gold,white,clamp(hot*1.5+warm*.35,0.,1.))*2.1;c+=near_*I*mix(ember,gold,hot+.25)*.34;c+=halo*I*mix(ember,gold,hot*.6)*.115*ray;c+=air*I*ember*.026*ray;c+=(exp(-bead*30.)*.55+exp(-bead*9.)*.045)*mix(gold,white,.55);' +
      /* λίγο φως στο πάτωμα, εκεί που ξαπλώνουν τα γράμματα */
      'float g=(v.y-q.y)/v.y;c+=ember*.0075*exp(-g*g*90.)*exp(-pow((q.x-disc.x)/(R*1.05),2.))*(.8+.2*n);' +
      'c=1.-exp(-c*1.5);gl_FragColor=vec4(srgb(c)+grain()/210.,1.);}' },

    /* ---------------- 7 · ΑΥΛΗ ---------------- near, far: οι σκιές, κοντινό και μακρινό κλαδί */
    '7': { bar: '#efe7da', sharp: .8, most: 1300, leaves: true, code:
      'float sh(sampler2D s,vec2 p){return texture2D(s,p).a*smoothstep(0.,.07,p.x)*smoothstep(1.,.93,p.y);}' +
      'void main(){vec2 q=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y)/px,v=size/px;float S=max(v.y*1.22,v.x*.80);' +
      /* τα κλαδιά κρέμονται από πάνω δεξιά: όσο πιο μακριά από εκεί που πιάνονται, τόσο πιο πολύ κουνιούνται */
      'vec2 a=vec2(v.x,0.),r=(q-a)/S;float w=length(r),b=.6*sin(t*.42)+.4*sin(t*.27+1.7)+.35*noise(vec2(t*.16,3.));' +
      'vec2 fl=vec2(noise(q/S*5.+vec2(t*.34,0.)),noise(q/S*5.+vec2(9.,t*.31)))*.0042*(.4+w);' +
      'float c1=.030*b*w,c2=.021*(b*.7+.5*sin(t*.31+4.))*w;vec2 r1=vec2(r.x-r.y*c1,r.y+r.x*c1)+fl,r2=vec2(r.x-r.y*c2,r.y+r.x*c2)+fl*.6;' +
      'float sun=.90+.10*noise(vec2(t*.045,8.)),A=sh(near,r1+vec2(.955,.045)),B=sh(far,r2+vec2(.955,.045));float shade=1.-(1.-A*.86)*(1.-B*.60);shade*=sun;' +
      /* ο τοίχος: ασβέστης, λίγο ανώμαλος, ζεστός στο φως και πιο δροσερός στη σκιά */
      'float m=noise(q*.0052+3.)*.55+noise(q*.021)*.28+noise(q*.085)*.17,k=noise(q*vec2(.012,.05)+20.)*.5+noise(q*vec2(.05,.16)+7.)*.5;' +
      'vec3 lit=vec3(.945,.872,.758),dim=vec3(.468,.418,.385);float fall=dot(q/v-vec2(.72,.18),vec2(-.10,.16));lit*=1.-.10*smoothstep(-.1,1.,length((q/v-vec2(.74,.22))*vec2(.8,1.)));' +
      'vec3 c=mix(lit,dim,shade*.92);c*=1.+m*.022+k*.012-fall*.12;c+=vec3(.030,.017,.004)*smoothstep(.5,.0,abs(shade-.28))*sun*.55;' +
      'gl_FragColor=vec4(srgb(c)+grain()/170.,1.);}' },

    /* ---------------- 8 · ΜΕΤΑΞΙ ---------------- */
    '8': { bar: '#1d050c', sharp: .75, most: 1100, code:
      'float cloth(vec2 p){float z=0.;vec2 o=vec2(t*.020,-t*.014);p+=vec2(noise(p*.62+o),noise(p*.55+o.yx+5.))*.95;p+=vec2(noise(p*1.10-o*1.3+9.),noise(p*.95+o*1.1+13.))*.42;' +
      'z=sin(p.x*2.15+p.y*1.05+1.3*noise(p*.42+o))*.62+sin(p.x*3.7-p.y*1.5+2.*noise(p*.35-o)+2.)*.26+noise(p*vec2(2.1,.9))*.16;return z;}' +
      'void main(){vec2 q=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y)/px,v=size/px,p=(q-v*.5)/max(v.y,v.x*.62)*2.35;p=mat2(.80,.60,-.60,.80)*p*vec2(1.28,.74);' +
      'float e=.012,z=cloth(p),zx=(cloth(p+vec2(e,0.))-z)/e,zy=(cloth(p+vec2(0.,e))-z)/e;vec3 N=normalize(vec3(-zx*.34,-zy*.34,1.)),L=normalize(vec3(-.55+mouse.x*.5,-.62+mouse.y*.4,.62)),V=vec3(0.,0.,1.),Hh=normalize(L+V);' +
      'float df=max(dot(N,L),0.),sp=pow(max(dot(N,Hh),0.),26.),wide=pow(max(dot(N,Hh),0.),5.),rim=pow(1.-N.z,1.6);' +
      'vec3 deep=vec3(.0105,.0012,.0030),wine=vec3(.112,.0046,.0128),glow=vec3(.300,.0105,.0190),shine=vec3(.92,.235,.135);' +
      'vec3 c=deep+wine*df*1.15+glow*wide*.52+shine*sp*.125+wine*rim*.26;c*=.80+.34*z;' +
      /* πιο σκούρο πίσω από τα λόγια, αριστερά στον υπολογιστή και ψηλά στο κινητό */
      'float x=q.x/v.x,y=q.y/v.y;c*=v.x>v.y?mix(.30,1.,smoothstep(.10,.62,x)):mix(.42,1.,smoothstep(.10,.52,y));c*=1.-.35*pow(length(q/v-.5)*1.25,3.);' +
      'c=1.-exp(-max(c,0.)*1.55);gl_FragColor=vec4(srgb(c)+grain()/190.,1.);}' }
  };
  var look = LOOKS[H.getAttribute('data-color')]; if (!cv || !look) return;

  /* ---- κλαδιά ελιάς για την Αυλή: ζωγραφίζονται μία φορά, σαν σκιές, και μετά τα κουνά το φως ---- */
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; } function some(a, b) { return a + rnd() * (b - a); }
  function leaf(g, x, y, a, L, wd) { var o = some(-.16, .16) * L; g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * .22, -wd + o * .5, L * .66, -wd + o, L, o); g.bezierCurveTo(L * .66, wd * .86 + o, L * .22, wd + o * .5, 0, 0); g.fill(); g.restore(); }      /* o: λίγο λυγισμένο */
  function branch(g, x, y, a, len, s, deep) {
    var n = Math.max(3, Math.round(len / (s * .60))), st = len / n, bend = some(.006, .040) * (rnd() < .5 ? -1 : 1), i, m, u;
    for (i = 0; i < n; i++) {
      u = i / n; a += bend + some(-.07, .07); var nx = x + Math.cos(a) * st, ny = y + Math.sin(a) * st;
      g.lineWidth = Math.max(1.2, s * .055 * (1.2 - u) * (deep ? 1.35 : 1)); g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke(); x = nx; y = ny;
      if (!deep || u > .16) for (m = -1; m < 2; m += 2) if (rnd() < .86) leaf(g, x, y, a + m * some(.40, 1.08), s * some(.62, 1.22) * (1 - u * .22), s * some(.060, .150));      /* μερικά φύλλα τα βλέπεις στο πλάι, γι’ αυτό πιο στενά */
      if (rnd() < .13) { g.beginPath(); g.ellipse(x + some(-.25, .25) * s, y + s * .26, s * .10, s * .135, a, 0, 7); g.fill(); }      /* ελιά */
      if (deep && u > .10 && u < .80 && rnd() < .24) branch(g, x, y, a + (rnd() < .5 ? -1 : 1) * some(.45, .85), len * some(.24, .40), s * some(.80, .96), deep - 1);
    }
    leaf(g, x, y, a, s * 1.05, s * .11);
  }
  function shadow(px, blur, paint) {      /* μαλακή σκιά με το shadowBlur, που το ξέρουν όλοι οι browser (το filter του canvas όχι) */
    var a = D.createElement('canvas'), b = D.createElement('canvas'), g; a.width = a.height = b.width = b.height = px; g = a.getContext('2d'); g.lineCap = 'round'; paint(g, px); g = b.getContext('2d'); g.shadowColor = '#000'; g.shadowBlur = blur; g.shadowOffsetX = px * 2; g.drawImage(a, -px * 2, 0); g.drawImage(a, -px * 2, 0); return b;
  }

  /* ---- ζωγραφική ---- */
  var gl, u = {}, live = false, w = 0, h = 0, k = 1, raf = 0, last = 0, T = 40 + Math.random() * 200, seen = true, rush = 0, mx = 0, my = 0, tx = 0, ty = 0, slow = false;
  function tex(unit, canvas) { var x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, x); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); }); gl.texImage2D(gl.TEXTURE_2D, 0, gl.ALPHA, gl.ALPHA, gl.UNSIGNED_BYTE, canvas); }
  function make() {
    var o = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true }, pr, s; gl = cv.getContext('webgl', o); if (!gl) { slow = true; o.failIfMajorPerformanceCaveat = false; gl = cv.getContext('webgl', o); } if (!gl) return false;
    function sh(kind, src) { s = gl.createShader(kind); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && W.console) console.warn('bq-light', gl.getShaderInfoLog(s)); return s; }
    pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, HEAD + look.code)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false; gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var a = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    ['size', 'mouse', 'disc', 't', 'px', 'near', 'far'].forEach(function (n) { u[n] = gl.getUniformLocation(pr, n); });
    if (look.leaves) {
      seed = 11; tex(0, shadow(1024, 8, function (g, p) { branch(g, p * 1.03, p * -.03, 2.30, p * 1.02, p * .088, 1); branch(g, p * 1.04, p * .25, 2.80, p * .74, p * .084, 1); branch(g, p * .70, p * -.05, 1.98, p * .56, p * .080, 1); }));
      seed = 5; tex(1, shadow(1024, 27, function (g, p) { branch(g, p * 1.06, p * .50, 2.86, p * .84, p * .125, 1); branch(g, p * .44, p * -.07, 1.80, p * .62, p * .118, 1); branch(g, p * 1.05, p * .04, 2.55, p * .60, p * .120, 0); }));
      gl.uniform1i(u.near, 0); gl.uniform1i(u.far, 1);
    }
    return true;
  }
  function fit() {
    var x = hero.offsetWidth, y = hero.offsetHeight; if (!x || !y) return; if (x !== w || y !== h || !live) { w = x; h = y; k = Math.min(W.devicePixelRatio || 1, look.sharp, (slow ? 420 : look.most) / Math.max(w, h)); cv.width = Math.max(2, Math.round(w * k)); cv.height = Math.max(2, Math.round(h * k)); gl.viewport(0, 0, cv.width, cv.height); }
    var a = ring.getBoundingClientRect(), b = hero.getBoundingClientRect(); gl.uniform2f(u.size, cv.width, cv.height); gl.uniform1f(u.px, cv.width / w); gl.uniform3f(u.disc, a.left - b.left + a.width / 2, a.top - b.top + a.height / 2, a.width / 2 * .9915); draw(); run();
  }
  function draw() { gl.uniform1f(u.t, T); gl.uniform2f(u.mouse, mx, my); gl.drawArrays(gl.TRIANGLES, 0, 3); if (!live) { live = true; cv.classList.add('on'); hero.classList.add('lit'); } }
  function frame(now) {
    raf = 0; if (!seen || D.hidden || gl.isContextLost()) { last = 0; return; } raf = requestAnimationFrame(frame); if (film && film.getAttribute('aria-hidden') === 'false') { last = 0; return; } if (last && now - last < (slow ? 48 : 31)) return;
    var dt = last ? Math.min(.1, (now - last) / 1000) : .033, e = 1 - Math.exp(-dt * 1.7); last = now; T += dt * (1 + rush); rush *= Math.exp(-dt / .7); mx += (tx - mx) * e; my += (ty - my) * e; draw();
  }
  function run() { if (!raf && live && !calm) { last = 0; raf = requestAnimationFrame(frame); } }
  if (!make()) return;
  if (tint) tint.content = look.bar;
  new ResizeObserver(fit).observe(hero); fit();
  W.addEventListener('bq:gust', function (e) { rush = Math.min(2.5, Math.max(rush, e.detail / 8)); });
  if (matchMedia('(hover: hover)').matches) hero.addEventListener('pointermove', function (e) { var r = hero.getBoundingClientRect(); tx = Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1)); ty = Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height * 2 - 1)); }, { passive: true });
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); live = false; cv.classList.remove('on'); hero.classList.remove('lit'); }); cv.addEventListener('webglcontextrestored', function () { if (make()) fit(); });
  new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen) run(); }).observe(hero); D.addEventListener('visibilitychange', function () { if (!D.hidden) run(); }); W.addEventListener('pageshow', run);
  W.BQLight = { _at: function (s, x, y) { T = s; mx = tx = x || 0; my = ty = y || 0; if (raf) cancelAnimationFrame(raf); raf = 1; draw(); }, _slow: function () { return slow; } };
})();
