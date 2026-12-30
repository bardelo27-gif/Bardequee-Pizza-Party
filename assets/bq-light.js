/* Bardeque · bq-light.js: το φως της αρχικής. Από τις 30/12/2026 η αρχική είναι η «Έκλειψη» (data-color="6" στο <html> της index.html). Οι άλλες δύο προτάσεις φαίνονται μόνο με bardeque.gr/?color=7 και 8.
   6 Έκλειψη: ο φούρνος σαν λεπτός κύκλος φωτιάς στο σκοτάδι, εκεί που είναι ο κύκλος του λογότυπου. Το πιο φωτεινό σημείο γυρίζει αργά και πλησιάζει το ποντίκι.
   7 Αυλή: ασβεστωμένος τοίχος, και ο κύκλος του λογότυπου είναι ο ήλιος. Χωρίς σκιές: τα φύλλα ελιάς που είχε στην αρχή βγήκαν στις 30/12/2026.
   8 Μετάξι: βαθύ μπορντό ύφασμα, οι πτυχές του περνούν αργά.
   Χρώματα κειμένων, κουμπιών και γραμμάτων: assets/fall.css. Ζωγραφίζει στον ίδιο καμβά με τον ουρανό (#sky), 30 φορές το δευτερόλεπτο, και σταματά όταν δεν φαίνεται. Με «μείωση κίνησης» ζωγραφίζει μία ακίνητη εικόνα. Χωρίς WebGL μένει το ακίνητο φόντο του fall.css. */
