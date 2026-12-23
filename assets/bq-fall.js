/* Bardeque · bq-fall.js: τα γράμματα της πρώτης οθόνης
   Πρώτη φάση: μόλις ανοίξει η αρχική πέφτουν μόνα τους, ένα ένα, κάθονται στη σειρά και γράφουν «Pizza is Passione». Κανένα δεν μπαίνει μέσα σε άλλο.
   Δεύτερη φάση: τα ελέγχει ο επισκέπτης. Πιάνει όποιο θέλει με το ποντίκι ή το δάχτυλο, το πάει όπου θέλει, το πετάει, ή το ακουμπά ξανά στη θέση του. Ένα απλό πάτημα το κάνει να πηδήξει.
   Με το scroll η σελίδα κυλά κανονικά και τα γράμματα σηκώνονται· όταν γυρίζεις πάνω, ξαναπέφτουν στη θέση τους.
   Φυσική: Matter.js (MIT, assets/vendor/matter.min.js). Η πτώση υπολογίζεται μία φορά, κρυφά, και γίνεται «ταινία» (μία θέση κάθε γράμματος ανά καρέ)· στην αρχή παίζει μόνη της, μετά τη γυρίζει το scroll μπρος πίσω.
   Κάθε γράμμα το οδηγεί μια δύναμη προς τη στήλη του και προς τα όρθια: μαλακή όσο πέφτει, δυνατή αφού καθίσει. Γι' αυτό η φράση διαβάζεται και στέκεται.
   Όσα πιάσει ή χτυπήσει δυνατά ο επισκέπτης φεύγουν από τη φράση και μένουν ελεύθερα.
   Ζωγραφίζεται σε ένα canvas: δεν είναι βίντεο, οπότε παίζει παντού, και σε εξοικονόμηση ενέργειας. Σταματά μόνη της όταν δεν αλλάζει κάτι.
   Με «μείωση κίνησης» δείχνει κατευθείαν την τελική εικόνα, ακίνητη. */
