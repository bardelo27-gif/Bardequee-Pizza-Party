/* Bardeque · bq-puzzle.js: ΔΟΚΙΜΗ, ανοίγει μόνο με bardeque.gr/?puzzle, στη θέση των γραμμάτων της πρώτης οθόνης
   Πρώτη φάση: τα κομμάτια πέφτουν μόνα τους και στοιβάζονται. Δεύτερη φάση: ο επισκέπτης τα σέρνει στη θέση τους και φτιάχνει την εικόνα:
   το λογότυπο και δίπλα «Pizza is Passione». Το πλαίσιο έχει το πλάτος του χώρου όπου έπεφταν τα γράμματα.
   Όσο είναι στον σωρό, τα κομμάτια είναι λίγο πιο μικρά για να χωράνε· μόλις πιάσεις ένα, ισιώνει και παίρνει το κανονικό του μέγεθος. Κοντά στη θέση του κουμπώνει μόνο του.
   Φυσική: Matter.js (MIT). Όλα ζωγραφίζονται σε ένα canvas. Όταν δεν κινείται τίποτα, σταματά. Με «μείωση κίνησης» τα κομμάτια είναι ήδη πεσμένα. */
(function () {
  'use strict';
  var W = window, D = document, H = D.documentElement; if (!H.classList.contains('pz-run')) return;
  if (!W.Matter && D.readyState === 'loading') { D.addEventListener('DOMContentLoaded', boot); return; } boot();
  function boot() {
  var M = W.Matter, cv = D.getElementById('fall'), hero = cv && cv.parentNode; if (!cv || !M || !W.Path2D) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, g = cv.getContext('2d');
  var CREAM = '#f6ecd6', INK = '#14100c', BG = '#0b0a08', COLS = 5, ROWS = 3, N = COLS * ROWS, STEP = 1000 / 120, TAU = Math.PI * 2;
  /* οι λέξεις: [πλάτος, σχήμα], κεφαλαίο = 100 μονάδες, y = 0 στη γραμμή βάσης · Γραμματοσειρά: Host Grotesk 800, SIL Open Font License */
  var WORD = [[318.3,"M0 0V-100H38.2Q50.3-100 58.2-95.9Q66.2-91.9 70.1-84.8Q74-77.7 74-68.9Q74-60.7 70.2-53.6Q66.4-46.6 58.5-42.2Q50.6-37.9 38.2-37.9H20V0ZM20-54H36.9Q45.7-54 49.7-58Q53.7-62 53.7-68.9Q53.7-75.9 49.7-79.8Q45.7-83.7 36.9-83.7H20ZM82.6 0V-70.9H102.6V0ZM83.5-82.1V-100.7H102.1V-82.1ZM111.2 0V-16L146.5-54.3H111.7V-70.9H169.4V-54.9L133.5-16.6H170.1V0ZM177.6 0V-16L212.9-54.3H178.1V-70.9H235.8V-54.9L199.9-16.6H236.5V0ZM270.5 1.7Q262.6 1.7 256.9-1.1Q251.2-4 248.1-8.9Q245-13.7 245-19.6Q245-30.6 253-36.6Q260.9-42.7 273.7-42.7Q279.9-42.7 284.2-41.9Q288.6-41 291.3-40.1V-43.6Q291.3-50.6 287.2-53.7Q283.2-56.9 276.9-56.9Q272.6-56.9 269.2-55.1Q265.7-53.4 264.7-48.9H246Q246.9-56.4 251.1-61.7Q255.3-67 262-69.8Q268.7-72.6 276.9-72.6Q292.9-72.6 302.1-65.1Q311.3-57.6 311.3-43.6V-28.9Q311.3-23.4 312-20.8Q312.6-18.1 314-17.4Q315.5-16.7 317.7-16.7H318.3V0H313.9Q306.2 0 301-1.9Q295.9-3.9 293.5-9.4Q289.7-4.6 283.9-1.4Q278 1.7 270.5 1.7ZM275.2-13.4Q279.3-13.4 282.2-15.2Q285.2-17 287.2-20.2Q289.2-23.4 290.2-27.4Q287.3-28.3 283.5-29.1Q279.7-29.9 275.9-29.9Q271.5-29.9 268.3-27.6Q265.2-25.4 265.2-21.3Q265.2-17.9 267.9-15.6Q270.6-13.4 275.2-13.4Z"],[91.8,"M0 0V-70.9H20V0ZM0.9-82.1V-100.7H19.5V-82.1ZM60.6 1.7Q46.3 1.7 37.2-5Q28.1-11.7 26.9-22.6H47.3Q48.3-18.4 52.2-15.9Q56.1-13.4 61.3-13.4Q67.2-13.4 70.3-15.5Q73.3-17.6 73.3-20.6Q73.3-23 71.1-24.5Q68.8-26 63.2-26.6Q61.2-26.9 57.7-27.4Q54.2-28 52.1-28.4Q46.1-29.6 41.1-32.2Q36.2-34.9 33.3-39.2Q30.5-43.6 30.5-49.9Q30.5-59.4 37.6-66Q44.8-72.6 58.6-72.6Q72.6-72.6 80.7-66.4Q88.8-60.3 89.8-49.4H70.5Q70.1-53.3 66.6-55.3Q63.2-57.3 58.8-57.3Q53.3-57.3 50.6-55.4Q47.9-53.6 47.9-50.9Q47.9-46.4 56.8-44.9Q58.1-44.7 60.4-44.4Q62.8-44 65.3-43.6Q67.8-43.3 69.2-43Q73.5-42.4 77.6-41.1Q81.6-39.7 84.8-37.4Q88.1-35.1 89.9-31.4Q91.8-27.7 91.8-22.3Q91.8-15.1 88.2-9.7Q84.6-4.3 77.7-1.3Q70.8 1.7 60.6 1.7Z"],[568.7,"M0 0V-100H38.2Q50.3-100 58.2-95.9Q66.2-91.9 70.1-84.8Q74-77.7 74-68.9Q74-60.7 70.2-53.6Q66.4-46.6 58.5-42.2Q50.6-37.9 38.2-37.9H20V0ZM20-54H36.9Q45.7-54 49.7-58Q53.7-62 53.7-68.9Q53.7-75.9 49.7-79.8Q45.7-83.7 36.9-83.7H20ZM107.4 1.7Q99.5 1.7 93.8-1.1Q88.1-4 85-8.9Q81.9-13.7 81.9-19.6Q81.9-30.6 89.9-36.6Q97.8-42.7 110.6-42.7Q116.8-42.7 121.1-41.9Q125.5-41 128.2-40.1V-43.6Q128.2-50.6 124.1-53.7Q120.1-56.9 113.8-56.9Q109.5-56.9 106.1-55.1Q102.6-53.4 101.6-48.9H82.9Q83.8-56.4 88-61.7Q92.2-67 98.9-69.8Q105.6-72.6 113.8-72.6Q129.8-72.6 139-65.1Q148.2-57.6 148.2-43.6V-28.9Q148.2-23.4 148.9-20.8Q149.5-18.1 150.9-17.4Q152.4-16.7 154.6-16.7H155.2V0H150.8Q143.1 0 137.9-1.9Q132.8-3.9 130.4-9.4Q126.6-4.6 120.8-1.4Q114.9 1.7 107.4 1.7ZM112.1-13.4Q116.2-13.4 119.1-15.2Q122.1-17 124.1-20.2Q126.1-23.4 127.1-27.4Q124.2-28.3 120.4-29.1Q116.6-29.9 112.8-29.9Q108.4-29.9 105.2-27.6Q102.1-25.4 102.1-21.3Q102.1-17.9 104.8-15.6Q107.5-13.4 112.1-13.4ZM192.1 1.7Q177.8 1.7 168.7-5Q159.6-11.7 158.4-22.6H178.8Q179.8-18.4 183.7-15.9Q187.6-13.4 192.8-13.4Q198.7-13.4 201.8-15.5Q204.8-17.6 204.8-20.6Q204.8-23 202.6-24.5Q200.3-26 194.7-26.6Q192.7-26.9 189.2-27.4Q185.7-28 183.6-28.4Q177.6-29.6 172.6-32.2Q167.7-34.9 164.8-39.2Q162-43.6 162-49.9Q162-59.4 169.1-66Q176.3-72.6 190.1-72.6Q204.1-72.6 212.2-66.4Q220.3-60.3 221.3-49.4H202Q201.6-53.3 198.1-55.3Q194.7-57.3 190.3-57.3Q184.8-57.3 182.1-55.4Q179.4-53.6 179.4-50.9Q179.4-46.4 188.3-44.9Q189.6-44.7 191.9-44.4Q194.3-44 196.8-43.6Q199.3-43.3 200.7-43Q205-42.4 209.1-41.1Q213.1-39.7 216.3-37.4Q219.6-35.1 221.4-31.4Q223.3-27.7 223.3-22.3Q223.3-15.1 219.7-9.7Q216.1-4.3 209.2-1.3Q202.3 1.7 192.1 1.7ZM262.9 1.7Q248.6 1.7 239.5-5Q230.4-11.7 229.2-22.6H249.6Q250.6-18.4 254.5-15.9Q258.4-13.4 263.6-13.4Q269.5-13.4 272.6-15.5Q275.6-17.6 275.6-20.6Q275.6-23 273.4-24.5Q271.1-26 265.5-26.6Q263.5-26.9 260-27.4Q256.5-28 254.4-28.4Q248.4-29.6 243.4-32.2Q238.5-34.9 235.6-39.2Q232.8-43.6 232.8-49.9Q232.8-59.4 239.9-66Q247.1-72.6 260.9-72.6Q274.9-72.6 283-66.4Q291.1-60.3 292.1-49.4H272.8Q272.4-53.3 268.9-55.3Q265.5-57.3 261.1-57.3Q255.6-57.3 252.9-55.4Q250.2-53.6 250.2-50.9Q250.2-46.4 259.1-44.9Q260.4-44.7 262.7-44.4Q265.1-44 267.6-43.6Q270.1-43.3 271.5-43Q275.8-42.4 279.9-41.1Q283.9-39.7 287.1-37.4Q290.4-35.1 292.2-31.4Q294.1-27.7 294.1-22.3Q294.1-15.1 290.5-9.7Q286.9-4.3 280-1.3Q273.1 1.7 262.9 1.7ZM303.3 0V-70.9H323.3V0ZM304.2-82.1V-100.7H322.8V-82.1ZM370.1 1.7Q359.4 1.7 350.8-3Q342.1-7.7 337.1-16.1Q332-24.6 332-35.4Q332-46.4 337.1-54.8Q342.1-63.1 350.9-67.9Q359.6-72.6 370.1-72.6Q380.9-72.6 389.5-67.9Q398.1-63.1 403.2-54.8Q408.3-46.4 408.3-35.4Q408.3-24.6 403.2-16.1Q398.1-7.7 389.5-3Q380.9 1.7 370.1 1.7ZM370.1-15.6Q375-15.6 379-17.8Q383-20 385.4-24.4Q387.7-28.9 387.7-35.4Q387.7-42 385.3-46.4Q382.9-50.9 378.9-53.1Q375-55.3 370.3-55.3Q365.4-55.3 361.4-53.1Q357.4-50.9 355-46.5Q352.6-42.1 352.6-35.4Q352.6-28.9 354.9-24.4Q357.3-20 361.3-17.8Q365.3-15.6 370.1-15.6ZM415.9 0V-70.9H435.9V-60.4Q439.4-66 445.3-69.3Q451.2-72.6 459.2-72.6Q472.7-72.6 479.8-64.1Q486.9-55.6 486.9-39.6V0H466.9V-37.7Q466.9-46.4 463.4-51.1Q459.9-55.7 452.4-55.7Q445.2-55.7 440.6-50.6Q435.9-45.6 435.9-36.6V0ZM532.7 1.7Q521.7 1.7 513.3-2.9Q504.8-7.6 500.1-15.8Q495.4-24 495.4-34.7Q495.4-45.7 500-54.3Q504.7-62.9 513.1-67.7Q521.5-72.6 532.7-72.6Q543.3-72.6 551.4-68Q559.5-63.4 564.1-55.5Q568.7-47.6 568.7-37.4Q568.7-36 568.7-34.2Q568.7-32.4 568.4-30.6H509.7V-42.6H548.4Q548-48.9 543.6-52.6Q539.3-56.4 532.8-56.4Q528-56.4 523.9-54.3Q519.8-52.1 517.5-47.8Q515.1-43.4 515.1-36.7V-32.6Q515.1-27.1 517.3-23.1Q519.5-19 523.5-16.8Q527.4-14.6 532.5-14.6Q537.5-14.6 541-16.8Q544.4-19 546.3-22.6H566.7Q564.7-15.7 559.9-10.2Q555.1-4.7 548.2-1.5Q541.3 1.7 532.7 1.7Z"]].map(function (a) { return [a[0], a[1], new Path2D(a[1])]; });
  var w = 0, h = 0, dpr = 1, floor = 0, Z = null, B = null, cw = 0, ch = 0, U = 0, S0 = .7, T = 0, phone = false;
  var P = [], order = [], pic = null, ghost = null, eng = null, raf = 0, last = 0, acc = 0, seen = true, drag = null, sparks = [], left = N, fin = -1, bornAt = 0, clock = 0, on = false, logo = null, lastHit = 0, tried = false;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function sheet(a, b) { var c = D.createElement('canvas'); c.width = Math.max(1, Math.ceil(a * dpr)); c.height = Math.max(1, Math.ceil(b * dpr)); var x = c.getContext('2d'); x.scale(dpr, dpr); return x; }

  /* ---- μεγέθη: το πλαίσιο πιάνει τον χώρο όπου έπεφταν τα γράμματα ---- */
  function topOf(e) { var y = 0; while (e && e !== hero) { y += e.offsetTop; e = e.offsetParent; } return y; }
  function botOf(e) { return topOf(e) + e.offsetHeight; }
  function rightOf(list) { var m = 0; list.forEach(function (q) { var e = hero.querySelector(q); if (!e || !e.offsetHeight) return; var a = D.createRange(); a.selectNodeContents(e); m = Math.max(m, a.getBoundingClientRect().right); }); return m - hero.getBoundingClientRect().left; }
  function measure() {
    var r = hero.getBoundingClientRect(), cta = hero.querySelector('.hero-cta'), ls = hero.querySelector('.hf-links'), tx = hero.querySelector('.hero-in > p'), tools = D.querySelector('.nav-tools');
    if (ls && !ls.offsetHeight) ls = null; if (!tx.offsetHeight) tx = hero.querySelector('h1');
    w = r.width; h = r.height; phone = w <= 760; floor = phone ? topOf(cta) : h; dpr = Math.min(2, W.devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    var tall = phone || h > w, x0, x1, y0;
    if (tall) { x0 = phone ? 16 : 40; x1 = w - x0; y0 = botOf(ls || (phone ? tx : cta)) + (phone ? 12 : 34); }
    else { x0 = Math.max(w * .36, Math.min(rightOf(['.hero-in > p', '.hero-cta']) + (h < 480 ? 26 : 44), w * (h < 480 ? .62 : .5))); x1 = w - (h < 480 ? 24 : 40); y0 = h < 480 ? 74 : tools ? Math.round(tools.getBoundingClientRect().bottom - r.top) + 18 : 84; }
    /* εικόνα: λογότυπο αριστερά, φράση δεξιά. Όσο πιο πλατιά γίνεται, και ψηλή όσο χωράει */
    var bw = x1 - x0, bh = clamp(floor - y0 - 14, bw / 2.1, bw / 1.72); if (bh > floor - y0 - 14) { bh = floor - y0 - 14; bw = bh * 2.1; }
    B = { x: tall ? (w - bw) / 2 : x1 - bw, y: y0, w: bw, h: bh }; cw = bw / COLS; ch = bh / ROWS; U = Math.min(cw, ch); T = U * .1;
    Z = tall ? { x0: 0, x1: w, y0: y0, fade: true } : { x0: B.x - 34, x1: w, y0: 0, fade: false };
    /* πόσο μικρά στον σωρό: να πιάνει περίπου τα 2/5 του χώρου */
    S0 = clamp(Math.sqrt(.42 * (floor - y0) * (Z.x1 - Z.x0) * .72 / (bw * bh)), phone ? .64 : .52, .84);
  }

  /* ---- η εικόνα ---- */
  function word(x, k, left, base, scale) { x.save(); x.translate(left, base); x.scale(scale / 100, scale / 100); x.fill(k); x.restore(); }
  function print(x, color, img) {      /* ό,τι είναι τυπωμένο πάνω στο παζλ */
    var bw = B.w, bh = B.h, d = Math.min(bw * .405, bh * .84), m = Math.max((bh - d) / 2, bw * .035), tl = m + d + bw * .05, tw = bw - tl - m, p1 = tw / WORD[0][0] * 100, p3 = tw / WORD[2][0] * 100, p2 = p3 * .92, gap = bh * .085, all = p1 + p2 + p3 + gap * 2;
    if (all > bh - m * 1.3) { var f = (bh - m * 1.3) / all; tl += tw * (1 - f) / 2; tw *= f; p1 *= f; p2 *= f; p3 *= f; gap *= f; all *= f; }
    var y = (bh - all) / 2, iw = WORD[1][0] * p2 / 100, ix = tl + (tw - iw) / 2, by = y + p1 + gap + p2 * .64, bt = p2 * .16, bg = p2 * .34;
    if (img) x.drawImage(img, m, (bh - d) / 2, d, d); x.fillStyle = color;
    word(x, WORD[0][2], tl, y + p1, p1); word(x, WORD[1][2], ix, y + p1 + gap + p2, p2); word(x, WORD[2][2], tl, y + all, p3);
    x.fillRect(tl, by - bt / 2, ix - bg - tl, bt); x.fillRect(ix + iw + bg, by - bt / 2, tl + tw - ix - iw - bg, bt);      /* — is — */
  }
  function tint(img, color) { var c = D.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; var x = c.getContext('2d'); x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height); return c; }

  /* ---- το κόψιμο: κάθε κοινή πλευρά είναι μία καμπύλη με γλωσσίδι, και τη μοιράζονται τα δύο κομμάτια ---- */
  var seed = 11; function rnd() { seed = (seed + 0x6D2B79F5) | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  function side(ax, ay, bx, by, s) {
    if (!s) return [[ax, ay], [bx, by]];
    var n = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / n, uy = (by - ay) / n, nx = -uy * s, ny = ux * s, j = function (k) { return (rnd() - .5) * 2 * k * U; }, m = n / 2 + j(.035), c = j(.018), d = j(.02);
    var q = function (a, b) { return [ax + ux * a + nx * b, ay + uy * a + ny * b]; };
    return [q(0, 0), q(n * .2, j(.03)), q(m + d, -T + c), q(m - T, T + c), q(m - 2 * T - d, 3 * T + c), q(m + 2 * T - d, 3 * T + c), q(m + T, T + c), q(m + d, -T + c), q(n * .8, j(.03)), q(n, 0)];
  }
  function trace(p, e, back, ox, oy) { var q = back ? e.slice().reverse() : e, i; if (q.length === 2) { p.lineTo(q[1][0] - ox, q[1][1] - oy); return; } for (i = 1; i < 10; i += 3) p.bezierCurveTo(q[i][0] - ox, q[i][1] - oy, q[i + 1][0] - ox, q[i + 1][1] - oy, q[i + 2][0] - ox, q[i + 2][1] - oy); }
  function cut() {
    seed = 11; var X = [], Y = [], r, c, s; P = [];
    for (r = 0; r <= ROWS; r++) { X.push([]); for (c = 0; c < COLS; c++) { s = r && r < ROWS ? (rnd() < .5 ? -1 : 1) : 0; X[r].push({ s: s, e: side(c * cw, r * ch, (c + 1) * cw, r * ch, s) }); } }
    for (r = 0; r < ROWS; r++) { Y.push([]); for (c = 0; c <= COLS; c++) { s = c && c < COLS ? (rnd() < .5 ? -1 : 1) : 0; Y[r].push({ s: s, e: side(c * cw, r * ch, c * cw, (r + 1) * ch, s) }); } }
    for (r = 0; r < ROWS; r++) for (c = 0; c < COLS; c++) {
      var ox = (c + .5) * cw, oy = (r + .5) * ch, p = new Path2D(); p.moveTo(-cw / 2, -ch / 2);
      trace(p, X[r][c].e, false, ox, oy); trace(p, Y[r][c + 1].e, false, ox, oy); trace(p, X[r + 1][c].e, true, ox, oy); trace(p, Y[r][c].e, true, ox, oy); p.closePath();
      /* γλωσσίδια που βγαίνουν από αυτό το κομμάτι: πάνω, δεξιά, κάτω, αριστερά */
      var k = 1.45 * T, tabs = []; if (X[r][c].s < 0) tabs.push([0, -ch / 2 - k]); if (Y[r][c + 1].s < 0) tabs.push([cw / 2 + k, 0]); if (X[r + 1][c].s > 0) tabs.push([0, ch / 2 + k]); if (Y[r][c].s > 0) tabs.push([-cw / 2 - k, 0]);
      P.push({ i: r * COLS + c, path: p, tabs: tabs, hx: B.x + ox, hy: B.y + oy, bx: ox, by: oy, x: 0, y: 0, a: 0, s: S0, v: 0, mode: 'wait', b: null, glow: 0 });
    }
    var all = new Path2D(); X.concat(Y).forEach(function (row) { row.forEach(function (o) { if (!o.s) return; all.moveTo(o.e[0][0], o.e[0][1]); trace(all, o.e, false, 0, 0); }); }); return all;
  }
  function sprite(p) {
    var pad = Math.ceil(3 * T) + 4, x = sheet(cw + pad * 2, ch + pad * 2); x.translate(pad + cw / 2, pad + ch / 2);
    x.save(); x.clip(p.path); x.drawImage(pic.canvas, -p.bx, -p.by, pic.canvas.width / dpr, pic.canvas.height / dpr);
    var e = Math.max(.8, U * .009); x.lineWidth = e * 2.2; x.translate(e, e); x.strokeStyle = 'rgba(255,255,255,.7)'; x.stroke(p.path); x.translate(-2 * e, -2 * e); x.strokeStyle = 'rgba(70,46,16,.34)'; x.stroke(p.path); x.restore();      /* λίγος όγκος: φως πάνω αριστερά, σκιά κάτω δεξιά */
    x.lineWidth = Math.max(1, U * .008); x.strokeStyle = BG; x.stroke(p.path); p.img = x.canvas; p.pad = pad;
  }
  function draw() {
    pic = sheet(B.w, B.h); pic.fillStyle = CREAM; pic.fillRect(0, 0, B.w + 1, B.h + 1); print(pic, INK, logo && tint(logo, INK));
    var seams = cut(); P.forEach(sprite);
    ghost = sheet(B.w + 4, B.h + 4); ghost.translate(2, 2); ghost.fillStyle = 'rgba(246,236,214,.035)'; ghost.fillRect(0, 0, B.w, B.h); ghost.save(); ghost.globalAlpha = .13; print(ghost, CREAM, logo && tint(logo, CREAM)); ghost.restore();
    ghost.strokeStyle = 'rgba(246,236,214,.17)'; ghost.lineWidth = 1; ghost.stroke(seams); ghost.strokeStyle = 'rgba(246,236,214,.32)'; ghost.strokeRect(0, 0, B.w, B.h);
  }

  /* ---- σώματα ---- */
  function body(p) {
    var parts = [M.Bodies.rectangle(0, 0, cw * S0, ch * S0)]; p.tabs.forEach(function (t) { parts.push(M.Bodies.circle(t[0] * S0, t[1] * S0, 1.2 * T * S0, {}, 10)); });
    var b = M.Body.create({ parts: parts, restitution: .04, friction: .55, frictionStatic: .9, frictionAir: .018, slop: .4, sleepThreshold: 60 }); p.c = { x: b.position.x, y: b.position.y }; p.b = b; b.plugin.p = p;
  }
  function put(p, x, y, a, vx, vy, va) { var c = Math.cos(a), s = Math.sin(a), b = p.b; M.Sleeping.set(b, false); M.Body.setPosition(b, { x: x + c * p.c.x - s * p.c.y, y: y + s * p.c.x + c * p.c.y }); M.Body.setAngle(b, a); M.Body.setVelocity(b, { x: vx, y: vy }); M.Body.setAngularVelocity(b, va); p.mode = 'loose'; p.x = x; p.y = y; p.a = a; M.Composite.add(eng.world, b); mark(p); }
  function mark(p) { p._x = p.b.position.x; p._y = p.b.position.y; p._a = p.b.angle; }
  function awake() { P.forEach(function (p) { if (p.mode === 'loose') M.Sleeping.set(p.b, false); }); }
  function build(keep) {
    var was = keep && P.length ? P.map(function (p) { return p.mode === 'home'; }) : null; measure(); draw(); sparks = []; drag = null; acc = clock = 0; fin = -1; tried = false;
    eng = M.Engine.create({ enableSleeping: true, positionIterations: 10, velocityIterations: 8 }); eng.gravity.scale = .00115 + U * S0 * 5e-6;
    var st = { isStatic: true, friction: .7, frictionStatic: 1 }, hh = h + 9000;
    M.Composite.add(eng.world, [M.Bodies.rectangle(w / 2, floor + 400, w + 6000, 800, st), M.Bodies.rectangle(Z.x0 - 400, h - hh / 2, 800, hh, st), M.Bodies.rectangle(Z.x1 + 400, h - hh / 2, 800, hh, st)]); M.Events.on(eng, 'collisionStart', hit);
    left = N; order = P.slice().sort(function () { return Math.random() - .5; }); P.forEach(body);
    if (was) P.forEach(function (p, i) { if (was[i]) { p.mode = 'home'; p.x = p.hx; p.y = p.hy; p.a = 0; p.s = 1; left--; } });
    /* πώς πέφτουν: ένα ένα, σε πέντε διαδρομές, με τη σειρά ανακατεμένη */
    var lanes = [0, 1, 2, 3, 4], span = (Z.x1 - Z.x0) - cw * S0 * 1.5, t = calm ? 0 : 260; order.forEach(function (p, i) { if (p.mode === 'home') return; if (i % 5 === 0) lanes.sort(function () { return Math.random() - .5; }); p.t = t; t += 95 + Math.random() * 60; p.sx = Z.x0 + cw * S0 * .75 + span * (lanes[i % 5] + .5 + (Math.random() - .5) * .5) / 5; p.sy = Z.y0 - ch * S0 * (Z.fade ? .75 : .95) - (calm ? i * ch * S0 : 0); p.v = Z.fade ? 0 : 1; });
    if (calm) { for (var i = 0; i < 1400; i++) step(); P.forEach(function (p) { p.v = 1; sync(p, 1); }); }
    ui();
  }
  function hit(ev) { ev.pairs.forEach(function (q) { var a = M.Body.getVelocity(q.bodyA.parent), b = M.Body.getVelocity(q.bodyB.parent), n = q.collision.normal, v = Math.abs((a.x - b.x) * n.x + (a.y - b.y) * n.y), s = q.collision.supports[0]; if (v < 7.5 || !s || clock - lastHit < 60 || calm) return; lastHit = clock; burst(s.x, s.y, Math.min(9, 1 + v * .4), Math.min(1.1, .4 + v * .035)); }); }
  function burst(x, y, n, k) { for (var i = 0; i < n && sparks.length < 150; i++) { var a = -Math.PI * (.08 + Math.random() * .84), v = (2 + Math.random() * 6.5) * k; sparks.push({ x: x, y: y, u: Math.cos(a) * v * 1.25, v: Math.sin(a) * v, t: 0, m: 360 + Math.random() * 560, s: .8 + Math.random() * 1.5 }); } }
  function step() {
    clock += STEP; P.forEach(function (p) { if (p.mode === 'loose') mark(p); if (p.mode === 'wait' && p.t <= clock) put(p, p.sx, p.sy, (Math.random() - .5) * 1.7, (Math.random() - .5) * 1.2, 5, (Math.random() - .5) * .05); });
    M.Engine.update(eng, STEP);
    P.forEach(function (p) { if (p.mode === 'loose' && (p.b.position.y > floor + 80 || p.b.position.x < Z.x0 - cw || p.b.position.x > Z.x1 + cw)) { M.Composite.remove(eng.world, p.b); put(p, clamp(p.x, Z.x0 + cw, Z.x1 - cw), Z.y0 - ch, 0, 0, 4, 0); } });
  }
  function sync(p, t) { var a = p._a + (p.b.angle - p._a) * t, c = Math.cos(a), s = Math.sin(a); p.a = a; p.x = p._x + (p.b.position.x - p._x) * t - (c * p.c.x - s * p.c.y); p.y = p._y + (p.b.position.y - p._y) * t - (s * p.c.x + c * p.c.y); }

  /* ---- ζωγραφική ---- */
  function piece(p, k) { g.save(); g.globalAlpha *= k; g.translate(p.x, p.y); g.rotate(p.a); g.scale(p.s, p.s); g.drawImage(p.img, -cw / 2 - p.pad, -ch / 2 - p.pad, p.img.width / dpr, p.img.height / dpr); if (p.glow > 0) { g.globalAlpha = p.glow * .75; g.fillStyle = '#fff'; g.fill(p.path); } g.restore(); }
  function paint(dt) {
    var i, p, k = dt / 16.67; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); g.globalAlpha = 1;
    if (fin < 700) g.drawImage(ghost.canvas, B.x - 2, B.y - 2, B.w + 4, B.h + 4);
    if (drag && drag.near) { g.save(); g.translate(drag.p.hx, drag.p.hy); g.fillStyle = 'rgba(246,236,214,.16)'; g.fill(drag.p.path); g.restore(); }
    P.forEach(function (o) { if (o.mode === 'home') piece(o, fin < 0 ? .86 : .86 + .14 * ease(fin / 320)); });      /* όσα μπήκαν είναι λίγο πιο ήσυχα από τον σωρό· στο τέλος φωτίζουν όλα μαζί */
    if (fin >= 0) finale();
    g.save(); g.beginPath(); g.rect(0, 0, w, floor); g.clip();
    for (i = 0; i < order.length; i++) { p = order[i]; if (p.mode !== 'loose') continue; piece(p, p.v); }
    g.restore();
    P.forEach(function (o) { if (o.mode !== 'held' && o.mode !== 'fly') return; var q = o.mode === 'held' ? 1 : .4; g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 26 * dpr * q; g.shadowOffsetY = 14 * dpr * q; piece(o, 1); g.restore(); });
    if (sparks.length) { g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (i = 0; i < sparks.length; i++) { var s = sparks[i]; s.t += dt; if (s.t > s.m) { sparks.splice(i--, 1); continue; } s.v += .22 * k; s.x += s.u * k; s.y += s.v * k; s.u *= .985; if (s.y > floor - 1 && s.v > 0) { s.y = floor - 1; s.v *= -.35; } var l = 1 - s.t / s.m; g.globalAlpha = l; g.strokeStyle = l > .7 ? '#fff0c4' : l > .38 ? '#ffb64e' : '#e4551f'; g.lineWidth = s.s; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - s.u * 1.5, s.y - s.v * 1.5); g.stroke(); } g.restore(); }
  }
  /* τελείωσε: οι ραφές σβήνουν, περνά ένα φως από πάνω */
  function finale() {
    var a = ease((fin - 160) / 620), q = (fin - 420) / 1100; if (a > 0) { g.globalAlpha = a; g.drawImage(pic.canvas, B.x, B.y, B.w, B.h); g.globalAlpha = 1; }
    if (q > 0 && q < 1) { var m = B.x - B.w * .35 + B.w * 1.7 * ease(q), l = g.createLinearGradient(m - B.w * .16, B.y, m + B.w * .16, B.y + B.w * .1); l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(.5, 'rgba(255,255,255,.85)'); l.addColorStop(1, 'rgba(255,255,255,0)'); g.save(); g.beginPath(); g.rect(B.x, B.y, B.w, B.h); g.clip(); g.fillStyle = l; g.fillRect(B.x, B.y, B.w, B.h); g.restore(); }
  }

  /* ---- καρέ ---- */
  function frame(now) {
    raf = 0; if (!seen || D.hidden) { last = 0; return; }
    var dt = last ? Math.min(40, now - last) : 16, busy = false; last = now; acc += dt; while (acc >= STEP) { step(); acc -= STEP; }
    P.forEach(function (p) {
      if (p.mode === 'wait') { busy = true; return; } if (p.glow > 0) { p.glow = Math.max(0, p.glow - dt / 420); busy = true; }
      if (p.mode === 'loose') { sync(p, acc / STEP); var k = 1 - Math.exp(-dt / 90); p.s += (S0 - p.s) * k; if (Math.abs(S0 - p.s) < .002) p.s = S0; else busy = true; if (p.v < 1) p.v = p.y > Z.y0 + ch * S0 * .1 ? Math.min(1, p.v + dt / 220) : 0; if (!p.b.isSleeping || p.v < 1) busy = true; }
      else if (p.mode === 'held') { busy = true; hold(p, dt); }
      else if (p.mode === 'fly') { busy = true; var f = 1 - Math.exp(-dt / 52); p.x += (p.hx - p.x) * f; p.y += (p.hy - p.y) * f; p.a += (p.a0 - p.a) * f; p.s += (1 - p.s) * f; if (Math.hypot(p.hx - p.x, p.hy - p.y) < .6 && Math.abs(1 - p.s) < .006) lock(p); }
    });
    if (fin >= 0) { fin += dt; if (fin < 1700) busy = true; }
    paint(dt); if (busy || sparks.length) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && P.length) raf = requestAnimationFrame(frame); }

  /* ---- χέρι ---- */
  function level(a) { return Math.round(a / TAU) * TAU; }
  function hold(p, dt) {
    var f = 1 - Math.exp(-dt / 46), r = 1 - Math.exp(-dt / 80); p.a += (p.a0 - p.a) * r; p.s += ((calm ? 1 : 1.03) - p.s) * r; drag.up += ((drag.touch ? 38 : 0) - drag.up) * r;
    /* το σημείο που έπιασες μένει κάτω από το χέρι όσο το κομμάτι ισιώνει και μεγαλώνει· στην αφή ανεβαίνει λίγο, για να μην το κρύβει το δάχτυλο */
    var c = Math.cos(p.a), s = Math.sin(p.a), x = drag.x - (c * drag.qx - s * drag.qy) * p.s, y = drag.y - drag.up - (s * drag.qx + c * drag.qy) * p.s, d = Math.hypot(p.hx - x, p.hy - y), m = ease((.55 * U - d) / (.4 * U)) * .85; drag.near = d < .55 * U;
    x += (p.hx - x) * m; y += (p.hy - y) * m; p.x += (x - p.x) * f; p.y += (y - p.y) * f;      /* κοντά στη θέση του το τραβάει, σαν μαγνήτης */
  }
  function lock(p) { p.mode = 'home'; p.x = p.hx; p.y = p.hy; p.a = 0; p.s = 1; p.glow = calm ? 0 : 1; left--; if (!calm) { burst(p.hx, p.hy + ch * .45, 9, .8); } if (!left) { fin = calm ? 1e6 : 0; if (!calm) for (var i = 0; i < 9; i++) burst(B.x + B.w * (i + .5) / 9, B.y + B.h, 9, 1.35); D.dispatchEvent(new CustomEvent('bq:track', { detail: 'puzzle_done' })); } ui(); }
  function at(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  function local(p, q) { var c = Math.cos(p.a), s = Math.sin(p.a), dx = (q.x - p.x) / p.s, dy = (q.y - p.y) / p.s; return { x: dx * c + dy * s, y: dy * c - dx * s }; }
  function under(q, touch) {
    var i, p, l, best = null, bd = touch ? 34 : 0; g.setTransform(1, 0, 0, 1, 0, 0);
    for (i = order.length - 1; i >= 0; i--) { p = order[i]; if (p.mode !== 'loose' || p.v < .5) continue; l = local(p, q); if (g.isPointInPath(p.path, l.x, l.y)) return p; var d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; best = p; } }
    return best;
  }
  cv.addEventListener('pointerdown', function (e) {
    if (e.button || drag) return; var q = at(e), touch = e.pointerType !== 'mouse', p = under(q, touch); if (!p) { if (!left && fin > 1500 && q.x > B.x && q.x < B.x + B.w && q.y > B.y && q.y < B.y + B.h) again(); return; }
    var l = local(p, q); M.Composite.remove(eng.world, p.b); awake(); p.mode = 'held'; p.a0 = level(p.a); order.splice(order.indexOf(p), 1); order.push(p); tried = true;
    drag = { p: p, id: e.pointerId, touch: touch, x: q.x, y: q.y, qx: clamp(l.x, -cw / 2, cw / 2), qy: clamp(l.y, -ch / 2, ch / 2), up: 0, near: false, vx: 0, vy: 0, t: performance.now() }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} cv.classList.add('hold'); ui(); wake();
  });
  cv.addEventListener('touchstart', function (e) { if (drag && e.cancelable) e.preventDefault(); }, { passive: false });      /* πάνω σε κομμάτι το δάχτυλο σέρνει το κομμάτι· οπουδήποτε αλλού κυλά η σελίδα */
  cv.addEventListener('pointermove', function (e) {
    var q = at(e); if (!drag) { if (e.pointerType === 'mouse') cv.classList.toggle('over', !!under(q)); return; } if (e.pointerId !== drag.id) return;
    var t = performance.now(), dt = Math.max(4, t - drag.t), k = Math.min(1, dt / 50); drag.vx += ((q.x - drag.x) / dt * 16.67 - drag.vx) * k; drag.vy += ((q.y - drag.y) / dt * 16.67 - drag.vy) * k; drag.x = q.x; drag.y = q.y; drag.t = t; wake();
  });
  function drop(e) {
    if (!drag || e.pointerId !== drag.id) return; var d = drag, p = d.p, still = performance.now() - d.t > 90; drag = null; cv.classList.remove('hold'); var x = d.x - d.qx, y = d.y - d.up - d.qy;
    if (e.type === 'pointerup' && Math.min(Math.hypot(p.hx - x, p.hy - y), Math.hypot(p.hx - p.x, p.hy - p.y)) < .55 * U) p.mode = 'fly';
    else { awake(); put(p, clamp(p.x, Z.x0 + cw * S0 * .6, Z.x1 - cw * S0 * .6), Math.min(p.y, floor - ch * S0 * .6), p.a, still ? 0 : clamp(d.vx, -18, 18), still ? 0 : clamp(d.vy, -18, 18), (Math.random() - .5) * .05); }
    wake();
  }
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { cv.addEventListener(n, drop); });

  /* ---- ξανά από την αρχή: η εικόνα σπάει και τα κομμάτια πέφτουν από τη θέση τους ---- */
  function again() { if (left) return; fin = -1; left = N; order = P.slice().sort(function () { return Math.random() - .5; }); P.forEach(function (p) { p.v = 1; put(p, p.hx, p.hy, (Math.random() - .5) * .1, (Math.random() - .5) * 7, -2 - Math.random() * 6, (Math.random() - .5) * .09); }); ui(); wake(); }
  /* μικρό κείμενο πάνω από το πλαίσιο: στην αρχή η οδηγία, στο τέλος το «Ξανά». Στο κινητό μπαίνει στην άδεια θέση δίπλα στην τελευταία γραμμή της λίστας */
  var tip = D.createElement('p'), re = D.createElement('button'); tip.className = 'pz-tip'; re.className = 'pz-re lnk'; re.type = 'button'; re.addEventListener('click', again); hero.appendChild(tip); hero.appendChild(re);
  function ui() {
    var en = /^en/.test(H.lang), ls = phone && hero.querySelectorAll('.hf-links a'), odd = ls && ls.length % 2 && ls[0].offsetHeight ? ls[1] : null; if (!B) return;
    tip.textContent = phone ? (en ? 'Build the puzzle' : 'Φτιάξε το παζλ') : en ? 'Drag the pieces into place' : 'Σύρε τα κομμάτια στη θέση τους'; re.textContent = en ? 'Again' : 'Ξανά';
    var x = odd ? odd.getBoundingClientRect().left - hero.getBoundingClientRect().left : B.x, y = odd ? topOf(ls[ls.length - 1]) + ls[0].offsetHeight / 2 : B.y - 22, flat = h < 480 && !phone;      /* y: το μέσο της γραμμής */
    if (flat) { x = hero.querySelector('.hero-cta').getBoundingClientRect().left - hero.getBoundingClientRect().left; y = botOf(hero.querySelector('.hero-cta')) + 36; }
    tip.style.left = re.style.left = x + 'px'; tip.style.top = y - 10 + 'px'; re.style.top = y - 17 + 'px'; tip.classList.toggle('on', !tried && left > 0 && (!phone || !!odd)); re.classList.toggle('on', !left);
  }
  new MutationObserver(function () { if (on && hero.offsetWidth) start(true); else ui(); }).observe(H, { attributes: true, attributeFilter: ['lang'] });      /* άλλο μήκος στα λόγια, άλλος χώρος για το παζλ */

  /* ---- ξεκίνημα, αλλαγή μεγέθους, επιστροφή στην αρχική ---- */
  function start(keep) { if (!hero.offsetWidth) return; build(keep); if (calm) paint(16); wake(); }
  var rs = 0; W.addEventListener('resize', function () { clearTimeout(rs); rs = setTimeout(function () { if (on && hero.offsetWidth && (Math.abs(hero.offsetWidth - w) > 2 || Math.abs(hero.offsetHeight - h) > 2)) start(true); else wake(); }, 200); });
  W.addEventListener('bq:page', function (e) { if (e.detail === 'home' && on) { if (!P.length || Math.abs(hero.offsetWidth - w) > 2 || Math.abs(hero.offsetHeight - h) > 2) start(true); else wake(); } });
  new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen) wake(); }).observe(hero); D.addEventListener('visibilitychange', function () { if (!D.hidden) wake(); });
  function go() { if (on) return; on = true; start(); }
  var im = new Image(), n = 2, ok = function () { if (!--n) go(); }; im.onload = function () { logo = im; ok(); }; im.onerror = ok; im.src = 'assets/logo-ivory.webp'; if (D.fonts && D.fonts.ready) D.fonts.ready.then(ok); else ok(); setTimeout(go, 2500);
  W.BQPuzzle = { again: again, _s: function () { return { left: left, fin: Math.round(fin), w: w, h: h, floor: floor, B: B, Z: Z, S0: +S0.toFixed(3), cw: Math.round(cw), ch: Math.round(ch), raf: !!raf, items: P.map(function (p) { return { i: p.i, m: p.mode, x: Math.round(p.x), y: Math.round(p.y), a: +p.a.toFixed(2), s: +p.s.toFixed(2), hx: Math.round(p.hx), hy: Math.round(p.hy) }; }) }; } };
  }
})();