(function () {
  'use strict';
  var W = window, D = document, H = D.documentElement, cv = D.getElementById('sky'), hero = cv && cv.closest('.hero'), ring = hero && hero.querySelector('.hf-wm'), film = D.getElementById('heroVideo'), tint = D.querySelector('meta[name=theme-color]');
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var HEAD = 'precision highp float;uniform vec2 size,mouse;uniform vec3 disc;uniform float t,px,flare;' +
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
      'float I=(.050+.34*warm*(.80+.34*n+.16*f)+2.1*hot*(.94+.06*sin(t*.9)))*(1.+.75*flare)+.085*flare;' +
      /* η γραμμή, το φως γύρω της, και η άλως προς τα έξω. Μέσα ο δίσκος κόβει το φως */
      'float s=mix(.62,2.1,hot)+.25*warm,core=exp(-p*p/(2.*s*s)),near_=exp(-p/(R*.013+3.*hot)),out_=step(0.,e),halo=out_*exp(-e*9.)+(1.-out_)*exp(e*46.)*.7,air=out_*exp(-e*3.1)+(1.-out_)*exp(e*38.)*.22,bead=length(q-disc.xy-h*R)/R;' +
      'float ray=.82+.30*noise(u*11.+vec2(e*2.2-t*.05,t*.03));' +
      'vec3 ember=vec3(1.,.215,.036),gold=vec3(1.,.50,.165),white=vec3(1.,.86,.66),c=vec3(.0019,.0017,.0017);' +
      'c+=vec3(.0030,.0014,.0007)*(1.+noise(q/v.y*1.7+vec2(t*.013,-t*.02)))*step(0.,e)*exp(-e*1.9)*(.25+warm);' +
      'c+=core*I*mix(gold,white,clamp(hot*1.5+warm*.35,0.,1.))*2.1;c+=near_*I*mix(ember,gold,hot+.25)*.34;c+=halo*I*mix(ember,gold,hot*.6)*.115*ray;c+=air*I*ember*.026*ray;c+=(exp(-bead*30.)*.55+exp(-bead*9.)*.045)*mix(gold,white,.55);' +
      /* λίγο φως στο πάτωμα, εκεί που ξαπλώνουν τα γράμματα */
      'float g=(v.y-q.y)/v.y;c+=ember*.0075*exp(-g*g*90.)*exp(-pow((q.x-disc.x)/(R*1.05),2.))*(.8+.2*n);' +
      'c=1.-exp(-c*1.5);gl_FragColor=vec4(srgb(c)+grain()/210.,1.);}' },

    /* ---------------- 7 · ΑΥΛΗ ---------------- */
    '7': { bar: '#f0e4d4', sharp: .8, most: 1300, code:
      'void main(){vec2 q=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y)/px,v=size/px;' +
      /* ο ήλιος είναι ο κύκλος του λογότυπου. Η ζέστη γύρω του μετακινείται λίγο και ανασαίνει, σαν να περνούν αραιά σύννεφα */
      'vec2 c=disc.xy+disc.z*(vec2(.07*sin(t*.060),.06*cos(t*.047))+mouse*.12);float r=length(q-c)/disc.z,s=length(q-disc.xy)/disc.z,b=.93+.05*sin(t*.21)+.07*noise(vec2(t*.09,2.));' +
      'float core=smoothstep(.995,.90,s),rim=smoothstep(2.05,1.,r),air=exp(-r*.74);rim*=rim;' +
      /* ο τοίχος: ασβέστης περασμένος με βούρτσα, χωρίς καμία σκούρα σκιά */
      'float m=noise(q*.0052+3.)*.55+noise(q*.021)*.28+noise(q*.085)*.17,k=noise(q*vec2(.012,.05)+20.)*.5+noise(q*vec2(.05,.16)+7.)*.5;' +
      'vec3 o=mix(vec3(.872,.776,.658),vec3(.955,.878,.768),clamp(air*1.15,0.,1.)*b);o=mix(o,vec3(.985,.700,.455),rim*.46*b);o=mix(o,mix(vec3(1.,.968,.900),vec3(1.,.915,.775),smoothstep(.15,1.,s)),core*.90*b);' +
      'o*=1.+m*.030+k*.016;gl_FragColor=vec4(srgb(o)+grain()/170.,1.);}' },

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

  /* ---- ζωγραφική ---- */
  var gl, u = {}, live = false, w = 0, h = 0, k = 1, raf = 0, last = 0, T = 40 + Math.random() * 200, seen = true, rush = 0, blow = 0, glow = 0, mx = 0, my = 0, tx = 0, ty = 0, slow = false;
  function make() {
    var o = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true }, pr, s; gl = cv.getContext('webgl', o); if (!gl) { slow = true; o.failIfMajorPerformanceCaveat = false; gl = cv.getContext('webgl', o); } if (!gl) return false;
    function sh(kind, src) { s = gl.createShader(kind); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && W.console) console.warn('bq-light', gl.getShaderInfoLog(s)); return s; }
    pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, HEAD + look.code)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false; gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var a = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    ['size', 'mouse', 'disc', 't', 'px', 'flare'].forEach(function (n) { u[n] = gl.getUniformLocation(pr, n); });
    return true;
  }
  function fit() {
    var x = hero.offsetWidth, y = hero.offsetHeight; if (!x || !y) return; if (x !== w || y !== h || !live) { w = x; h = y; k = Math.min(W.devicePixelRatio || 1, look.sharp, (slow ? 420 : look.most) / Math.max(w, h)); cv.width = Math.max(2, Math.round(w * k)); cv.height = Math.max(2, Math.round(h * k)); gl.viewport(0, 0, cv.width, cv.height); }
    var a = ring.getBoundingClientRect(), b = hero.getBoundingClientRect(); gl.uniform2f(u.size, cv.width, cv.height); gl.uniform1f(u.px, cv.width / w); gl.uniform3f(u.disc, a.left - b.left + a.width / 2, a.top - b.top + a.height / 2, a.width / 2 * .9915); draw(); run();
  }
  function draw() { gl.uniform1f(u.t, T); gl.uniform1f(u.flare, glow); gl.uniform2f(u.mouse, mx, my); gl.drawArrays(gl.TRIANGLES, 0, 3); if (!live) { live = true; cv.classList.add('on'); hero.classList.add('lit'); } }
  function frame(now) {
    raf = 0; if (!seen || D.hidden || gl.isContextLost()) { last = 0; return; } raf = requestAnimationFrame(frame); if (film && film.getAttribute('aria-hidden') === 'false') { last = 0; return; } if (last && now - last < (slow ? 48 : 31)) return;
    var dt = last ? Math.min(.1, (now - last) / 1000) : .033, e = 1 - Math.exp(-dt * 1.7); last = now; T += dt * (1 + rush); rush *= Math.exp(-dt / .7); blow *= Math.exp(-dt / .7); glow += (blow - glow) * (1 - Math.exp(-dt / .2)); mx += (tx - mx) * e; my += (ty - my) * e; draw();
  }
  function run() { if (!raf && live && !calm) { last = 0; raf = requestAnimationFrame(frame); } }
  if (!make()) return;
  if (tint) tint.content = look.bar;
  new ResizeObserver(fit).observe(hero); fit();
  W.addEventListener('bq:pass', function (e) { setTimeout(function () { blow = 1; }, e.detail || 0); });      /* έσβησε μια φράση, ή έπεσε η τελευταία: η φωτιά φουντώνει για μια στιγμή, μαζί με το λογότυπο (assets/bq-fall.js) */
  W.addEventListener('bq:gust', function (e) { rush = Math.min(2.5, Math.max(rush, e.detail / 8)); });
  if (matchMedia('(hover: hover)').matches) hero.addEventListener('pointermove', function (e) { var r = hero.getBoundingClientRect(); tx = Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1)); ty = Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height * 2 - 1)); }, { passive: true });
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); live = false; cv.classList.remove('on'); hero.classList.remove('lit'); }); cv.addEventListener('webglcontextrestored', function () { if (make()) fit(); });
  new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen) run(); }).observe(hero); D.addEventListener('visibilitychange', function () { if (!D.hidden) run(); }); W.addEventListener('pageshow', run);
  W.BQLight = { _at: function (s, x, y, f) { T = s; mx = tx = x || 0; my = ty = y || 0; if (f >= 0) glow = f; if (raf) cancelAnimationFrame(raf); raf = 1; draw(); }, _slow: function () { return slow; } };
})();