(function () {
  'use strict';
  var W = window, D = document, H = D.documentElement, M = W.Matter, cv = D.getElementById('fall'), hero = cv && cv.parentNode;
  if (!cv || !M || !W.Path2D || H.classList.contains('pz-run')) return;      /* pz-run: η δοκιμή με το παζλ (assets/bq-puzzle.js) */
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, g = cv.getContext('2d'), STEP = 1000 / 240, REC = 4, TICK = STEP * REC, U = STEP / 16.667;      /* η ταινία κρατά μία θέση κάθε 4 βήματα της φυσικής */
  /* G: γράμματα, 100 μονάδες ύψος, y = 0 στη γραμμή βάσης. d: σχήμα, t: πού είναι η κορυφή, p: το περίγραμμα που συγκρούεται (στο i μαζί με την τελεία)
     R: οι δύο γραμμές, πρώτα η κάτω, γιατί αυτή πέφτει πρώτη · Γραμματοσειρά: Host Grotesk 800, SIL Open Font License */
  var Q = {G:{"P":{"d":"M6.7 0V-100H44.9Q57 -100 64.9 -95.9Q72.9 -91.9 76.8 -84.8Q80.7 -77.7 80.7 -68.9Q80.7 -60.7 76.9 -53.6Q73.1 -46.6 65.2 -42.2Q57.3 -37.9 44.9 -37.9H26.7V0ZM26.7 -54H43.6Q52.4 -54 56.4 -58Q60.4 -62 60.4 -68.9Q60.4 -75.9 56.4 -79.8Q52.4 -83.7 43.6 -83.7H26.7Z","t":-100.0,"p":[[[6.7,-100],[26.7,-100],[26.7,0],[6.7,0]],[[6.7,-100.0],[54.5,-99.2],[63.8,-96.5],[71.9,-91.1],[75.6,-86.8],[80.4,-73.8],[80.2,-63.2],[77.9,-55.6],[72.1,-47.2],[61.6,-40.5],[51.6,-38.2],[26.7,-37.9]]]},"i":{"d":"M5.1 0V-70.9H25.1V0ZM6 -82.1V-100.7H24.6V-82.1Z","t":-100.7,"p":[[[5.1,-70.9],[6.0,-100.7],[24.6,-100.7],[25.1,-70.9],[25.1,0.0],[5.1,0.0]]]},"z":{"d":"M3.4 0V-16L38.7 -54.3H3.9V-70.9H61.6V-54.9L25.7 -16.6H62.3V0Z","t":-70.9,"p":[[[3.4,-16.0],[3.9,-70.9],[61.6,-70.9],[62.3,-16.6],[62.3,0.0],[3.4,0.0]]]},"a":{"d":"M29.9 1.7Q22 1.7 16.3 -1.1Q10.6 -4 7.5 -8.9Q4.4 -13.7 4.4 -19.6Q4.4 -30.6 12.4 -36.6Q20.3 -42.7 33.1 -42.7Q39.3 -42.7 43.6 -41.9Q48 -41 50.7 -40.1V-43.6Q50.7 -50.6 46.6 -53.7Q42.6 -56.9 36.3 -56.9Q32 -56.9 28.6 -55.1Q25.1 -53.4 24.1 -48.9H5.4Q6.3 -56.4 10.5 -61.7Q14.7 -67 21.4 -69.8Q28.1 -72.6 36.3 -72.6Q52.3 -72.6 61.5 -65.1Q70.7 -57.6 70.7 -43.6V-28.9Q70.7 -23.4 71.4 -20.8Q72 -18.1 73.4 -17.4Q74.9 -16.7 77.1 -16.7H77.7V0H73.3Q65.6 0 60.4 -1.9Q55.3 -3.9 52.9 -9.4Q49.1 -4.6 43.3 -1.4Q37.4 1.7 29.9 1.7ZM34.6 -13.4Q38.7 -13.4 41.6 -15.2Q44.6 -17 46.6 -20.2Q48.6 -23.4 49.6 -27.4Q46.7 -28.3 42.9 -29.1Q39.1 -29.9 35.3 -29.9Q30.9 -29.9 27.7 -27.6Q24.6 -25.4 24.6 -21.3Q24.6 -17.9 27.3 -15.6Q30 -13.4 34.6 -13.4Z","t":-72.6,"p":[[[4.4,-19.6],[5.4,-48.9],[8.8,-59.3],[15.3,-66.4],[22.4,-70.2],[38.5,-72.6],[52.4,-70.2],[58.7,-67.1],[65.0,-61.6],[69.5,-52.8],[77.7,-16.7],[77.7,0.0],[28.8,1.7],[17.1,-0.7],[11.9,-4.0],[7.1,-9.6]]]},"s":{"d":"M35.4 1.7Q21.1 1.7 12 -5Q2.9 -11.7 1.7 -22.6H22.1Q23.1 -18.4 27 -15.9Q30.9 -13.4 36.1 -13.4Q42 -13.4 45.1 -15.5Q48.1 -17.6 48.1 -20.6Q48.1 -23 45.9 -24.5Q43.6 -26 38 -26.6Q36 -26.9 32.5 -27.4Q29 -28 26.9 -28.4Q20.9 -29.6 15.9 -32.2Q11 -34.9 8.1 -39.2Q5.3 -43.6 5.3 -49.9Q5.3 -59.4 12.4 -66Q19.6 -72.6 33.4 -72.6Q47.4 -72.6 55.5 -66.4Q63.6 -60.3 64.6 -49.4H45.3Q44.9 -53.3 41.4 -55.3Q38 -57.3 33.6 -57.3Q28.1 -57.3 25.4 -55.4Q22.7 -53.6 22.7 -50.9Q22.7 -46.4 31.6 -44.9Q32.9 -44.7 35.2 -44.4Q37.6 -44 40.1 -43.6Q42.6 -43.3 44 -43Q48.3 -42.4 52.4 -41.1Q56.4 -39.7 59.6 -37.4Q62.9 -35.1 64.7 -31.4Q66.6 -27.7 66.6 -22.3Q66.6 -15.1 63 -9.7Q59.4 -4.3 52.5 -1.3Q45.6 1.7 35.4 1.7Z","t":-72.6,"p":[[[1.7,-22.6],[5.6,-53.8],[8.2,-60.9],[12.4,-66.0],[18.4,-69.9],[31.5,-72.6],[44.3,-71.5],[55.5,-66.4],[61.1,-60.3],[63.5,-55.2],[66.5,-20.3],[63.5,-10.5],[57.8,-4.3],[46.0,0.7],[33.4,1.7],[20.8,-0.5],[9.6,-7.0],[5.7,-11.5]]]},"o":{"d":"M41.1 1.7Q30.4 1.7 21.8 -3Q13.1 -7.7 8.1 -16.1Q3 -24.6 3 -35.4Q3 -46.4 8.1 -54.8Q13.1 -63.1 21.9 -67.9Q30.6 -72.6 41.1 -72.6Q51.9 -72.6 60.5 -67.9Q69.1 -63.1 74.2 -54.8Q79.3 -46.4 79.3 -35.4Q79.3 -24.6 74.2 -16.1Q69.1 -7.7 60.5 -3Q51.9 1.7 41.1 1.7ZM41.1 -15.6Q46 -15.6 50 -17.8Q54 -20 56.4 -24.4Q58.7 -28.9 58.7 -35.4Q58.7 -42 56.3 -46.4Q53.9 -50.9 49.9 -53.1Q46 -55.3 41.3 -55.3Q36.4 -55.3 32.4 -53.1Q28.4 -50.9 26 -46.5Q23.6 -42.1 23.6 -35.4Q23.6 -28.9 25.9 -24.4Q28.3 -20 32.3 -17.8Q36.3 -15.6 41.1 -15.6Z","t":-72.6,"p":[[[3.2,-40.0],[5.6,-49.8],[14.1,-62.2],[23.1,-68.5],[39.6,-72.6],[54.1,-70.7],[62.9,-66.5],[71.0,-59.3],[76.7,-49.8],[79.1,-40.0],[79.1,-30.9],[76.7,-21.1],[69.2,-9.6],[64.0,-5.2],[54.1,-0.2],[39.6,1.7],[29.6,0.2],[18.2,-5.2],[12.1,-10.6],[5.1,-22.5]]]},"n":{"d":"M5.1 0V-70.9H25.1V-60.4Q28.6 -66 34.5 -69.3Q40.4 -72.6 48.4 -72.6Q61.9 -72.6 69 -64.1Q76.1 -55.6 76.1 -39.6V0H56.1V-37.7Q56.1 -46.4 52.6 -51.1Q49.1 -55.7 41.6 -55.7Q34.4 -55.7 29.8 -50.6Q25.1 -45.6 25.1 -36.6V0Z","t":-72.6,"p":[[[5.1,-70.9],[48.4,-72.6],[61.7,-69.8],[66.8,-66.4],[73.2,-57.1],[76.0,-44.0],[76.1,0.0],[5.1,0.0]]]},"e":{"d":"M40.3 1.7Q29.3 1.7 20.9 -2.9Q12.4 -7.6 7.7 -15.8Q3 -24 3 -34.7Q3 -45.7 7.6 -54.3Q12.3 -62.9 20.7 -67.7Q29.1 -72.6 40.3 -72.6Q50.9 -72.6 59 -68Q67.1 -63.4 71.7 -55.5Q76.3 -47.6 76.3 -37.4Q76.3 -36 76.3 -34.2Q76.3 -32.4 76 -30.6H17.3V-42.6H56Q55.6 -48.9 51.2 -52.6Q46.9 -56.4 40.4 -56.4Q35.6 -56.4 31.5 -54.3Q27.4 -52.1 25.1 -47.8Q22.7 -43.4 22.7 -36.7V-32.6Q22.7 -27.1 24.9 -23.1Q27.1 -19 31.1 -16.8Q35 -14.6 40.1 -14.6Q45.1 -14.6 48.6 -16.8Q52 -19 53.9 -22.6H74.3Q72.3 -15.7 67.5 -10.2Q62.7 -4.7 55.8 -1.5Q48.9 1.7 40.3 1.7Z","t":-72.6,"p":[[[4.5,-46.5],[7.6,-54.3],[14.2,-62.9],[21.9,-68.4],[28.4,-71.0],[40.3,-72.6],[48.9,-71.8],[56.6,-69.2],[68.0,-60.7],[72.9,-53.2],[76.1,-41.7],[76.3,-33.2],[74.3,-22.6],[71.1,-15.2],[64.6,-7.2],[57.7,-2.5],[49.6,0.7],[35.7,1.5],[27.2,-0.2],[17.4,-5.1],[8.4,-14.7],[4.2,-24.6],[3.0,-33.2]]]}},R:[{"w":568.7,"g":[["P",-6.7],["a",77.5],["s",156.7],["s",227.5],["i",298.2],["o",329.0],["n",410.8],["e",492.4]]},{"w":440.1,"g":[["P",-6.7],["i",77.5],["z",107.8],["z",174.2],["a",240.6],["i",343.2],["s",373.5]]}]};
  var AIR = .02, SOFT = [.0045, .1, .012, .11], FIRM = [.16, .75, .34, 1];      /* αντίσταση του αέρα · πόσο δυνατά γυρίζει κάθε γράμμα στη στήλη του και στα όρθια (δύναμη, φρένο), όσο πέφτει και αφού καθίσει */
  var UP = 1.1, IN = 85.6;      /* η πάνω γραμμή είναι λίγο πιο μεγάλη και αρχίζει λίγο πιο μέσα: έτσι τελειώνουν μαζί δεξιά, και το δεύτερο z πατάει ακριβώς πάνω στην τελεία του i */
  var CREAM = '#f6ecd6', BLACK = '#0b0a08', TAU = Math.PI * 2;
  var w = 0, h = 0, dpr = 1, floor = 0, LH = 0, phone = false, rows = [], text = null, list = null, walls = [];
  var eng = null, all = [], items = [], queue = [], order = [], sparks = [], clock = 0, born = 0, lastHit = 0;
  var film = [], hits = [], done = false, map = null, shown = 0, goal = 0, vel = 0, lag = 220, auto = false, live = false, liveAt = 0, back = 200;
  var raf = 0, last = 0, acc = 0, now0 = 0, stir = 0, amp = 0, seen = true, on = false, away = false, fresh = false, stale = false, drag = null, pend = null, hov = null, idle = 0, shelf = [];
  var seed = 7; function rnd() { seed = (seed + 0x6D2B79F5) | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function turn(a) { return a - Math.round(a / TAU) * TAU; }      /* η γωνία από −180 έως 180 μοίρες */
  Object.keys(Q.G).forEach(function (k) { Q.G[k].path = new Path2D(Q.G[k].d); });

  /* ---- μεγέθη: το πάτωμα είναι το κάτω μέρος της οθόνης (στο κινητό, πάνω από το κουμπί). Η φράση γίνεται όσο μεγάλη χωράει χωρίς να ακουμπά τα λόγια ή τη λίστα ---- */
  function topOf(e) { var y = 0; while (e && e !== hero) { y += e.offsetTop; e = e.offsetParent; } return y; }      /* χωρίς τις κινήσεις του ανοίγματος */
  function botOf(e) { return topOf(e) + e.offsetHeight; }
  function rightOf(what) { var m = 0; what.forEach(function (q) { var e = hero.querySelector(q); if (!e || !e.offsetHeight) return; var a = D.createRange(); a.selectNodeContents(e); m = Math.max(m, a.getBoundingClientRect().right); }); return m - hero.getBoundingClientRect().left; }
  function measure() {
    var r = hero.getBoundingClientRect(), cta = hero.querySelector('.hero-cta'), tx = hero.querySelector('.hero-in > p'), ls = hero.querySelector('.hf-links'), k, L;
    if (!tx.offsetHeight) tx = hero.querySelector('h1'); if (ls && !ls.offsetHeight) ls = null;
    w = r.width; h = r.height; phone = w <= 760; floor = phone ? topOf(cta) : h; dpr = Math.min(2, W.devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    if (phone) { var top = botOf(ls || tx) + 6; k = Math.min((w - 30) / Q.R[0].w, (floor - top) * .92 / 184); L = (w - Q.R[0].w * k) / 2; text = { x1: w + 400, y1: top }; list = null; }
    else {
      var wr = hero.querySelector('.hero-in'), left = wr.offsetLeft, right = Math.max(left + wr.offsetWidth, w > 1440 ? w - 160 : 0);
      text = { x1: rightOf(['.hero-in > p', '.hero-cta']) + 28, y1: botOf(cta) + 14 }; list = ls ? { x1: rightOf(['.hf-links']) + 34, y1: botOf(ls) + 6 } : null;
      var free = function (x, y) { return x >= left && !(y < text.y1 && x < text.x1) && !(list && y < list.y1 && x < list.x1); };
      for (k = 4.4; k > .56; k -= .01) { L = right - Q.R[0].w * k; if (floor - 184 * k > (h < 480 ? 66 : 80) && free(L, floor - 101 * k) && free(L + IN * k, floor - 184 * k)) break; }
    }
    rows = [{ k: k, x: L }, { k: k * UP, x: L + IN * k }];
    LH = rows[0].k * 100;
  }

  /* ---- σκηνή ---- */
  function body(G, k) {
    var parts = G.p.map(function (q) { var v = q.map(function (a) { return { x: a[0] * k, y: a[1] * k }; }); M.Vertices.clockwiseSort(v); return M.Body.create({ position: M.Vertices.centre(v), vertices: v }); });
    var b = M.Body.create({ parts: parts, restitution: .16, friction: .5, frictionStatic: .8, frictionAir: AIR, slop: .3, sleepThreshold: 60 });
    b._c = { x: b.position.x, y: b.position.y }; b._k = k; b._G = G; b._up = b._c.y - G.t * k; b._dn = -b._c.y; b._w = b.bounds.max.x - b.bounds.min.x;      /* _up, _dn: από το κέντρο ως την κορυφή και ως τη βάση */
    b._ox = b._oy = b._oa = b._sx = b._sy = b._sa = b._h = 0; b._i = all.length; b._f = ((b._i * .618) % 1) * TAU; b._g = true; b._st = b._over = 0; b._hit = false; return b;
  }
  function build() {
    measure(); clearTimeout(idle); seed = 7; done = live = auto = false; all = []; items = []; order = []; sparks = []; queue = []; film = []; hits = []; map = null; drag = hov = null; clock = acc = lastHit = 0;
    eng = M.Engine.create({ enableSleeping: true, positionIterations: 10, velocityIterations: 8 }); eng.gravity.scale = .00092 + LH * 3.3e-6;
    var st = { isStatic: true, friction: .7, frictionStatic: 1, restitution: .1 }, hh = h + 9000, grav = eng.gravity.scale * 277.8, T = 0, first = 1e9;
    M.Composite.add(eng.world, [M.Bodies.rectangle(w / 2, floor + 400, w + 6000, 800, st), M.Bodies.rectangle(-400, h - hh / 2, 800, hh, st), M.Bodies.rectangle(w + 400, h - hh / 2, 800, hh, st)]);
    Q.R.forEach(function (R, n) {
      if (n) T += 280;
      R.g.forEach(function (a) {
        var b = body(Q.G[a[0]], rows[n].k), z = rows[n].k * 100, end = floor - b._dn - (n ? rows[0].k * 73 : 0), y, v = 4, t = 0;
        b._row = n; b._tx = rows[n].x + a[1] * rows[n].k + b._c.x; b._v = b._tx - b._w / 2 < text.x1 ? text.y1 : 0;      /* _v: κάτω από τα λόγια· εκεί το γράμμα βγαίνει από το σκοτάδι, δεν περνά πίσω από το κείμενο */
        b._y0 = y = b._v ? b._v + b._up - z * .7 : -b._dn - 8;
        while (y < end) { v = v * (1 - AIR) + grav; y += v; t += 16.667; }      /* σε πόση ώρα φτάνει κάτω: φεύγουν έτσι ώστε να προσγειώνονται με ίδιο ρυθμό, από όπου κι αν ξεκινούν */
        T += 110 + rnd() * 26; M.Body.setPosition(b, { x: b._tx, y: b._y0 }); M.Body.setAngle(b, (rnd() < .5 ? -1 : 1) * (.16 + rnd() * .3)); b._t = T - t; first = Math.min(first, b._t); b._m = n ? -1 : -1 ^ 8; b.collisionFilter.mask = b._m ^ 4; all.push(b); order.push(b);
      });
    });
    born = 0; all.forEach(function (b) { queue.push({ t: b._t - first, b: b }); born = Math.max(born, b._t - first); });
    /* ράφι: τα πάνω γράμματα πατάνε στη γραμμή όπου τελειώνουν τα μικρά της κάτω γραμμής, ώστε κανένα να μη χώνεται ανάμεσά τους. Ένα κομμάτι για κάθε κάτω γράμμα, και υπάρχει μόνο όσο αυτό είναι στη θέση του */
    shelf = all.filter(function (b) { return !b._row; }).map(function (b, i, A) { var x0 = i ? (A[i - 1]._tx + A[i - 1]._w / 2 + b._tx - b._w / 2) / 2 : b._tx - b._w / 2, x1 = i < A.length - 1 ? (b._tx + b._w / 2 + A[i + 1]._tx - A[i + 1]._w / 2) / 2 : b._tx + b._w / 2, q = M.Bodies.rectangle((x0 + x1) / 2, floor - 72.6 * rows[0].k + LH * .05, x1 - x0, LH * .1, { isStatic: true, friction: .6, restitution: .1, collisionFilter: { category: 8, mask: -1 } }); q._of = b; M.Composite.add(eng.world, q); return q; });
    walls = [text, list].filter(Boolean); if (!phone) walls.forEach(function (r) { M.Composite.add(eng.world, M.Bodies.rectangle(r.x1 / 2 - 200, r.y1 - 3000, r.x1 + 400, 6000, { isStatic: true, friction: .05, restitution: .25, collisionFilter: { category: 4, mask: -1 } })); });
    M.Events.on(eng, 'collisionStart', hit); M.Events.on(eng, 'beforeUpdate', guide); keep();
  }
  /* η δύναμη που οδηγεί: προς τη στήλη του και προς τα όρθια. Ποτέ προς τα πάνω ή κάτω, αυτό το κάνει η βαρύτητα */
  function guide() {
    items.forEach(function (b) {
      if (b.isSleeping || drag && drag.b === b) return;
      if (b._hang) { b.force.y -= b.mass * eng.gravity.scale; return; }      /* έπιασες ένα ενώ τα είχε σηκώσει το scroll: τα άλλα μένουν στον αέρα */
      if (!b._g || b._mv) return; if (b._hit) b._st = Math.min(1, b._st + U / 26); var v = M.Body.getVelocity(b), a = M.Body.getAngularVelocity(b), q = ease(b._st), K = SOFT.map(function (x, i) { return x + (FIRM[i] - x) * q; });
      M.Body.setVelocity(b, { x: v.x - ((b.position.x - b._tx) * K[0] + v.x * K[1]) * U, y: v.y }); M.Body.setAngularVelocity(b, a - (turn(b.angle) * K[2] + a * K[3]) * U);
    });
  }
  function hit(ev) {
    ev.pairs.forEach(function (p) {
      var A = p.bodyA.parent, B = p.bodyB.parent, a = M.Body.getVelocity(A), b = M.Body.getVelocity(B), n = p.collision.normal, v = Math.abs((a.x - b.x) * n.x + (a.y - b.y) * n.y), s = p.collision.supports[0];
      [A, B].forEach(function (o) { if (o.isStatic) return; o._hit = true; if (!live || !o._g || v < 9 || drag && drag.b === o) return; o._st = 0; if (v > 17) o._g = false; });      /* χτύπημα από άλλο γράμμα: τραντάζεται, κι αν είναι δυνατό φεύγει από τη φράση */
      if (v < 6.5 || !s || clock - lastHit < 40 || s.y < 0) return; lastHit = clock; var o = { t: clock, x: s.x, y: s.y, n: Math.min(11, 2 + v * .5), k: Math.min(1.2, .45 + v * .04) };
      if (live) burst(o.x, o.y, o.n, o.k); else hits.push(o);
    });
  }
  function burst(x, y, n, k) { for (var i = 0; i < n && sparks.length < 140; i++) { var a = -Math.PI * (.08 + Math.random() * .84), v = (2 + Math.random() * 6.5) * k; sparks.push({ x: x, y: y, u: Math.cos(a) * v * 1.25, v: Math.sin(a) * v, t: 0, m: 380 + Math.random() * 620, s: .8 + Math.random() * 1.5 }); } }

  /* ---- βήμα της φυσικής ---- */
  function mark(b) { b._x = b.position.x; b._y = b.position.y; b._a = b.angle; }
  function meets(b) { return M.Query.collides(b, items.filter(function (o) { return o !== b && !o._mv && !(drag && drag.b === o); })).some(function (c) { return c.depth > 2; }); }
  function step() {
    clock += STEP; items.forEach(mark);
    for (var i = 0; i < queue.length; i++) if (queue[i].t <= clock) { var b = queue.splice(i--, 1)[0].b; M.Composite.add(eng.world, b); b._in = true; M.Body.setVelocity(b, { x: 0, y: 4 }); mark(b); items.push(b); }
    if (live) { if (drag) haul(); items.forEach(move); }
    M.Engine.update(eng, STEP);
    items.forEach(function (b) {
      if (!live) { if (b._v && !b._clr && b.position.y - b._up > b._v - 3) b._clr = clock; return; }      /* _clr: πότε βγήκε ολόκληρο κάτω από τα λόγια */
      if (drag && drag.b === b) return;
      if (b._g && (Math.abs(b.position.x - b._tx) > b._w * .7 || Math.abs(turn(b.angle)) > .75) && !b._mv) b._g = false;      /* το χτύπησε δυνατά κάποιο άλλο: ελεύθερο */
      if (b._mv) return; b._over = phone || b._g || clear(b) ? 0 : b._over + 1; if (b._over > 70) { b._over = 0; send(b, 'out'); return; }      /* κάθισε πάνω στα λόγια: φεύγει δεξιά */
      if (b.collisionFilter.mask !== b._m && b.bounds.min.y > 0 && clear(b)) b.collisionFilter.mask = b._m;      /* τα λόγια και η λίστα είναι «στερεά» για όποιο είναι έξω από αυτά */
      if (b.position.y > floor + 60 || b.position.x < -LH || b.position.x > w + LH) { M.Sleeping.set(b, false); M.Body.setPosition(b, { x: b._tx, y: b._y0 }); M.Body.setVelocity(b, { x: 0, y: 4 }); M.Body.setAngle(b, 0); b._g = true; b._st = 0; b._hit = false; mark(b); }
    });
  }
  /* γράμμα που πάει κάπου μόνο του, χωρίς να ακουμπά τα άλλα. home: στη θέση του στη φράση · out: δεξιά, γιατί το άφησες πάνω στα λόγια · up: πάνω από τα άλλα, γιατί το άφησες ανάμεσά τους */
  function send(b, how) { b._mv = how; b.collisionFilter.mask = 0; M.Sleeping.set(b, false); if (how !== 'home') b._g = false; }
  function move(b) {
    if (!b._mv || drag && drag.b === b) return; var x = 0, y = 0, m;
    if (b._mv === 'home') { x = (b._tx - b.position.x) / 5; y = (b._ty - b.position.y) / 5; m = Math.hypot(x, y); if (m > 60) { x *= 60 / m; y *= 60 / m; } M.Body.setAngularVelocity(b, -turn(b.angle) / 5); if (m < .2 && Math.abs(turn(b.angle)) < .01) { arrive(b); return; } }
    else if (b._mv === 'out') { if (clear(b)) { settle(b); return; } x = LH * .09 + 4; }
    else { if (!meets(b)) { settle(b); return; } y = -LH * .06 - 3; }
    M.Body.setVelocity(b, { x: x, y: y });
  }
  function settle(b) { if (!phone && !clear(b)) { send(b, 'out'); return; } if (meets(b)) { send(b, 'up'); return; } b._mv = 0; b.collisionFilter.mask = b._m ^ 4; M.Body.setVelocity(b, { x: 0, y: 0 }); }
  function arrive(b) {
    b._mv = 0; b._g = b._hit = true; b._st = 1; b.collisionFilter.mask = b._m; M.Body.setPosition(b, { x: b._tx, y: b._ty }); M.Body.setAngle(b, 0); M.Body.setVelocity(b, { x: 0, y: 0 }); M.Body.setAngularVelocity(b, 0);
    items.forEach(function (o) { if (o !== b && !o._g && !o._mv && !(drag && drag.b === o) && M.Query.collides(b, [o]).some(function (c) { return c.depth > 2; })) send(o, 'up'); });      /* ξένο γράμμα στη θέση του: βγαίνει από πάνω */
  }
  /* μπαίνει ξανά στη φράση· όσα από πάνω είχαν πέσει στο κενό του ανεβαίνουν κι αυτά στη θέση τους */
  function rejoin(b) { b._g = true; send(b, 'home'); if (!b._row) items.forEach(function (o) { if (o._row && o._g && !o._mv && o.position.y > o._ty + 5 && Math.abs(o._tx - b._tx) < (o._w + b._w) / 2 + LH * .1) send(o, 'home'); }); }
  function clear(b) { return walls.every(function (r) { return b.bounds.min.y > r.y1 + 2 || b.bounds.min.x > r.x1 + 2; }); }

  /* ---- η ταινία: γυρίζεται λίγο λίγο σε κάθε καρέ, για να μην κολλάει το άνοιγμα ---- */
  function keep() { var A = new Float32Array(all.length * 3); all.forEach(function (b, i) { A[i * 3] = b.position.x; A[i * 3 + 1] = b.position.y; A[i * 3 + 2] = b.angle; }); film.push(A); }
  function shoot(ms) {
    var t = performance.now(), i;
    while (!done && performance.now() - t < ms) {
      for (i = 0; i < REC; i++) step(); keep();
      if (!queue.length && (clock > born + 6000 || items.every(function (b) { return b.isSleeping; }))) { done = true; cut(); }
    }
  }
  /* λείανση: κάθε θέση γίνεται ο μέσος όρος των γειτονικών της, ώστε να κάθονται μαλακά */
  function soft(r) {
    var K = [], sum = 0, n = film.length, m = film[0].length, out = [], i, j, k, q, F; for (i = -r; i <= r; i++) { K.push(q = Math.exp(-4.5 * i * i / (r * r))); sum += q; }
    for (i = 0; i < n; i++) { F = new Float32Array(m); for (k = -r; k <= r; k++) { var A = film[clamp(i + k, 0, n - 1)]; q = K[k + r] / sum; for (j = 0; j < m; j++) F[j] += A[j] * q; } out.push(F); }
    all.forEach(function (b, i) { var a = pose(i, shown), x = a.x, y = a.y, t = a.a, F = film; film = out; a = pose(i, shown); b._ox += x - a.x; b._oy += y - a.y; b._oa += t - a.a; film = F; }); film = out;      /* η αλλαγή δεν φαίνεται: η διαφορά σβήνει σιγά σιγά */
  }
  /* το μοντάζ: κάθε πόντος scroll κουνάει περίπου το ίδιο, χωρίς νεκρά σημεία εκεί που τα γράμματα απλώς ηρεμούν */
  function cut() {
    soft(8); var n = film.length, c = [0], u = [], i, j, s, A, B, z;
    for (i = 1; i < n; i++) { A = film[i - 1]; B = film[i]; s = 0; for (j = 0; j < B.length; j += 3) s += Math.hypot(B[j] - A[j], B[j + 1] - A[j + 1]) + Math.abs(B[j + 2] - A[j + 2]) * LH * .3; c.push(s); }
    for (i = 1, B = c.slice(); i < n; i++) { for (j = -14, A = 0; j <= 14; j++) A += B[clamp(i + j, 1, n - 1)]; c[i] = c[i - 1] + A / 29; }      /* και ο ρυθμός αλλάζει μαλακά */
    while (n > 9 && c[film.length - 1] - c[n - 2] < 2) n--;      /* το τέλος: από εδώ και κάτω κουνιούνται λιγότερο από 2px όλα μαζί */
    film.length = n; for (z = n - 1; z > 1 && c[n - 1] - c[z - 1] < c[n - 1] * .01;) z--;
    for (i = 0; i < n; i++) u.push(.2 * Math.min(1, i / z) + .8 * c[i] / c[n - 1]); u[n - 1] = 1;
    map = function (s) { var lo = 0, hi = n - 1, m; if (s <= 0) return 0; if (s >= 1) return (n - 1) * TICK; while (hi - lo > 1) { m = (lo + hi) >> 1; if (u[m] <= s) lo = m; else hi = m; } return (lo + (s - u[lo]) / Math.max(1e-6, u[hi] - u[lo])) * TICK; };
    all.forEach(function (b, i) { b._ty = film[n - 1][i * 3 + 1]; });
  }
  var P = { x: 0, y: 0, a: 0, v: 0, dx: 0, dy: 0, da: 0 };
  function pose(i, t) { var n = film.length - 1, f = clamp(t / TICK, 0, n), k = clamp(f | 0, 0, n - 1), u = f - k, A = film[k], B = film[Math.min(n, k + 1)], j = i * 3; P.x = A[j] + (B[j] - A[j]) * u; P.y = A[j + 1] + (B[j + 1] - A[j + 1]) * u; P.a = A[j + 2] + (B[j + 2] - A[j + 2]) * u; P.dx = B[j] - A[j]; P.dy = B[j + 1] - A[j + 1]; P.da = B[j + 2] - A[j + 2]; P.v = Math.hypot(P.dx, P.dy) / TICK; return P; }
  /* πού θέλει το scroll την ταινία: πάνω πάνω στο τέλος της (η φράση γραμμένη)· όσο κυλάς προς τα κάτω γυρίζει πίσω και τα γράμματα σηκώνονται */
  function down() { return clamp(W.pageYOffset / (h * .74), 0, 1); }
  function aim() { var s = down(); return map ? map(1 - s) : s ? (born + 1500) * (1 - s) : 1e9; }

  /* ---- ζωγραφική ---- */
  function paint(dt, t) {
    var i, b, k = dt / 16.67; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); g.save(); g.beginPath(); g.rect(0, 0, w, floor); g.clip(); g.fillStyle = CREAM; g.strokeStyle = BLACK; g.lineJoin = 'round';
    for (i = 0; i < order.length; i++) {
      b = order[i]; var still = 1; if (live) { if (b._out) continue; b.x = b._x + (b.position.x - b._x) * t; b.y = b._y + (b.position.y - b._y) * t; b.a = b._a + (b.angle - b._a) * t; }
      else { pose(b._i, shown); still = 1 - P.v / .05; var f = Math.min(1, P.v / .4) * amp * LH; b.x = P.x + b._ox; b.y = P.y + b._oy + Math.sin(now0 / 900 + b._f) * f * .02; b.a = P.a + b._oa + Math.sin(now0 / 1300 + b._f * 2) * f / LH * .02; }
      if (b.y < -LH * 1.6) continue;
      if (b._v) { var o = Math.max((b.y - b._up - b._v) / (LH * .4), (live ? b._free : shown >= b._clr) ? still : 0); if (o <= .02) continue; g.globalAlpha = ease(o); }      /* κάτω από τα λόγια βγαίνει από το σκοτάδι */
      var z = b._k * (1 + b._h * .035); g.save(); g.translate(b.x, b.y - b._h * LH * .02); g.rotate(b.a); g.translate(-b._c.x * z / b._k, -b._c.y * z / b._k); g.scale(z, z); g.lineWidth = Math.max(3, 2.6 / z); g.stroke(b._G.path); g.fill(b._G.path); g.restore(); g.globalAlpha = 1;
    }
    if (sparks.length) { g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (i = 0; i < sparks.length; i++) { var p = sparks[i]; p.t += dt; if (p.t > p.m) { sparks.splice(i--, 1); continue; } p.v += .22 * k; p.x += p.u * k; p.y += p.v * k; p.u *= .985; if (p.y > floor - 1 && p.v > 0) { p.y = floor - 1; p.v *= -.35; } var l = 1 - p.t / p.m; g.globalAlpha = l; g.strokeStyle = l > .7 ? '#fff0c4' : l > .38 ? '#ffb64e' : '#e4551f'; g.lineWidth = p.s; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.u * 1.5, p.y - p.v * 1.5); g.stroke(); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    g.restore();
  }

  /* ---- καρέ ---- */
  /* ελατήριο χωρίς ταλάντωση: ξεκινά μαλακά, φρενάρει μαλακά. T: σε πόσα ms περίπου φτάνει */
  var V = 0; function damp(x, v, to, T, dt) { var o = 2 / T, k = o * dt, e = 1 / (1 + k + .48 * k * k + .235 * k * k * k), d = x - to, t = (v + o * d) * dt; V = (v - o * t) * e; return to + (d + t) * e; }
  function frame(now) {
    raf = 0; if (!seen || D.hidden) { last = 0; return; }
    var dt = last ? Math.min(48, now - last) : 16, busy = false, was = shown, i, b, k, end; last = now; now0 += dt;
    if (!done) { shoot(auto ? 8 : 14); busy = true; if (done && !auto && !live) { shown = aim(); vel = 0; show(true); } }
    if (live) {
      acc += dt; while (acc >= STEP) { step(); acc -= STEP; } busy = !!drag || !items.every(function (b) { return b.isSleeping; });
      if (drag) drag.up += ((drag.touch ? 26 : 0) - drag.up) * (1 - Math.exp(-dt / 75)); items.forEach(function (b) { if (!b._free && (!b._v || b.position.y - b._up > b._v - 3)) b._free = 1; if (b._mv) busy = true; }); shelves();
    } else {
      goal = aim(); end = (film.length - 1) * TICK; b = Math.min(goal, end);
      if (auto) { shown = Math.min(shown + dt, Math.max(shown, b)); busy = true; if (shown >= goal) { auto = false; vel = 0; } }      /* πρώτη φάση: παίζει μόνη της. Αν ο επισκέπτης κυλήσει στο μεταξύ, από το σημείο που συναντιούνται κάνει κουμάντο το scroll */
      else { shown = damp(shown, vel, b, lag, dt); vel = V; if (Math.abs(goal - shown) < .6 && Math.abs(vel) < .02) { shown = goal; vel = 0; } else busy = true; }
      if (shown > was) for (i = 0; i < hits.length; i++) if (hits[i].t > was && hits[i].t <= shown) burst(hits[i].x, hits[i].y, hits[i].n, hits[i].k);      /* σπίθες εκεί που ακουμπάνε, μόνο όταν πέφτουν */
      for (i = 0; i < all.length; i++) { b = all[i]; if (!b._ox && !b._oy && !b._oa && !b._sx && !b._sy && !b._sa) continue; b._ox = damp(b._ox, b._sx, 0, back, dt); b._sx = V; b._oy = damp(b._oy, b._sy, 0, back, dt); b._sy = V; b._oa = damp(b._oa, b._sa, 0, back, dt); b._sa = V; if (Math.abs(b._ox) + Math.abs(b._oy) + Math.abs(b._oa) * LH < .3 && Math.abs(b._sx) + Math.abs(b._sy) < .02) b._ox = b._oy = b._oa = b._sx = b._sy = b._sa = 0; busy = true; }
      /* όσα έχει σηκώσει το scroll αιωρούνται λίγο· μετά από μισό λεπτό ησυχάζουν, για να μην καίνε μπαταρία */
      k = !auto && now0 - stir < 30000 && shown < end ? 1 : 0; amp += (k - amp) * Math.min(1, dt / (k ? 900 : 260)); if (!k && amp < .01) amp = 0; if (amp) busy = true;
    }
    for (i = 0; i < all.length; i++) { b = all[i]; k = b === hov || drag && drag.b === b ? 1 : 0; if (b._h === k) continue; b._h += (k - b._h) * (1 - Math.exp(-dt / 70)); if (Math.abs(b._h - k) < .01) b._h = k; busy = true; }
    paint(dt, acc / STEP); if (busy || sparks.length) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && !calm && film.length) raf = requestAnimationFrame(frame); }

  /* ---- χέρι: πιάνεις, πας όπου θέλεις, πετάς. Στο κινητό, οπουδήποτε αλλού, το δάχτυλο κυλά κανονικά τη σελίδα ---- */
  function goLive() {
    live = true; liveAt = goal; acc = 0; items = []; clearTimeout(idle);
    all.forEach(function (b) {
      var p = pose(b._i, shown), v = p.v, inn = b.y > b._y0 + 2; b._out = !inn; if (inn !== b._in) { M.Composite[inn ? 'add' : 'remove'](eng.world, b); b._in = inn; } if (!inn) return;
      /* αν ακόμα πέφτουν, τα υπόλοιπα συνεχίζουν με τη φόρα τους· αν τα έχει σηκώσει το scroll, μένουν στον αέρα */
      M.Sleeping.set(b, false); M.Body.setPosition(b, { x: b.x, y: b.y }); M.Body.setAngle(b, b.a); M.Body.setVelocity(b, auto ? { x: p.dx, y: p.dy } : { x: 0, y: 0 }); M.Body.setAngularVelocity(b, auto ? p.da : 0);
      b._free = !b._v || shown >= b._clr ? 1 : 0; b._hang = !auto && v > .06; b._g = true; b._mv = 0; b.frictionAir = b._hang ? .05 : AIR; b.collisionFilter.mask = clear(b) ? b._m : b._m ^ 4; b._st = auto ? b._st : 1; b._ox = b._oy = b._oa = b._sx = b._sy = b._sa = 0; mark(b); items.push(b);
    });
    auto = false;
  }
  /* πίσω στην ταινία: από όπου κι αν είναι, κάθε γράμμα γυρίζει μαλακά στη θέση του */
  function goFilm(T) {
    if (drag) letGo(); live = false; back = T; auto = false;
    all.forEach(function (b) { if (b._out) return; var p = pose(b._i, shown); b._ox = b.position.x - p.x; b._oy = b.position.y - p.y; b._oa = turn(b.angle - p.a); b._sx = b._sy = b._sa = 0; });
  }
  function rest() { clearTimeout(idle); idle = setTimeout(function () { if (!live || drag) return; if (D.hidden || !seen) { rest(); return; } goFilm(420); wake(); }, 20000); }      /* αν τα αφήσεις όπως τα έκανες, μετά από 20 δευτερόλεπτα ξαναγράφουν τη φράση */
  function at(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  function local(b, p) { var c = Math.cos(b.a), s = Math.sin(b.a), x = p.x - b.x, y = p.y - b.y; return { x: x * c + y * s, y: y * c - x * s }; }
  function inside(q, x, y) { for (var i = 0, j = q.length - 1, c = false; i < q.length; j = i++) if (q[i][1] > y !== q[j][1] > y && x < (q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) c = !c; return c; }
  function under(p, touch) {
    var best = null, bd = touch ? LH * .55 : 0, i, k, b, l;
    for (i = order.length - 1; i >= 0; i--) {
      b = order[i]; if (b.x === undefined || live && b._out || b._v && !(live && b._free) && b.y - b._up < b._v - LH * .2) continue; l = local(b, p); for (k = 0; k < b._G.p.length; k++) if (inside(b._G.p[k], (l.x + b._c.x) / b._k, (l.y + b._c.y) / b._k)) return b;
      var d = Math.hypot(p.x - b.x, p.y - b.y); if (d < bd) { bd = d; best = b; }
    }
    return best;
  }
  /* το γράμμα που κρατάς: έρχεται κάτω από το χέρι, στέκεται όρθιο και περνά πάνω από τα άλλα χωρίς να τα σπρώχνει. Μόλις το αφήσεις γίνεται ξανά στερεό */
  function haul() {
    var b = drag.b, c = Math.cos(b.angle), s = Math.sin(b.angle), x = drag.x - (c * drag.qx - s * drag.qy), y = Math.min(drag.y - drag.up - (s * drag.qx + c * drag.qy), floor - b._dn - 1), vx = (x - b.position.x) / 2.6, vy = (y - b.position.y) / 2.6, m = Math.hypot(vx, vy);
    if (m > 80) { vx *= 80 / m; vy *= 80 / m; } M.Sleeping.set(b, false); M.Body.setVelocity(b, { x: vx, y: vy }); M.Body.setAngularVelocity(b, -turn(b.angle) / 5);
  }
  function near(b) { return b._ty !== undefined && Math.abs(b.position.x - b._tx) < b._w * .55 && Math.abs(b.position.y - b._ty) < b._k * 60; }
  function shelves() { shelf.forEach(function (q) { var b = q._of, on = !b._out && b._g && !b._hang && !b._mv && !(drag && drag.b === b) && Math.abs(b.position.x - b._tx) < LH * .06 && Math.abs(b.position.y - b._ty) < LH * .06; if (on === !!q.collisionFilter.mask) return; if (on && M.Query.collides(q, items.filter(function (o) { return o._row; })).length) return; q.collisionFilter.mask = on ? -1 : 0; if (!on) items.forEach(function (o) { M.Sleeping.set(o, false); }); }); }
  function letGo() { if (!drag) return; drag.b.collisionFilter.mask = drag.b._m ^ 4; drag = null; cv.classList.remove('hold'); }
  function grab(id, b, p, touch) {
    if (!live) goLive(); if (b._out) return; hov = null; clearTimeout(idle); var l = local(b, p), t = performance.now();
    drag = { b: b, id: id, touch: touch, x: p.x, y: p.y, x0: p.x, y0: p.y, qx: l.x, qy: l.y, up: 0, vx: 0, vy: 0, t: t, t0: t, far: 0, g: b._g }; b._hang = b._hit = false; b._mv = 0; b._st = 0; b.frictionAir = AIR; b.collisionFilter.mask = 0; items.forEach(function (o) { M.Sleeping.set(o, false); });
    order.splice(order.indexOf(b), 1); order.push(b); try { cv.setPointerCapture(id); } catch (x) {} cv.classList.add('hold'); wake();
  }
  function hop(b, was) { b._g = was; b._st = .4; b._hit = false; M.Body.setVelocity(b, { x: 0, y: -(6 + LH * .03) }); M.Body.setAngularVelocity(b, (Math.random() < .5 ? -1 : 1) * (.02 + Math.random() * .03)); burst(b.position.x, Math.min(floor - 4, b.position.y + b._dn), 11, 1); }
  /* ποντίκι: πιάνει αμέσως. Δάχτυλο: πιάνει αν μείνει λίγο πάνω στο γράμμα ή αν κινηθεί προς τα πλάγια· ένα γρήγορο σύρσιμο πάνω κάτω κυλά τη σελίδα, ακόμα κι αν ξεκινήσει πάνω σε γράμμα */
  cv.addEventListener('pointerdown', function (e) {
    if (e.button || calm || !done || drag || pend || auto && shown < born + 120) return; var p = at(e), touch = e.pointerType !== 'mouse', b = under(p, touch); stir = now0; if (!b) return; if (!touch) { grab(e.pointerId, b, p, false); return; }
    pend = { b: b, id: e.pointerId, x: p.x, y: p.y, p: p, t: setTimeout(function () { var o = pend; pend = null; if (o) grab(o.id, o.b, o.p, true); }, 170) };
  });
  cv.addEventListener('touchmove', function (e) { if (drag && e.cancelable) e.preventDefault(); }, { passive: false });
  cv.addEventListener('pointermove', function (e) {
    var p = at(e); if (pend && e.pointerId === pend.id) { pend.p = p; var ax = Math.abs(p.x - pend.x), o = pend; if (ax > 9 && ax > Math.abs(p.y - pend.y) * 1.3) { clearTimeout(o.t); pend = null; grab(o.id, o.b, p, true); } return; }
    if (!drag) { if (e.pointerType !== 'mouse') return; var b = done && !calm && !auto ? under(p) : null; if (b !== hov) { hov = b; cv.classList.toggle('over', !!b); wake(); } return; } if (e.pointerId !== drag.id) return;
    var t = performance.now(), dt = Math.max(4, t - drag.t), k = Math.min(1, dt / 40); drag.vx += ((p.x - drag.x) / dt * 16.67 - drag.vx) * k; drag.vy += ((p.y - drag.y) / dt * 16.67 - drag.vy) * k; drag.far = Math.max(drag.far, Math.hypot(p.x - drag.x0, p.y - drag.y0)); drag.x = p.x; drag.y = p.y; drag.t = t; wake();
  });
  cv.addEventListener('pointerleave', function () { if (hov) { hov = null; cv.classList.remove('over'); wake(); } });
  function drop(e) {
    if (pend && e.pointerId === pend.id) { var o = pend; clearTimeout(o.t); pend = null; if (e.type === 'pointerup') { if (!live) goLive(); if (!o.b._out) { items.forEach(function (q) { M.Sleeping.set(q, false); }); o.b._hang = false; hop(o.b, o.b._g); } stir = now0; rest(); wake(); } return; }      /* γρήγορο άγγιγμα: πηδάει */
    if (!drag || e.pointerId !== drag.id) return; var d = drag, b = d.b, now = performance.now(), tap = d.far < 7 && now - d.t0 < 300 && e.type === 'pointerup', slow = now - d.t > 90; letGo(); stir = now0; rest(); wake();
    if (tap) { hop(b, d.g); return; }
    if (near(b)) { rejoin(b); return; }
    b._g = false; var m = Math.hypot(d.vx, d.vy), X = 24 + LH * .06, f = slow ? 0 : m > X ? X / m : 1; M.Body.setVelocity(b, { x: d.vx * f, y: d.vy * f }); M.Body.setAngularVelocity(b, slow ? 0 : clamp(d.vx * f * .004, -.12, .12)); if (!phone && !clear(b)) send(b, 'out'); else if (meets(b)) send(b, 'up');
  }
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { cv.addEventListener(n, drop); });

  /* ---- το scroll: πάει την ταινία μπρος πίσω ---- */
  W.addEventListener('scroll', function () { if (away) return; if (fresh) { fresh = false; home(); return; } if (calm || !film.length) return; var a = aim(); if (Math.abs(a - goal) < .01 && !live) return; if (live) { if (Math.abs(a - liveAt) < 1) return; goFilm(200); } goal = a; stir = now0; wake(); }, { passive: true });

  /* ---- ξεκίνημα, αλλαγή μεγέθους ---- */
  function start() {
    if (!hero.offsetWidth) { stale = true; return; } stale = false;      /* ανοιχτή άλλη σελίδα (assets/bq-pages.js): ετοιμάζεται όταν ανοίξει η αρχική */
    build(); if (calm) { shoot(1e9); shown = (film.length - 1) * TICK; paint(0, 0); return; }
    shoot(12); enter(); ahead();
  }
  function show(on) { cv.style.transition = on ? 'opacity .5s linear' : 'none'; cv.style.opacity = on ? 1 : 0; }
  /* όποιος βρίσκεται πάνω πάνω, βλέπει τα γράμματα να πέφτουν. Όποιος γύρισε σε σημείο πιο κάτω, τα βρίσκει όπως τα άφησε (μέχρι να είναι έτοιμη η ταινία, δεν φαίνονται) */
  function enter() { goal = aim(); auto = !down(); shown = auto ? -320 : goal; vel = amp = 0; stir = now0; if (auto) { cv.style.transition = cv.style.opacity = ''; } else if (!done) show(false); wake(); }
  /* η αρχική άνοιξε ξανά */
  function home() { if (!on) return; if (stale || Math.abs(hero.offsetWidth - w) > 2 || Math.abs(hero.offsetHeight - h) > 2) { start(); return; } if (calm) return; letGo(); if (pend) { clearTimeout(pend.t); pend = null; } live = false; hov = null; clearTimeout(idle); all.forEach(function (b) { b._ox = b._oy = b._oa = b._sx = b._sy = b._sa = b._h = 0; }); enter(); }
  W.addEventListener('bq:page', function (e) { away = e.detail !== 'home'; if (!away) fresh = true; });
  var wait = 0; function ahead() { clearTimeout(wait); if (done || !film.length || seen && !D.hidden) return; shoot(8); wait = setTimeout(ahead, 40); }      /* όποιος μπήκε πιο κάτω (π.χ. #book): η ταινία ετοιμάζεται με την ησυχία της */
  away = !hero.offsetWidth;
  /* η μπάρα διευθύνσεων του κινητού αλλάζει το ύψος του παραθύρου, όχι της πρώτης οθόνης (100svh): τότε δεν ξαναγυρίζεται τίποτα */
  var rs = 0; W.addEventListener('resize', function () { clearTimeout(rs); rs = setTimeout(function () { if (!on) return; if (!hero.offsetWidth) { stale = true; return; } if (Math.abs(hero.offsetWidth - w) < 2 && Math.abs(hero.offsetHeight - h) < 2) wake(); else start(); }, 180); });
  /* άλλη γλώσσα, άλλο μήκος στα λόγια: η φράση ξαναπέφτει στον νέο χώρο της */
  new MutationObserver(function () { if (!on) return; if (hero.offsetWidth) start(); else stale = true; }).observe(H, { attributes: true, attributeFilter: ['lang'] });
  new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen) wake(); else ahead(); }).observe(hero); D.addEventListener('visibilitychange', function () { if (!D.hidden) wake(); });
  function go() { if (on) return; on = true; start(); } if (D.fonts && D.fonts.ready) { D.fonts.ready.then(go); setTimeout(go, 1600); } else go();      /* περιμένει τα γράμματα του κειμένου, για να ξέρει πού τελειώνει */
  W.addEventListener('pageshow', function (e) { if (e.persisted) wake(); });
  W.BQFall = { again: start, _s: function () { return { shown: Math.round(shown), goal: Math.round(goal), auto: auto, end: Math.round((film.length - 1) * TICK), born: Math.round(born), done: done, live: live, drag: drag ? drag.b._i : -1, raf: !!raf, amp: +amp.toFixed(2), floor: floor, LH: +LH.toFixed(1), w: w, h: h, items: all.map(function (b) { return [Math.round(b.x), Math.round(b.y), +(b.a || 0).toFixed(3)]; }), free: all.filter(function (b) { return live && !b._g; }).length }; },
    _g: function () { return all.map(function (b) { return { d: b._G.d, k: b._k, c: b._c, x: b.x, y: b.y, a: b.a, out: !!b._out }; }); },
    _at: function (t) { shoot(1e9); shown = t; amp = 0; paint(0, 0); return { born: Math.round(born), end: (film.length - 1) * TICK, LH: Math.round(LH), floor: floor }; } };
})();
