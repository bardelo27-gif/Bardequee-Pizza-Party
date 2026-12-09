/* Bardeque · ρεαλιστική πίτσα στο βήμα "Menu"
   Κάθε πίτσα "ζωγραφίζεται" σε canvas με ύψη (height map) και φωτισμό ανά pixel:
   ζύμη με leopard καψαλίσματα και σκιές, σάλτσα, mozzarella που λιώνει στο ψήσιμο, υλικά με σκιές και γυαλάδα.
   Ο υπολογισμός γίνεται σε Web Worker (για να μη "κολλάει" η σελίδα), με εναλλακτική στο κύριο νήμα.
   Δεν χρειάζεται φωτογραφίες ούτε βιβλιοθήκες. API: window.BQPizza.play(canvas, spec, opts) / .still(spec) / .cancel(canvas) */
(function () {
'use strict';
function ENGINE() {
'use strict';
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const mix3 = (A, B, t) => [mix(A[0], B[0], t), mix(A[1], B[1], t), mix(A[2], B[2], t)];
const rng = seed => { let s = (seed >>> 0) || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; };
const hashStr = str => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const mkCanvas = (w, h) => { w = Math.max(1, w | 0); h = Math.max(1, h | 0); if (typeof document === 'undefined') return new OffscreenCanvas(w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

/* ---------- θόρυβος: tileable fbm 256×256 ---------- */
const NSZ = 256, NM = 255;
let NZ = null;
function buildNoise() {
  NZ = new Float32Array(NSZ * NSZ);
  const r = rng(90210);
  let amp = 1, tot = 0;
  for (let o = 0; o < 6; o++) {
    const g = 4 << o, lat = new Float32Array(g * g), sc = g / NSZ;
    for (let i = 0; i < g * g; i++) lat[i] = r();
    for (let y = 0; y < NSZ; y++) {
      const fy = y * sc, iy = fy | 0, ty = fy - iy, sy = ty * ty * (3 - 2 * ty), y0 = (iy % g) * g, y1 = ((iy + 1) % g) * g;
      for (let x = 0; x < NSZ; x++) {
        const fx = x * sc, ix = fx | 0, tx = fx - ix, sx = tx * tx * (3 - 2 * tx), x0 = ix % g, x1 = (ix + 1) % g;
        const a = lat[y0 + x0], b = lat[y0 + x1], c = lat[y1 + x0], d = lat[y1 + x1], ab = a + (b - a) * sx;
        NZ[y * NSZ + x] += amp * (ab + (c + (d - c) * sx - ab) * sy);
      }
    }
    tot += amp; amp *= 0.55;
  }
  let mn = 1e9, mx = -1e9;
  for (let i = 0; i < NZ.length; i++) { const v = NZ[i] / tot; NZ[i] = v; if (v < mn) mn = v; if (v > mx) mx = v; }
  for (let i = 0; i < NZ.length; i++) NZ[i] = (NZ[i] - mn) / (mx - mn);
}
function nz(x, y) {
  const fx = Math.floor(x), fy = Math.floor(y), tx = x - fx, ty = y - fy;
  const x0 = fx & NM, x1 = (fx + 1) & NM, y0 = (fy & NM) << 8, y1 = ((fy + 1) & NM) << 8;
  const a = NZ[y0 + x0], b = NZ[y0 + x1], c = NZ[y1 + x0], d = NZ[y1 + x1], ab = a + (b - a) * tx;
  return ab + (c + (d - c) * tx - ab) * ty;
}

// θόρυβος υψηλής συχνότητας χωρίς ορατό "μοτίβο πλακιδίων": περιστροφή + δεύτερη, ασύμμετρη κλίμακα
function nzh(x, y) {
  const a = nz(x * 0.8 + y * 0.6, -x * 0.6 + y * 0.8), b = nz(x * 0.7731 + 37.1, y * 0.7731 + 91.7);
  return clamp(0.5 + ((a + b) * 0.5 - 0.5) * 1.42, 0, 1);
}
/* ---------- buffers υλικού ---------- */
function Buf(w, h) {
  const n = w * h;
  return { w, h, H: new Float32Array(n), R: new Float32Array(n), G: new Float32Array(n), B: new Float32Array(n),
    A: new Float32Array(n), GL: new Float32Array(n), GS: new Float32Array(n), SS: new Float32Array(n) };
}
function cloneBuf(b) {
  const o = { w: b.w, h: b.h };
  for (const k of ['H', 'R', 'G', 'B', 'A', 'GL', 'GS', 'SS']) o[k] = b[k].slice();
  return o;
}
function boxBlur(src, w, h, r) {
  const tmp = new Float32Array(w * h), out = new Float32Array(w * h), inv = 1 / (2 * r + 1);
  for (let y = 0; y < h; y++) {
    const row = y * w; let acc = 0;
    for (let x = -r; x <= r; x++) acc += src[row + clamp(x, 0, w - 1)];
    for (let x = 0; x < w; x++) { tmp[row + x] = acc * inv; acc += src[row + Math.min(x + r + 1, w - 1)] - src[row + Math.max(x - r, 0)]; }
  }
  for (let x = 0; x < w; x++) {
    let acc = 0;
    for (let y = -r; y <= r; y++) acc += tmp[clamp(y, 0, h - 1) * w + x];
    for (let y = 0; y < h; y++) { out[y * w + x] = acc * inv; acc += tmp[Math.min(y + r + 1, h - 1) * w + x] - tmp[Math.max(y - r, 0) * w + x]; }
  }
  return out;
}

/* ---------- φωτισμός: κύριο φως πάνω-αριστερά, ζεστό ---------- */
const LV = (() => { const x = -0.52, y = -0.6, z = 0.62, n = Math.hypot(x, y, z); return [x / n, y / n, z / n]; })();
const HV = (() => { const x = LV[0], y = LV[1], z = LV[2] + 1, n = Math.hypot(x, y, z); return [x / n, y / n, z / n]; })();
const tone = c => c < 0.82 ? c : 0.82 + 0.18 * (1 - Math.exp(-(c - 0.82) / 0.18));
function shade(b, o) {
  o = o || {};
  const { w, h, H, R, G, B, A, GL, GS, SS } = b, img = new ImageData(w, h), d = img.data;
  const k = o.bump || 1, amb = o.amb == null ? 0.34 : o.amb, dif = o.dif == null ? 0.9 : o.dif;
  const s1 = o.s1 == null ? 0.42 : o.s1, s2 = o.s2 == null ? 0.85 : o.s2, sh1 = o.sh1 || 12, sh2 = o.sh2 || 64;
  const aoK = o.ao || 0, cav = aoK ? boxBlur(boxBlur(H, w, h, o.aoR || 5), w, h, o.aoR || 5) : null;
  const sa = o.specAlpha || 0;
  // σκιές που ρίχνει η κόρα/τα υλικά (ray-march προς το φως πάνω στο height map)
  let SH = null;
  if (o.cast) {
    SH = new Float32Array(w * h);
    const ln = Math.hypot(LV[0], LV[1]), sx = LV[0] / ln, sy = LV[1] / ln, tanE = LV[2] / ln * (o.castTan || 1), st = o.castStep || 1.5;
    let Hmax = 0; for (let i = 0; i < H.length; i++) if (H[i] > Hmax) Hmax = H[i];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (A[i] < 0.004) continue;
      const h0 = H[i]; let occ = 0;
      for (let s2 = st; ; s2 += st) {
        const rise = s2 * tanE; if (h0 + rise > Hmax) break;
        const px = (x + sx * s2) | 0, py = (y + sy * s2) | 0; if (px < 0 || py < 0 || px >= w || py >= h) break;
        const dd = H[py * w + px] - h0 - rise;
        if (dd > 0) { const v = dd / (s2 * 0.32 + 2); if (v > occ) { occ = v; if (occ >= 1) { occ = 1; break; } } }
      }
      SH[i] = occ;
    }
  }
  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) {
      const i = row + x, a = A[i];
      if (a < 0.004) continue;
      let nx = (H[x > 0 ? i - 1 : i] - H[x < w - 1 ? i + 1 : i]) * k * 0.5;
      let ny = (H[y > 0 ? i - w : i] - H[y < h - 1 ? i + w : i]) * k * 0.5;
      const inv = 1 / Math.sqrt(nx * nx + ny * ny + 1); nx *= inv; ny *= inv; const nzv = inv;
      const ss = SS[i];
      let ndl = (nx * LV[0] + ny * LV[1] + nzv * LV[2] + ss) / (1 + ss); if (ndl < 0) ndl = 0;
      let ndh = nx * HV[0] + ny * HV[1] + nzv * HV[2]; if (ndh < 0) ndh = 0;
      const shd = SH ? 1 - 0.6 * SH[i] : 1;
      let lit = amb + dif * ndl * shd;
      if (cav) lit *= clamp(1 + (H[i] - cav[i]) * aoK, 0.5, 1.12);
      let sp = 0;
      if (GL[i] > 0) sp += GL[i] * s1 * Math.pow(ndh, sh1) * shd;
      if (GS[i] > 0) sp += GS[i] * s2 * Math.pow(ndh, sh2) * shd;
      const j = i * 4;
      d[j] = tone(R[i] * lit * 1.03 + sp) * 255;
      d[j + 1] = tone(G[i] * lit + sp * 0.97) * 255;
      d[j + 2] = tone(B[i] * lit * 0.94 + sp * 0.9) * 255;
      d[j + 3] = (sa ? clamp(a + sp * sa, 0, 1) : a) * 255;
    }
  }
  return img;
}
function toCanvas(img) { const c = mkCanvas(img.width, img.height); c.getContext('2d').putImageData(img, 0, 0); return c; }

/* ---------- σχήμα: στρογγυλή πίτσα ή οβάλ pinsa, με φυσική ακανόνιστη περίμετρο ---------- */
function Shape(kind, N, seed) {
  const r = rng(seed), pinsa = kind === 'pinsa';
  const a = pinsa ? N * 0.478 : N * 0.452, b = pinsa ? N * 0.335 : N * 0.452, p = 2.35;
  const ph = [r() * TAU, r() * TAU, r() * TAU, r() * TAU], off = r() * 256;
  const amp = pinsa ? [0.008, 0.006, 0.004, 0.012] : [0.016 + r() * 0.01, 0.012, 0.006, 0.03];
  const base = th => { if (!pinsa) return a; const c = Math.abs(Math.cos(th)), s = Math.abs(Math.sin(th)); return Math.pow(Math.pow(c / a, p) + Math.pow(s / b, p), -1 / p); };
  const T = 1024, tab = new Float32Array(T + 1);
  for (let i = 0; i <= T; i++) {
    const th = i / T * TAU;
    tab[i] = base(th) * (1 + amp[0] * Math.sin(2 * th + ph[0]) + amp[1] * Math.sin(3 * th + ph[1]) + amp[2] * Math.sin(7 * th + ph[2]) + amp[3] * (nz(off + Math.cos(th) * 18, off + Math.sin(th) * 18) - 0.5));
  }
  const edge = th => { let f = (th / TAU) * T; f = ((f % T) + T) % T; const i = f | 0, t = f - i; return tab[i] + (tab[i + 1] - tab[i]) * t; };
  const sh = { tab, N, S: N / 600, cx: N / 2, cy: N / 2 + (pinsa ? 0 : -N * 0.004), pinsa, edge, rim: pinsa ? N * 0.062 : N * 0.084, a, b };
  // πίνακες απόστασης από την άκρη (px) και γωνίας, κοινοί για όλα τα layers
  const n = N * N, E = new Float32Array(n), TH = new Float32Array(n);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, dx = x + 0.5 - sh.cx, dy = y + 0.5 - sh.cy, th = Math.atan2(dy, dx);
    TH[i] = th; E[i] = edge(th) - Math.sqrt(dx * dx + dy * dy);
  }
  sh.E = E; sh.TH = TH;
  sh.inner = th => edge(th) - sh.rim * 1.08;           // εσωτερική ακτίνα (μέχρι εκεί μπαίνουν υλικά)
  sh.at = (th, f) => { const rr = sh.inner(th) * f; return [sh.cx + Math.cos(th) * rr, sh.cy + Math.sin(th) * rr]; };
  return sh;
}

/* ---------- ζύμη: ωμή ή ψημένη (cornicione, φουσκάλες, leopard) ---------- */
function dough(sh, seed, baked) {
  const { N, S, cx, cy, rim, E, TH } = sh, b = Buf(N, N), r = rng(seed);
  const o1 = r() * 256, o2 = r() * 256, o3 = r() * 256, o4 = r() * 256;
  const rimH = (baked ? 42 : 22) * S * (sh.pinsa ? 0.7 : 1), baseH = 4 * S;
  const n = N * N, C = new Float32Array(n), HL = new Float32Array(n), BL = new Float32Array(n), HN = new Float32Array(n);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, e = E[i];
    if (e < -1.5) continue;
    b.A[i] = clamp((e + 1.1) / 1.7, 0, 1);
    const th = TH[i], ct = Math.cos(th), st = Math.sin(th);
    // η κόρα δεν έχει παντού το ίδιο πλάτος/ύψος: μεγάλοι "λοβοί" + μικρότερα φουσκώματα
    const lobe = nz(o1 + ct * 11, o1 + st * 11), lobe2 = nz(o4 + ct * 30, o4 + st * 30);
    const rw = rim * (0.82 + 0.42 * lobe), t = e / rw;
    const mod = (0.6 + 0.75 * lobe) * (0.85 + 0.3 * lobe2);
    const hump = t <= 0 ? 0 : t >= 1.3 ? 0 : Math.pow(Math.sin(Math.PI * Math.pow(t / 1.3, 0.72)), 0.75);
    HN[i] = hump * mod;
    b.H[i] = baseH * sstep(0, 0.6, t) + rimH * mod * hump + (nzh(x * 1.6 + o2, y * 1.6 + o2) - 0.5) * (baked ? 2.2 : 1.1) * S * (1 - 0.7 * sstep(1.1, 1.6, t))
      + (nz(x * 0.6 + o3, y * 0.6 + o3) - 0.5) * (sh.pinsa ? (baked ? 6 : 3) : 2.5) * S * sstep(1.1, 1.8, t);
  }
  const stamp = (px, py, rad, fn) => {
    const x0 = Math.max(0, Math.floor(px - rad)), x1 = Math.min(N - 1, Math.ceil(px + rad)), y0 = Math.max(0, Math.floor(py - rad)), y1 = Math.min(N - 1, Math.ceil(py + rad));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const dx = x + 0.5 - px, dy = y + 0.5 - py, d = Math.sqrt(dx * dx + dy * dy); if (d < rad) fn(y * N + x, d, x, y); }
  };
  const posAt = (th, t) => { const rr = sh.edge(th) - t * rim; return [cx + Math.cos(th) * rr, cy + Math.sin(th) * rr]; };
  if (baked) {
    // φουσκάλες (blisters): στην κόρα, λίγες στο κέντρο
    const nBl = sh.pinsa ? 80 : 78;
    for (let k = 0; k < nBl + 18; k++) {
      const th = r() * TAU, centre = k >= nBl, t = centre ? 1.6 + r() * 5 : 0.1 + Math.pow(r(), 1.2) * 0.95;
      const [px, py] = posAt(th, t), rb = (centre ? 2.2 + r() * 4 : 3 + Math.pow(r(), 2.2) * 13) * S, hb = rb * (0.4 + r() * 0.55);
      stamp(px, py, rb, (i, d) => { const v = 1 - (d / rb) * (d / rb); b.H[i] += hb * v * Math.sqrt(v); BL[i] = Math.max(BL[i], v * (hb > 4.5 * S ? 1 : 0.45)); });
    }
    // leopard: κουκκίδες σε "σμήνη" (πυκνότερα όπου χτύπησε η φλόγα), διαφορετικά μεγέθη
    const nSp = sh.pinsa ? 430 : 720;
    for (let k = 0, made = 0; k < nSp * 3 && made < nSp; k++) {
      const th = r() * TAU, u = r();
      const t = u < 0.78 ? 0.18 + (r() + r()) * 0.36 : u < 0.92 ? r() * 0.16 : 1.4 + r() * 6;
      const [px, py] = posAt(th, t);
      const dens = nz(px * 0.25 + o2, py * 0.25 + o2); if (r() > sstep(0.2, 0.62, dens) * 0.8 + 0.22) continue;
      made++;
      const ctr = t > 1.3; let rs = (0.9 + Math.pow(r(), 2.6) * 5.5) * S; if (!ctr && r() < 0.12) rs = (5 + r() * 9) * S; if (ctr) rs = (1 + r() * 2.2) * S;
      const inten = (0.72 + r() * 0.28) * (ctr ? 0.55 : 1), so = r() * 256, el = ctr ? 1 : 1 + r() * 0.8, ra = r() * TAU, ca = Math.cos(ra), sa = Math.sin(ra);
      stamp(px, py, rs * 3 * el, (i, d, x, y) => {
        const dx = x + 0.5 - px, dy = y + 0.5 - py, uu = (dx * ca + dy * sa) / el, vv = -dx * sa + dy * ca;
        const q = Math.hypot(uu, vv) / rs * (1 + (nz(so + x * 1.1, so + y * 1.1) - 0.5) * 1.4);
        const core = sstep(1.08, 0.38, q) * inten, halo = sstep(3.1, 0.9, q) * 0.85;
        if (core > C[i]) C[i] = core; if (halo > HL[i]) HL[i] = halo; b.H[i] += core * 0.7 * S;
      });
    }
  } else {
    for (let k = 0; k < 26; k++) { // μικρές φυσικές φουσκίτσες της ωμής ζύμης
      const th = r() * TAU, [px, py] = posAt(th, 0.2 + r() * 0.9), rb = (2.5 + r() * 5) * S, hb = rb * 0.35;
      stamp(px, py, rb, (i, d) => { const v = 1 - (d / rb) * (d / rb); b.H[i] += hb * v * v; });
    }
  }
  // χρώμα
  const cream = [0.96, 0.86, 0.66], gold = [0.9, 0.66, 0.37], brown = [0.64, 0.38, 0.16], halo = [0.44, 0.24, 0.1], charc = [0.09, 0.055, 0.03];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x; if (b.A[i] <= 0) continue;
    const t = E[i] / rim, v = nz(x * 0.8 + o3, y * 0.8 + o3);
    let c;
    if (!baked) {
      c = [0.97, 0.9, 0.76]; const f = 0.96 + 0.07 * v; c = [c[0] * f, c[1] * f, c[2] * f];
      if (t < 0.22) c = mix3(c, [0.93, 0.82, 0.66], (0.22 - t) / 0.22 * 0.6);
      const fl = nzh(x * 3.1 + o1, y * 3.1 + o1); if (fl > 0.74) c = mix3(c, [0.99, 0.985, 0.97], sstep(0.74, 0.86, fl) * 0.7);
      b.GL[i] = 0.12; b.SS[i] = 0.25;
    } else {
      const hn = HN[i], v1 = nz(x * 0.33 + o3, y * 0.33 + o4), v2 = nz(x * 1.1 + o1, y * 1.1 + o2);
      const side = 1 - sstep(0.02, 0.3, t), inner = sstep(0.75, 1.2, t);
      let brn = 0.22 + 0.42 * clamp(hn, 0, 1.3) + 0.38 * sstep(0.32, 0.78, v1) + 0.28 * side - 0.3 * inner + (v2 - 0.5) * 0.35;
      if (t > 1.25) brn = 0.12 + 0.32 * sstep(0.45, 0.85, v1) + (v2 - 0.5) * 0.15;
      brn = clamp(brn, 0, 1);
      c = brn < 0.5 ? mix3(cream, gold, brn * 2) : mix3(gold, brown, (brn - 0.5) * 2);
      const sp = nzh(x * 3.6 + o2, y * 3.6 + o1); // πιτσιλιές από ελαφρύ κάψιμο
      if (sp > 0.7) c = mix3(c, [0.4, 0.22, 0.09], sstep(0.7, 0.86, sp) * 0.6);
      c = mix3(c, halo, HL[i] * 0.85);
      const cc = Math.max(C[i], sstep(0.42, 0.9, BL[i]) * 0.95);
      const cn = 0.7 + 0.6 * nzh(x * 2.2 + o1, y * 2.2 + o2);
      c = mix3(c, [charc[0] * cn, charc[1] * cn, charc[2] * cn], cc);
      const fl = nzh(x * 2.9 + o1, y * 2.9 + o2); if (t < 0.5 && fl > 0.78) c = mix3(c, [0.95, 0.92, 0.86], sstep(0.78, 0.9, fl) * 0.6 * (1 - cc));
      b.GL[i] = 0.07 + cc * 0.05; b.SS[i] = 0.1;
    }
    b.R[i] = c[0]; b.G[i] = c[1]; b.B[i] = c[2];
  }
  return b;
}

/* ---------- σάλτσες / κρέμες που απλώνονται ---------- */
const SPREADS = {
  tomato: { reach: 0.95, op: 0.97, h: [1.6, 2.2, 0.35, 0.1],
    col(v, s, f, edge, baked) {
      let c = baked ? (v < 0.5 ? mix3([0.56, 0.1, 0.04], [0.78, 0.18, 0.06], v * 2) : mix3([0.78, 0.18, 0.06], [0.92, 0.34, 0.1], (v - 0.5) * 2))
        : (v < 0.5 ? mix3([0.64, 0.1, 0.05], [0.84, 0.2, 0.08], v * 2) : mix3([0.84, 0.2, 0.08], [0.93, 0.34, 0.14], (v - 0.5) * 2));
      c = mix3(c, baked ? [0.6, 0.11, 0.04] : [0.7, 0.12, 0.06], (s - 0.5) * 0.4 + 0.12);
      if (f > 0.8) c = mix3(c, [0.45, 0.07, 0.03], sstep(0.8, 0.92, f) * 0.45);
      if (baked) c = mix3(c, [0.38, 0.08, 0.03], sstep(0.55, 1, edge) * 0.55);
      return c;
    }, gl: (v, f, baked) => baked ? 0.42 : 0.5, gs: (v, f, baked) => baked ? 0.3 + 0.7 * sstep(0.55, 0.75, v) : 0.5, ss: 0.12 },
  white: { reach: 0.98, op: 0.95, h: [1.6, 1.2, 0.5, 0.2],
    col(v, s, f, edge, baked) {
      let c = baked ? mix3([0.94, 0.86, 0.66], [0.98, 0.93, 0.8], v) : mix3([0.93, 0.9, 0.82], [1, 0.98, 0.93], v);
      if (baked) { if (f > 0.7) c = mix3(c, [0.8, 0.58, 0.3], sstep(0.7, 0.88, f) * 0.6); c = mix3(c, [0.82, 0.62, 0.36], sstep(0.5, 1, edge) * 0.5); }
      return c;
    }, gl: () => 0.36, gs: (v, f, baked) => baked ? 0.3 : 0.2, ss: 0.35 },
  pesto: { reach: 0.98, op: 0.96, h: [1.3, 1.3, 0.4, 1.1],
    col(v, s, f, edge, baked) {
      let c = v < 0.5 ? mix3([0.07, 0.15, 0.03], [0.2, 0.34, 0.08], v * 2) : mix3([0.2, 0.34, 0.08], [0.38, 0.5, 0.15], (v - 0.5) * 2);
      c = mix3(c, [0.32, 0.36, 0.1], sstep(0.55, 0.8, s) * 0.35);
      if (f > 0.8) c = mix3(c, [0.86, 0.8, 0.56], sstep(0.8, 0.9, f) * 0.75);
      else if (f < 0.2) c = mix3(c, [0.06, 0.12, 0.03], sstep(0.2, 0.08, f) * 0.6);
      if (baked) { c = mix3(c, [0.24, 0.27, 0.07], 0.3); c = mix3(c, [0.3, 0.22, 0.07], sstep(0.5, 1, edge) * 0.5); }
      return c;
    }, gl: () => 0.4, gs: (v, f) => 0.4 + 0.8 * sstep(0.45, 0.65, v), ss: 0.08 },
  pistpesto: { reach: 0.98, op: 0.96, h: [1.4, 1.3, 0.4, 1.0],
    col(v, s, f, edge, baked) {
      let c = v < 0.5 ? mix3([0.44, 0.5, 0.18], [0.64, 0.67, 0.32], v * 2) : mix3([0.64, 0.67, 0.32], [0.8, 0.79, 0.48], (v - 0.5) * 2);
      if (f > 0.8) c = mix3(c, [0.32, 0.45, 0.12], sstep(0.8, 0.9, f) * 0.7);
      else if (f < 0.16) c = mix3(c, [0.45, 0.26, 0.24], sstep(0.16, 0.06, f) * 0.6);
      if (baked) c = mix3(c, [0.62, 0.5, 0.25], sstep(0.4, 1, edge) * 0.5);
      return c;
    }, gl: () => 0.3, gs: (v) => 0.25 + 0.4 * sstep(0.5, 0.7, v), ss: 0.1 },
  nutcream: { reach: 1.12, op: 1, h: [2.2, 1.0, 2.6, 0.3],
    col(v, s) { return mix3(mix3([0.17, 0.075, 0.03], [0.36, 0.18, 0.08], v), [0.28, 0.13, 0.05], s * 0.4); },
    gl: () => 0.55, gs: () => 0.95, ss: 0 },
  mascarpone: { reach: 1.1, op: 1, h: [2.4, 1.0, 2.2, 0.3],
    col(v) { return mix3([0.93, 0.9, 0.82], [1, 0.99, 0.96], v); }, gl: () => 0.4, gs: () => 0.3, ss: 0.45 },
};
function spread(b, sh, seed, type, baked, layerOnly) {
  const { N, S, rim, E, TH } = sh, r = rng(seed), P = SPREADS[type], o = r() * 256, o2 = r() * 256, o3 = r() * 256;
  const out = layerOnly ? Buf(N, N) : b;
  const H0 = P.h;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, e = E[i]; if (e < rim * 0.5) continue;
    const th = TH[i], ct = Math.cos(th), st = Math.sin(th);
    const es = rim * (P.reach + 0.38 * (nz(o + ct * 20, o + st * 20) - 0.5));
    let m = sstep(0, 1, (e - es) / (6 * S) + (nz(x * 1.25 + o2, y * 1.25 + o2) - 0.5) * 1.5);
    if (m <= 0.003) continue;
    const rr = sh.edge(th) - e;
    const s = nz(rr * 0.3 + o3, (th / TAU) * 768 + o3);
    const v = nzh(x * 0.95 + o, y * 0.95 + o), f = nzh(x * 2.7 + o2, y * 2.7 + o3);
    const edgeF = 1 - sstep(es, es + rim * 0.9, e);
    const c = P.col(v, s, f, edgeF, baked);
    const hAdd = (H0[0] + H0[1] * v + H0[2] * s + H0[3] * f) * S * (0.4 + 0.6 * m);
    const a = m * P.op;
    if (layerOnly) {
      out.H[i] = b.H[i] + hAdd; out.R[i] = c[0]; out.G[i] = c[1]; out.B[i] = c[2]; out.A[i] = a * b.A[i];
      out.GL[i] = P.gl(v, f, baked); out.GS[i] = P.gs(v, f, baked); out.SS[i] = P.ss;
    } else {
      b.H[i] += hAdd; b.R[i] = mix(b.R[i], c[0], a); b.G[i] = mix(b.G[i], c[1], a); b.B[i] = mix(b.B[i], c[2], a);
      b.GL[i] = mix(b.GL[i], P.gl(v, f, baked), a); b.GS[i] = mix(b.GS[i], P.gs(v, f, baked), a); b.SS[i] = mix(b.SS[i], P.ss, a);
    }
  }
  if (layerOnly) { // ύψη γύρω από το layer για σωστές κανονικές στην άκρη του
    for (let i = 0; i < N * N; i++) if (out.A[i] <= 0) out.H[i] = b.H[i];
  }
  return out;
}

/* ---------- κομμάτια (sprites) με δικό τους φωτισμό και σκιά ---------- */
let TMP = null;
function sprite(w, h, fill, o) {
  w = Math.ceil(w); h = Math.ceil(h);
  const b = Buf(w, h); fill(b, w / 2, h / 2);
  const img = shade(b, o);
  const sh = o.shadow || 0, pad = Math.ceil(sh * 2.4) + 2;
  if (!TMP) TMP = mkCanvas(64, 64);
  if (TMP.width < w || TMP.height < h) { TMP.width = Math.max(TMP.width, w); TMP.height = Math.max(TMP.height, h); }
  const tx = TMP.getContext('2d'); tx.clearRect(0, 0, TMP.width, TMP.height); tx.putImageData(img, 0, 0);
  const c = mkCanvas(w + pad * 2, h + pad * 2), x = c.getContext('2d');
  if (sh) { x.shadowColor = `rgba(30,12,2,${o.shadowA || 0.55})`; x.shadowBlur = sh; x.shadowOffsetX = sh * 0.42; x.shadowOffsetY = sh * 0.55; }
  x.drawImage(TMP, 0, 0, w, h, pad, pad, w, h);
  return { c, ox: pad + w / 2, oy: pad + h / 2 };
}
const blobFn = (r, lobes, irr) => {
  const P = []; for (let k = 0; k < lobes; k++) P.push([r() * TAU, (0.5 + r() * 0.5) * irr / Math.pow(k + 1, 1.35)]);
  const o = r() * 256;
  return th => { let s = 1; for (let k = 0; k < P.length; k++) s += P[k][1] * Math.sin((k + 2) * th + P[k][0]); s += (nz(o + Math.cos(th) * 7, o + Math.sin(th) * 7) - 0.5) * irr * 0.6; return Math.max(0.35, s); };
};
const setPx = (b, i, c, a, gl, gs, ss) => { b.R[i] = c[0]; b.G[i] = c[1]; b.B[i] = c[2]; b.A[i] = a; b.GL[i] = gl; b.GS[i] = gs; b.SS[i] = ss || 0; };
// γενικό ακανόνιστο κομμάτι: f(i, q, u, v, x, y) με q=0 στο κέντρο, 1 στην άκρη
function blobPiece(b, cx, cy, rad, el, rot, blob, f) {
  const c = Math.cos(rot), s = Math.sin(rot);
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy, u = (dx * c + dy * s) / el, v = -dx * s + dy * c;
    const rr = Math.sqrt(u * u + v * v), rb = rad * blob(Math.atan2(v, u)), q = rr / rb;
    if (q > 1.08) continue;
    f(y * b.w + x, q, u, v, x, y, rb - rr);
  }
}

/* υλικά — κάθε συνάρτηση επιστρέφει sprite (ωμό ή ψημένο) */
const PIECES = {
  mozz(P) { // fior di latte: σκισμένα κομμάτια → λιωμένες λίμνες στο ψήσιμο
    const { S, R, baked, rot, seed } = P, r = rng(seed), sz = 0.8 + r() * 0.45, el0 = 1.15 + r() * 0.7;
    const rad = R * (baked ? 0.12 : 0.07) * sz, el = baked ? el0 * 1.08 : 1.05 + r() * 0.35;
    const blob = blobFn(r, 5, baked ? 0.34 : 0.26), o = r() * 256, size = rad * el * 2.9 + 8;
    return sprite(size, size, (b, cx, cy) => blobPiece(b, cx, cy, rad, el, rot, blob, (i, q, u, v, x, y, dist) => {
      const n1 = nz(x * 1.3 + o, y * 1.3 + o), fib = nz(u * 0.5 + o, v * 2.2 + o);
      if (!baked) {
        const a = clamp(dist / 1.3 + 0.5, 0, 1); if (a <= 0) return;
        b.H[i] = 9 * S * Math.pow(Math.max(0, 1 - q * q), 0.45) + (fib - 0.5) * 1.8 * S;
        const c = mix3([0.9, 0.89, 0.85], [0.99, 0.985, 0.965], 0.6 + 0.4 * n1 - sstep(0.75, 1, q) * 0.3);
        setPx(b, i, c, a, 0.35, 0.3, 0.5);
      } else {
        // ακανόνιστο λιωμένο περίγραμμα με "νησάκια" όπου φαίνεται η σάλτσα
        const qe = q + (nz(x * 0.75 + o, y * 0.75 + o * 2) - 0.5) * 0.3;
        const a = clamp((1 - qe) * rad * 0.9 + 0.5, 0, 1); if (a <= 0) return;
        const thin = sstep(0.66, 0.8, nz(x * 0.7 + o * 3, y * 0.7 + o)) * sstep(0.45, 0.85, qe);
        const bub = sstep(0.6, 0.9, nzh(x * 1.6 + o * 3, y * 1.6 + o * 2));
        b.H[i] = 3.6 * S * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, qe), 3)), 0.6) * (1 - thin * 0.6) + (n1 - 0.5) * 1.4 * S + bub * 0.9 * S;
        let c = mix3([0.97, 0.87, 0.68], [0.995, 0.98, 0.94], sstep(1, 0.5, qe) * (0.8 + 0.2 * n1));
        const br = nz(x * 0.8 + o * 2, y * 0.8 + o);
        if (br > 0.66 && q < 0.88) c = mix3(c, [0.88, 0.68, 0.4], sstep(0.66, 0.86, br) * 0.55);
        if (bub > 0.5 && br > 0.6) c = mix3(c, [0.74, 0.5, 0.25], bub * 0.35);
        setPx(b, i, c, a * mix(1, 0.5, sstep(0.68, 1, qe)) * (1 - thin * 0.55), 0.5, 0.85, 0.55);
      }
    }), { shadow: (baked ? 1.6 : 4.5) * S, shadowA: baked ? 0.3 : 0.5, ao: 0.05 });
  },
  basil(P) { // φύλλο βασιλικού με νεύρα και γυαλάδα
    const { S, R, rot, seed, baked } = P, r = rng(seed), L = R * (P.big ? 0.2 : 0.165) * (0.85 + r() * 0.3), W = L * 0.6, o = r() * 256, bend = (r() - 0.5) * 0.3;
    const size = L * 2.5 + 8, c = Math.cos(rot), s = Math.sin(rot);
    return sprite(size, size, (b, cx, cy) => {
      for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy, u = (dx * c + dy * s) / L, v0 = (-dx * s + dy * c) / L, v = v0 - bend * (u * u - 0.3);
        if (u < -1.2 || u > 1) continue;
        const i = y * b.w + x;
        if (u < -0.94) { // μίσχος
          const pw = 0.035; if (Math.abs(v) > pw) continue;
          b.H[i] = 1.6 * S * Math.sqrt(1 - (v / pw) ** 2); setPx(b, i, [0.36, 0.52, 0.2], clamp((pw - Math.abs(v)) * L + 0.5, 0, 1), 0.3, 0.2); continue;
        }
        const hw = (W / L) * Math.pow(Math.max(0, 1 - u), 0.9) * Math.pow(Math.max(0, 1 + u), 0.48) * 0.78;
        const q = Math.abs(v) / hw; if (q > 1.02 || hw <= 0) continue;
        const a = clamp((hw - Math.abs(v)) * L / 1.1 + 0.5, 0, 1);
        const vein = Math.cos(((u * 0.85 - q * 0.5) * 5.2 + 0.3) * TAU);
        const mid = Math.exp(-((v / 0.03) ** 2));
        b.H[i] = (baked ? 2.4 : 5) * S * Math.pow(Math.max(0, 1 - q * q), 0.55) * (1 + 0.25 * u) - mid * 1.1 * S - sstep(0.8, 1, vein) * 0.3 * S * (1 - q) + (nz(x * 1.2 + o, y * 1.2 + o) - 0.5) * 0.7 * S;
        let col = mix3(baked ? [0.06, 0.15, 0.035] : [0.08, 0.27, 0.05], baked ? [0.12, 0.25, 0.06] : [0.2, 0.5, 0.12], (1 - q) * 0.7 + 0.3 * nz(x * 0.7 + o, y * 0.7));
        col = mix3(col, baked ? [0.2, 0.3, 0.09] : [0.4, 0.62, 0.25], mid * 0.6 + sstep(0.85, 1, vein) * 0.07 * (1 - q));
        if (baked) col = mix3(col, [0.08, 0.06, 0.02], sstep(0.8, 1, q) * 0.7);
        setPx(b, i, col, a, 0.5, baked ? 0.7 : 0.65, 0.18);
      }
    }, { shadow: 3.4 * S, shadowA: 0.55 });
  },
  mush(P) { // shimeji: μίσχος + καπέλο (όπως στις πίτσες σας) ή μόνο καπέλο
    const { S, R, rot, seed, baked } = P, r = rng(seed), capOnly = r() < 0.22, o = r() * 256;
    const Ls = R * (0.12 + r() * 0.09), ws = R * 0.028 * (0.85 + r() * 0.3), rc = R * (capOnly ? 0.058 : 0.05) * (0.85 + r() * 0.3);
    const size = (capOnly ? rc * 2 : Ls + rc * 2) * 1.5 + 8, c = Math.cos(rot), s = Math.sin(rot), bend = (r() - 0.5) * 0.5;
    const stemC = baked ? [0.94, 0.82, 0.6] : [0.96, 0.92, 0.82], capC = baked ? [0.5, 0.34, 0.2] : [0.62, 0.48, 0.34];
    return sprite(size, size, (b, cx, cy) => {
      const ex = capOnly ? 0 : Ls / 2;
      for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy, u = dx * c + dy * s, v = -dx * s + dy * c - bend * (u * u) / (Ls || 1), i = y * b.w + x;
        let best = -1;
        if (!capOnly) { // μίσχος σαν κύλινδρος
          const uu = clamp(u, -ex, ex - rc * 0.3), d = Math.hypot(u - uu, v), wv = ws * (1 + 0.18 * Math.sin(u * 0.15 + o));
          if (d < wv) { const h = 3 * S + wv * 0.85 * Math.sqrt(1 - (d / wv) ** 2); best = h;
            const sh2 = nz(u * 0.4 + o, v * 2 + o);
            setPx(b, i, mix3(stemC, [stemC[0] * 0.84, stemC[1] * 0.8, stemC[2] * 0.72], sh2 * 0.6 + sstep(0.5, 1, d / wv) * 0.3), clamp((wv - d) + 0.5, 0, 1), 0.35, baked ? 0.55 : 0.18, 0.25); b.H[i] = h; }
        }
        const du = u - ex, q = Math.hypot(du / rc, v / (rc * 0.9));
        if (q < 1.04) {
          const h = 3 * S + rc * 0.42 * Math.pow(Math.max(0, 1 - q * q), 0.6) + (capOnly ? rc * 0.1 : ws * 0.7);
          if (h > best) {
            const m = nzh(x * 2.6 + o, y * 2.6 + o), m2 = nz(x * 1.2 + o * 2, y * 1.2 + o);
            let col = mix3([capC[0] * 0.62, capC[1] * 0.56, capC[2] * 0.5], capC, sstep(0, 0.85, q) * 0.5 + m2 * 0.5);
            if (m > 0.62) col = mix3(col, [0.82, 0.72, 0.58], sstep(0.62, 0.8, m) * 0.45 * (1 - q * 0.5));
            col = mix3(col, [0.84, 0.76, 0.62], sstep(0.82, 1, q) * 0.6);
            setPx(b, i, col, clamp((1 - q) * rc + 0.5, 0, 1), 0.3, baked ? 0.45 : 0.15, 0.12); b.H[i] = h;
          }
        }
      }
    }, { shadow: 2.8 * S, shadowA: 0.55, ao: 0.08 });
  },
  spianata(P) { // σπιανάτα: κόκκινο με λίπος· στο ψήσιμο κουλουριάζει, καίγεται στην άκρη, λίμνη λαδιού στη μέση
    const { S, R, seed, baked } = P, r = rng(seed), rad = R * 0.15 * (0.92 + r() * 0.12), blob = blobFn(r, 4, 0.05), o = r() * 256;
    const fat = []; for (let k = 0; k < 18; k++) { const a = r() * TAU, d = Math.sqrt(r()) * 0.85; fat.push([Math.cos(a) * d * rad, Math.sin(a) * d * rad, (1 + r() * 2) * S]); }
    const size = rad * 2.3 + 8;
    return sprite(size, size, (b, cx, cy) => blobPiece(b, cx, cy, rad * (baked ? 0.92 : 1), 1, 0, blob, (i, q, u, v, x, y, dist) => {
      const a = clamp(dist + 0.5, 0, 1); if (a <= 0) return;
      const n = nzh(x * 1.5 + o, y * 1.5 + o);
      let col = mix3([0.46, 0.06, 0.05], [0.72, 0.14, 0.1], n), f = 0;
      for (const [fx, fy, fr] of fat) { const d = Math.hypot(u - fx, v - fy); if (d < fr) { f = Math.max(f, sstep(fr, fr * 0.4, d)); } }
      if (!baked) {
        col = mix3(col, [0.96, 0.82, 0.78], f * 0.9);
        b.H[i] = 1.8 * S + n * 0.6 * S + f * 0.4 * S;
        setPx(b, i, col, a, 0.35, 0.3, 0.05);
      } else {
        col = mix3(col, [0.98, 0.58, 0.34], f * 0.75);
        col = mix3(col, [0.9, 0.26, 0.06], sstep(0.6, 0.1, q) * 0.4);
        col = mix3(col, [0.2, 0.04, 0.02], sstep(0.8, 1, q) * 0.85 * (0.6 + 0.4 * n));
        b.H[i] = 1.2 * S + 5 * S * Math.pow(q, 2.4) + n * 0.6 * S;
        setPx(b, i, col, a, 0.4, 0.4 + 0.9 * sstep(0.65, 0.2, q), 0.05);
      }
    }), { shadow: (baked ? 2.6 : 2) * S, shadowA: 0.45, ao: baked ? 0.06 : 0 });
  },
  chilli(P) { // chilli jam: γυαλιστερές κόκκινες λιμνούλες με νιφάδες και σπόρους
    const { S, R, seed, rot } = P, r = rng(seed), rad = R * 0.07 * (0.75 + r() * 0.6), el = 1.2 + r() * 0.9, blob = blobFn(r, 4, 0.35), o = r() * 256;
    const size = rad * el * 2.6 + 8;
    return sprite(size, size, (b, cx, cy) => blobPiece(b, cx, cy, rad, el, rot, blob, (i, q, u, v, x, y, dist) => {
      const a = clamp(dist + 0.5, 0, 1); if (a <= 0) return;
      const f = nzh(x * 3 + o, y * 3 + o);
      let col = mix3([0.42, 0.04, 0.02], [0.78, 0.15, 0.04], sstep(0.2, 1, q) * 0.5 + nz(x + o, y) * 0.5);
      if (f > 0.8) col = mix3(col, [0.3, 0.02, 0.01], 0.85); else if (f < 0.12) col = mix3(col, [0.98, 0.84, 0.5], 0.7);
      b.H[i] = 2.2 * S * Math.pow(Math.max(0, 1 - q * q), 0.4) + (f - 0.5) * 0.4 * S;
      setPx(b, i, col, a * mix(0.9, 0.6, sstep(0.6, 1, q)), 0.7, 1.4, 0.3);
    }), { shadow: 1.8 * S, shadowA: 0.3, sh2: 90, specAlpha: 0.4 });
  },
  mortadella(P) { // μεγάλη φέτα μορταδέλας διπλωμένη σε πτυχές, με λευκό λίπος
    const { S, R, seed, rot } = P, r = rng(seed), rad = R * 0.22 * (0.92 + r() * 0.14), el = 1.25, blob = blobFn(r, 4, 0.16), o = r() * 256, ph = r() * TAU;
    const fat = []; for (let k = 0; k < 12; k++) { const a = r() * TAU, d = Math.sqrt(r()) * 0.85; fat.push([Math.cos(a) * d * rad * el, Math.sin(a) * d * rad, (1.5 + r() * 3) * S]); }
    const size = rad * el * 2.4 + 10;
    return sprite(size, size, (b, cx, cy) => blobPiece(b, cx, cy, rad, el, rot, blob, (i, q, u, v, x, y, dist) => {
      const a = clamp(dist + 0.5, 0, 1); if (a <= 0) return;
      const fold = Math.abs(Math.sin(u / rad * 2.4 + ph + (nz(x * 0.35 + o, y * 0.35 + o) - 0.5) * 3.2)) * 2 - 1;
      let col = mix3([0.84, 0.52, 0.53], [0.98, 0.76, 0.74], 0.55 + 0.3 * fold + (nz(x * 1.3 + o, y * 1.3) - 0.5) * 0.4);
      let f = 0; for (const [fx, fy, fr] of fat) { const d = Math.hypot(u * el - fx, v - fy); if (d < fr) f = Math.max(f, sstep(fr, fr * 0.5, d)); }
      col = mix3(col, [0.99, 0.95, 0.92], f * 0.9);
      col = mix3(col, [0.78, 0.46, 0.47], sstep(0.92, 1, q) * 0.55);
      b.H[i] = (3 + 7 * Math.pow(0.5 + 0.5 * fold, 0.7) * (1 - q * q * 0.5)) * S;
      setPx(b, i, col, a * 0.97, 0.42, 0.3, 0.4);
    }), { shadow: 5 * S, shadowA: 0.45, ao: 0.06 });
  },
  stracc(P) { // στρατσιατέλα / burrata: λευκή, νωπή, ινώδης
    const { S, R, seed, rot } = P, r = rng(seed), rad = R * 0.12 * (0.85 + r() * 0.3), el = 1.1 + r() * 0.35, blob = blobFn(r, 5, 0.3), o = r() * 256;
    const size = rad * el * 2.5 + 10;
    return sprite(size, size, (b, cx, cy) => blobPiece(b, cx, cy, rad, el, rot, blob, (i, q, u, v, x, y, dist) => {
      const a = clamp(dist / 1.4 + 0.5, 0, 1); if (a <= 0) return;
      const fib = nz(u * 0.45 + o, v * 1.9 + o), n = nzh(x * 1.6 + o, y * 1.6 + o);
      b.H[i] = 6.5 * S * Math.pow(Math.max(0, 1 - q * q), 0.5) + (fib - 0.5) * 2.8 * S + (n - 0.5) * 1.2 * S;
      const col = mix3([0.9, 0.88, 0.8], [1, 0.995, 0.98], 0.45 + fib * 0.55);
      setPx(b, i, col, a * mix(1, 0.72, sstep(0.75, 1, q)), 0.6, 0.7, 0.55);
    }), { shadow: 3.4 * S, shadowA: 0.42, ao: 0.07 });
  },
  pistpile(P) { // σωρός από τριμμένο φιστίκι Αιγίνης
    const { S, R, seed } = P, r = rng(seed), rad = R * (P.small ? 0.05 : 0.085), cols = [[0.48, 0.68, 0.18], [0.6, 0.77, 0.26], [0.74, 0.8, 0.36], [0.4, 0.58, 0.14], [0.52, 0.24, 0.27], [0.64, 0.47, 0.27]];
    const crumbs = []; const nC = P.small ? 8 : 28;
    for (let k = 0; k < nC; k++) { const a = r() * TAU, d = Math.pow(r(), 0.8) * rad; crumbs.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, r: (1.8 + Math.pow(r(), 1.5) * 4) * S, z: (1 - d / rad) * 3.5 * S + r() * 1.5 * S, c: cols[r() < 0.18 ? 4 + (r() * 2 | 0) : (r() * 4) | 0], bl: blobFn(r, 3, 0.5) }); }
    const size = rad * 2 + 12 * S + 8;
    return sprite(size, size, (b, cx, cy) => {
      for (const k of crumbs) {
        const px = cx + k.x, py = cy + k.y, rr = k.r * 1.6;
        for (let y = Math.max(0, Math.floor(py - rr)); y < Math.min(b.h, Math.ceil(py + rr)); y++) for (let x = Math.max(0, Math.floor(px - rr)); x < Math.min(b.w, Math.ceil(px + rr)); x++) {
          const dx = x + 0.5 - px, dy = y + 0.5 - py, d = Math.hypot(dx, dy), rb = k.r * k.bl(Math.atan2(dy, dx)), q = d / rb;
          if (q > 1.05) continue;
          const h = 2 * S + k.z + k.r * 0.7 * Math.pow(Math.max(0, 1 - q * q), 0.35), i = y * b.w + x;
          if (h > b.H[i] || b.A[i] === 0) { b.H[i] = h; setPx(b, i, mix3(k.c, [Math.min(1, k.c[0] * 1.25), Math.min(1, k.c[1] * 1.2), Math.min(1, k.c[2] * 1.15)], 1 - q), clamp((rb - d) + 0.5, 0, 1), 0.3, 0.2, 0.1); }
        }
      }
    }, { shadow: 2 * S, shadowA: 0.5, bump: 1.1 });
  },
  mince(P) { // κιμάς Black Angus: ακανόνιστα κομματάκια
    const { S, R, seed, baked } = P, r = rng(seed), rad = R * 0.085 * (0.8 + r() * 0.45), o = r() * 256;
    const lumps = []; for (let k = 0; k < 10; k++) { const a = r() * TAU, d = Math.pow(r(), 0.7) * rad * 0.7; lumps.push([Math.cos(a) * d, Math.sin(a) * d, rad * (0.32 + r() * 0.3)]); }
    const size = rad * 2.6 + 8;
    return sprite(size, size, (b, cx, cy) => {
      for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy, i = y * b.w + x; let best = 0, bq = 9;
        for (const [lx, ly, lr] of lumps) { const q = Math.hypot(dx - lx, dy - ly) / lr * (1 + (nz(x * 1.4 + o + lx, y * 1.4 + o) - 0.5) * 0.5); if (q < 1) { const h = lr * 0.5 * Math.sqrt(1 - q * q); if (h > best) { best = h; bq = q; } } }
        if (bq > 1) continue;
        const n = nzh(x * 2.6 + o, y * 2.6 + o);
        b.H[i] = 2 * S + best + (n - 0.5) * 2.2 * S;
        const col = baked ? mix3([0.24, 0.12, 0.06], [0.52, 0.31, 0.18], n * 0.75 + (1 - bq) * 0.3) : mix3([0.55, 0.25, 0.21], [0.76, 0.42, 0.37], n);
        setPx(b, i, col, clamp((1 - bq) * 6, 0, 1), 0.4, baked ? 0.5 : 0.25, 0.05);
      }
    }, { shadow: 2.6 * S, shadowA: 0.5, ao: 0.12 });
  },
  ribeye(P) { // φέτα rib eye: ροδαλή τομή, κρούστα στη μία πλευρά, λίγο λίπος
    const { S, R, seed, rot } = P, r = rng(seed), Lr = R * 0.17 * (0.9 + r() * 0.2), Wr = R * 0.08 * (0.85 + r() * 0.3), o = r() * 256, tap = 0.25 + r() * 0.25;
    const size = Lr * 2.6 + 10, c = Math.cos(rot), s = Math.sin(rot);
    return sprite(size, size, (b, cx, cy) => {
      for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy, u = dx * c + dy * s, v = -dx * s + dy * c;
        const un = u / Lr, wloc = Wr * (1 - tap * un) * (1 + (nz(u * 0.15 + o, o) - 0.5) * 0.3);
        const vn = (v + Math.sin(un * 1.7) * Wr * 0.2) / wloc;
        const k = Math.pow(Math.pow(Math.abs(un), 5) + Math.pow(Math.abs(vn), 5), 0.2) + (nz(x * 0.9 + o, y * 0.9 + o) - 0.5) * 0.12;
        if (k > 1.03) continue;
        const i = y * b.w + x, n = nzh(x * 1.6 + o, y * 1.6 + o), grain = nz(u * 0.22 + o, v * 2 + o);
        const crust = Math.max(sstep(vn > 0 ? 0.55 : 0.75, 0.95, Math.abs(vn)), sstep(0.84, 0.99, Math.abs(un)) * 0.85);
        let col = mix3([0.62, 0.17, 0.17], [0.8, 0.32, 0.32], n * 0.5 + grain * 0.5);
        if (grain > 0.76) col = mix3(col, [0.93, 0.8, 0.74], sstep(0.76, 0.86, grain) * 0.5);
        col = mix3(col, [0.5, 0.3, 0.24], Math.max(sstep(vn > 0 ? 0.15 : 0.4, 0.6, Math.abs(vn)), sstep(0.6, 0.85, Math.abs(un))) * 0.75);
        col = mix3(col, [0.17, 0.085, 0.04], crust * (0.75 + 0.25 * n));
        b.H[i] = 2.4 * S + 1.4 * S * (1 - k * k) + crust * 1.2 * S + (grain - 0.5) * 0.7 * S;
        setPx(b, i, col, clamp((1 - k) * Wr + 0.5, 0, 1), 0.45, 0.6, 0.15);
      }
    }, { shadow: 3 * S, shadowA: 0.5 });
  },
  prosciutto(P) { // λεπτό, διάφανο φύλλο προσούτο σε πτυχές, με λευκό λίπος στη μία άκρη
    const { S, R, seed, rot } = P, r = rng(seed), rad = R * 0.17 * (0.9 + r() * 0.2), el = 1.55 + r() * 0.4, blob = blobFn(r, 5, 0.34), o = r() * 256, ph = r() * TAU, side = r() < 0.5 ? -1 : 1;
    const size = rad * el * 2.6 + 10;
    return sprite(size, size, (b, cx, cy) => blobPiece(b, cx, cy, rad, el, rot, blob, (i, q, u, v, x, y, dist) => {
      const a = clamp(dist + 0.5, 0, 1); if (a <= 0) return;
      const w1 = Math.sin(u / rad * 2.6 + ph + (nz(x * 0.4 + o, y * 0.4 + o) - 0.5) * 2.4), w2 = Math.sin(v / rad * 3.4 + u / rad * 1.2 + ph * 1.7);
      const fold = 0.5 + 0.35 * w1 * w1 * Math.sign(w1) + 0.15 * w2;
      const n = nz(x * 1.2 + o, y * 1.2 + o), mb = nz(u * 0.3 + o, v * 1.4 + o);
      const fat = sstep(0.72, 0.86, q + (nz(x * 0.8 + o * 2, y * 0.8) - 0.5) * 0.18) * sstep(-0.15, 0.35, side * v / rad);
      let col = mix3([0.7, 0.24, 0.27], [0.92, 0.52, 0.52], n * 0.4 + mb * 0.2 + fold * 0.4);
      if (mb > 0.7) col = mix3(col, [0.97, 0.84, 0.82], sstep(0.7, 0.82, mb) * 0.55);
      col = mix3(col, [0.98, 0.9, 0.86], fat * 0.95);
      b.H[i] = (2 + 5 * fold) * S * (1 - q * q * 0.4) + fat * 0.6 * S;
      setPx(b, i, col, a * (0.86 + fat * 0.12), 0.55, 0.55, 0.5);
    }), { shadow: 4 * S, shadowA: 0.38 });
  },
  rocket(P) { // ρόκα: πτεροσχιδή φύλλα με πλευρικούς λοβούς και μεγάλο ακραίο λοβό
    const { S, R, seed, rot } = P, r = rng(seed), L = R * 0.17 * (0.8 + r() * 0.4), o = r() * 256, bend = (r() - 0.5) * 0.5;
    const nL = 2 + (r() * 2 | 0), lobes = [];
    for (let k = 0; k < nL; k++) for (const sd of [-1, 1]) lobes.push({ t: 0.13 + k * (0.42 / nL) + (r() - 0.5) * 0.05, w: (0.24 + r() * 0.1) * (0.8 + k * 0.12), sd });
    const size = L * 2.5 + 8, c = Math.cos(rot), s = Math.sin(rot);
    return sprite(size, size, (b, cx, cy) => {
      for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy, u = (dx * c + dy * s) / L, v = (-dx * s + dy * c) / L - bend * u * u;
        if (u < -1.12 || u > 1) continue;
        const i = y * b.w + x;
        if (u < -0.9) { if (Math.abs(v) > 0.03) continue; b.H[i] = 1.4 * S; setPx(b, i, [0.48, 0.62, 0.32], 1, 0.3, 0.2); continue; }
        const t = (u + 0.9) / 1.9, av = Math.abs(v), sd = v < 0 ? -1 : 1;
        let hw = 0.022 + 0.02 * t;
        if (t > 0.5) hw = Math.max(hw, 0.25 * Math.sqrt(Math.max(0, 1 - ((t - 0.77) / 0.24) ** 2)));
        for (const l of lobes) if (l.sd === sd) { const tc = l.t + av * 0.22, g = Math.exp(-(((t - tc) / 0.075) ** 2)); hw = Math.max(hw, l.w * Math.pow(g, 0.6)); }
        const q = av / hw; if (q > 1.03) continue;
        const mid = Math.exp(-((v / 0.022) ** 2)), n = nz(x * 1.1 + o, y * 1.1 + o);
        b.H[i] = 3.2 * S * Math.pow(Math.max(0, 1 - q * q), 0.45) - mid * 0.5 * S + n * 0.8 * S;
        const col = mix3(mix3([0.08, 0.22, 0.05], [0.22, 0.45, 0.12], (1 - q) * 0.55 + n * 0.45), [0.5, 0.66, 0.32], mid * 0.7);
        setPx(b, i, col, clamp((hw - av) * L + 0.5, 0, 1), 0.45, 0.45, 0.15);
      }
    }, { shadow: 2.8 * S, shadowA: 0.55 });
  },
  dollop(P) { // μασκαρπόνε σε τούφα με στροβιλισμό
    const { S, R, seed, rot } = P, r = rng(seed), rad = R * 0.12 * (0.85 + r() * 0.3), blob = blobFn(r, 4, 0.16), o = r() * 256;
    const size = rad * 2.6 + 10;
    return sprite(size, size, (b, cx, cy) => blobPiece(b, cx, cy, rad, 1, rot, blob, (i, q, u, v, x, y, dist) => {
      const a = clamp(dist + 0.5, 0, 1); if (a <= 0) return;
      const sw = Math.sin(Math.atan2(v, u) * 2 + q * 11);
      b.H[i] = 8 * S * Math.pow(Math.max(0, 1 - q * q), 0.75) + sw * 1.1 * S * (1 - q);
      setPx(b, i, mix3([0.93, 0.9, 0.83], [1, 0.995, 0.975], 0.6 + 0.4 * nz(x + o, y + o)), a, 0.5, 0.4, 0.5);
    }), { shadow: 3.4 * S, shadowA: 0.42, ao: 0.06 });
  },
};

/* ---------- layers πλήρους μεγέθους (μικρά υλικά, περιχύσεις) ---------- */
function layerStamps(sh, items, o) { // items: [{x,y,r,fill(b,i,q,dx,dy)}]
  const { N } = sh, b = Buf(N, N);
  for (const it of items) {
    const rr = it.r * 1.3;
    for (let y = Math.max(0, Math.floor(it.y - rr)); y < Math.min(N, Math.ceil(it.y + rr)); y++) for (let x = Math.max(0, Math.floor(it.x - rr)); x < Math.min(N, Math.ceil(it.x + rr)); x++) {
      const dx = x + 0.5 - it.x, dy = y + 0.5 - it.y; it.fill(b, y * N + x, dx, dy, x, y);
    }
  }
  return b;
}
function tubeLayer(sh, paths, w, col, alpha, gl, gs) { // περίχυμα σαν σωληνάκι, με σταγόνες
  const { N } = sh, b = Buf(N, N);
  for (const pts of paths) {
    for (let k = 0; k < pts.length - 1; k++) {
      const [x0, y0, w0] = pts[k], [x1, y1, w1] = pts[k + 1], len = Math.hypot(x1 - x0, y1 - y0), steps = Math.max(1, Math.ceil(len / 0.8));
      for (let j = 0; j <= steps; j++) {
        const t = j / steps, px = mix(x0, x1, t), py = mix(y0, y1, t), ww = w * mix(w0 || 1, w1 || 1, t), rr = ww + 1;
        for (let y = Math.max(0, Math.floor(py - rr)); y < Math.min(N, Math.ceil(py + rr)); y++) for (let x = Math.max(0, Math.floor(px - rr)); x < Math.min(N, Math.ceil(px + rr)); x++) {
          const d = Math.hypot(x + 0.5 - px, y + 0.5 - py); if (d > ww + 0.6) continue;
          const i = y * N + x, h = ww * 0.75 * Math.sqrt(Math.max(0, 1 - (d / ww) ** 2)), a = clamp(ww - d + 0.6, 0, 1);
          if (h > b.H[i] || a > b.A[i]) { if (h > b.H[i]) b.H[i] = h; b.A[i] = Math.max(b.A[i], a * alpha); b.R[i] = col[0]; b.G[i] = col[1]; b.B[i] = col[2]; b.GL[i] = gl; b.GS[i] = gs; }
        }
      }
    }
  }
  return b;
}

/* ---------- ανάλυση υλικών από την περιγραφή ---------- */
const TYPES = [
  [/ντομάτ|tomato/, 'tomato'], [/λευκή σάλτσα|white sauce/, 'white'], [/πέστο φιστ|pistachio pesto/, 'pistpesto'], [/pesto|πέστο/, 'pesto'],
  [/κρέμα nutella|nutella cream/, 'nutcream'], [/mascarpone|μασκαρπ/, 'mascarpone'], [/nutella/, 'nutella'], [/κουκουν|pine nut/, 'pine'],
  [/παρμεζ|parmesan/, 'parmesan'], [/mozzarella|μοτσαρ/, 'mozz'], [/στρατσ|stracc/, 'stracc'], [/μανιτ|mushroom/, 'mush'],
  [/τρούφ|truffle/, 'truffle'], [/ελαιόλαδ|olive oil/, 'oil'], [/spianata|σπιανάτ/, 'spianata'], [/chilli/, 'chilli'],
  [/μορταδ|mortadel/, 'mortadella'], [/φιστίκ|pistachio/, 'pist'], [/rib eye/, 'ribeye'], [/κιμά|angus|mince/, 'mince'],
  [/ροζ πιπ|pink pepper/, 'pinkpep'], [/προσούτ|prosciutto/, 'prosciutto'], [/ρόκα|rocket|arugula/, 'rocket'], [/βασιλ|basil/, 'basil'],
];
const PHASE = { tomato: 0, white: 0, pesto: 0, pistpesto: 0, parmesan: 1, mozz: 1, mush: 2, spianata: 2, mince: 2, pist: 4 };
function parse(parts) {
  const out = [];
  parts.forEach((p, i) => {
    const l = p.toLowerCase(), t = TYPES.find(([re]) => re.test(l));
    if (!t) return;
    out.push({ type: t[1], i, ph: PHASE[t[1]] == null ? 3 : PHASE[t[1]] });
  });
  out.sort((a, b) => a.ph - b.ph || a.i - b.i);
  // γλυκιά πίτσα (μασκαρπόνε + Nutella χωρίς κρέμα από κάτω): πρώτα άπλωμα Nutella, μετά μασκαρπόνε, και από πάνω περίχυμα Nutella
  const nut = out.find(s => s.type === 'nutella'), masc = out.findIndex(s => s.type === 'mascarpone');
  if (nut && masc >= 0 && !out.some(s => s.type === 'nutcream')) out.splice(masc, 0, { type: 'nutcream', i: nut.i, ph: 3, extra: true });
  out.forEach((s, k) => { s.k = k; });
  return out;
}

/* ---------- διάταξη: συμμετρικά δαχτυλίδια + κέντρο ή ηλίανθος ---------- */
function layout(sh, n, f, r, rot0) {
  const P = [], at = (a, k) => sh.at(a, k);
  if (n > 18) { const ga = 2.39996; for (let k = 0; k < n; k++) { const kk = f * Math.sqrt((k + 0.5) / n) * (0.97 + r() * 0.06), a = rot0 + k * ga + (r() - 0.5) * 0.12; P.push(at(a, kk).concat(a)); } return P; }
  const centre = n >= 5 || n === 1; if (centre) P.push([sh.cx + (r() - 0.5) * 3, sh.cy + (r() - 0.5) * 3, rot0]);
  let rem = n - (centre ? 1 : 0); if (!rem) return P;
  const m = rem <= 7 ? 1 : rem <= 13 ? 2 : 3, w = m * (m + 1) / 2, cnt = [];
  for (let j = 1; j <= m; j++) cnt.push(Math.max(3, Math.round(rem * j / w)));
  cnt[m - 1] += rem - cnt.reduce((a, b) => a + b, 0);
  cnt.forEach((c, j) => {
    const rr = m === 1 ? f * 0.62 : f * (0.36 + 0.62 * (j / (m - 1))), off = rot0 + j * (Math.PI / c), st = TAU / c;
    for (let i = 0; i < c; i++) { const a = off + i * st + (r() - 0.5) * 0.12 * st; P.push(at(a, rr * (0.96 + r() * 0.08)).concat(a)); }
  });
  return P;
}


function irregularPath(x, sh, rf, rot, wob, seed) { // κλειστό σχήμα ακολουθώντας το περίγραμμα
  x.beginPath();
  for (let k = 0; k <= 72; k++) { const th = k / 72 * TAU, rr = sh.edge(th) * rf * (1 + wob * (nz(seed + Math.cos(th + rot) * 9, seed + Math.sin(th + rot) * 9) - 0.5)); const px = sh.cx + Math.cos(th) * rr, py = sh.cy + Math.sin(th) * rr; k ? x.lineTo(px, py) : x.moveTo(px, py); }
  x.closePath();
}
function clipPizza(x, sh) { irregularPath(x, sh, 0.985, 0, 0, 0); x.clip(); }
function plateShadow(x, sh, k) {
  const { cx, cy, N } = sh, rx = (sh.pinsa ? sh.a : sh.a) * 1.02 * k, ry = (sh.pinsa ? sh.b : sh.a) * 1.02 * k;
  x.save(); x.translate(cx + N * 0.012, cy + N * 0.022); x.scale(1, ry / rx);
  const g = x.createRadialGradient(0, 0, rx * 0.7, 0, 0, rx * 1.06);
  g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(0.75, 'rgba(0,0,0,.32)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.beginPath(); x.arc(0, 0, rx * 1.06, 0, TAU); x.fill(); x.restore();
}

/* ---------- παραγωγή όλων των εικόνων μιας πίτσας (τρέχει στον Worker) ---------- */
function shapeInfo(sh) { return { N: sh.N, S: sh.S, cx: sh.cx, cy: sh.cy, a: sh.a, b: sh.b, pinsa: sh.pinsa, rim: sh.rim, tab: sh.tab }; }
function shapeFromInfo(I) {
  const T = I.tab.length - 1, tab = I.tab;
  const edge = th => { let f = (th / TAU) * T; f = ((f % T) + T) % T; const i = f | 0, t = f - i; return tab[i] + (tab[i + 1] - tab[i]) * t; };
  const sh = Object.assign({}, I, { edge });
  sh.inner = th => edge(th) - sh.rim * 1.08;
  sh.at = (th, f) => { const rr = sh.inner(th) * f; return [sh.cx + Math.cos(th) * rr, sh.cy + Math.sin(th) * rr]; };
  return sh;
}
async function build(spec, emit, ctl) {
  if (!NZ) buildNoise();
  const y = async () => { await ctl.yieldF(); return ctl.cancelled(); };
  const out = ctl.out;
  const N = spec.N, seed = hashStr(spec.id), r = rng(seed), sh = Shape(spec.kind, N, seed ^ 0x9e37), S = sh.S, R = sh.inner(0) + sh.rim;
  const steps = parse(spec.parts);
  const cv = (b, base) => toCanvas(shade(b, base ? { ao: 0.06, aoR: Math.max(2, Math.round(5 * S)), cast: 1, castStep: Math.max(1, 1.6 * S) } : {}));
  const dRaw = dough(sh, seed + 11, false);
  await emit('dough', { shape: shapeInfo(sh), doughRaw: await out(cv(dRaw, true)) });
  if (await y()) return;
  const preSp = steps.filter(s => s.ph === 0);
  for (const s of steps) if (s.type === 'nutcream') s.spreadMode = true; // η μασκαρπόνε μπαίνει πάντα σε τούφες
  let rawBuf = dRaw, sauceRaw = null;
  for (const s of preSp) { rawBuf = cloneBuf(rawBuf); spread(rawBuf, sh, seed + 101 + s.i, s.type, false); }
  if (preSp.length) sauceRaw = cv(rawBuf, true);
  if (await y()) return;
  let dBaked = null;
  const rot0 = r() * TAU, inn = spec.kind === 'pinsa' ? 0.8 : 0.86;
  const items = [];
  let A = { sauceRaw };
  const ser = async it => ({ k: it.step.k, type: it.type, anim: it.anim, post: it.post, shadowed: !!it.shadowed, width: it.width || 0, paths: it.paths || null,
    canvas: it.canvas ? await out(it.canvas) : null,
    pieces: it.pieces ? await Promise.all(it.pieces.map(async p => ({ x: p.x, y: p.y, raw: { c: await out(p.raw.c), ox: p.raw.ox, oy: p.raw.oy } }))) : null });
  let bakedC = null;
  const doBake = async () => { // ψημένη βάση + ψημένα υλικά του φούρνου
    await emit('pre', { items: await Promise.all(items.map(ser)) });
    if (await y()) return true;
    if (!dBaked) { dBaked = dough(sh, seed + 11, true); for (const s of preSp) spread(dBaked, sh, seed + 101 + s.i, s.type, true); }
    const bakedBase = cv(dBaked, true);
    bakedC = mkCanvas(N, N); const bx = bakedC.getContext('2d');
    bx.drawImage(bakedBase, 0, 0); bx.save(); clipPizza(bx, sh);
    for (const it of items) {
      if (it.bakedCanvas) bx.drawImage(it.bakedCanvas, 0, 0);
      if (it.pieces) for (const p of it.pieces) { const s2 = p.baked || p.raw; bx.drawImage(s2.c, Math.round(p.x - s2.ox), Math.round(p.y - s2.oy)); }
    }
    bx.restore();
    await emit('baked', { baked: await out(bakedC, true) });
    return y();
  };
  let bakedDone = false;
  for (const s of steps) {
    const post = s.ph >= 3;
    if (post && !bakedDone) { bakedDone = true; if (await doBake()) return; items.length = 0; }
    if (post && !dBaked) { dBaked = dough(sh, seed + 11, true); for (const s2 of preSp) spread(dBaked, sh, seed + 101 + s2.i, s2.type, true); }
    const it = { step: s, type: s.type, post, S };
    const piece = (kind, pts, extra) => pts.map(([x, yy, a], k) => {
      const P = Object.assign({ S, R, seed: seed + s.i * 997 + k * 31, rot: a + (extra && extra.rotOff != null ? extra.rotOff : r() * TAU) }, extra || {});
      const raw = PIECES[kind](Object.assign({}, P, { baked: false }));
      const bk = post ? null : PIECES[kind](Object.assign({}, P, { baked: true }));
      return { x, y: yy, raw, baked: bk };
    });
    switch (s.type) {
      case 'tomato': case 'white': case 'pesto': case 'pistpesto': it.anim = 'ladle'; it.canvas = sauceRaw; break;
      case 'nutcream': case 'mascarpone':
        if (s.spreadMode) { it.anim = 'ladle'; const L = spread(dBaked, sh, seed + 301 + s.i, 'nutcream', true, true); it.canvas = cv(L, true); }
        else { it.anim = 'drop'; it.pieces = piece('dollop', layout(sh, spec.kind === 'pinsa' ? 7 : 8, inn * 0.95, r, rot0)); }
        break;
      case 'mozz': it.anim = 'drop'; it.pieces = piece('mozz', layout(sh, spec.kind === 'pinsa' ? 11 : 12, inn * 0.97, r, rot0 + 0.3)); break;
      case 'mush': it.anim = 'drop'; it.pieces = piece('mush', layout(sh, 46, inn * 0.8, r, rot0)); break;
      case 'spianata': it.anim = 'drop'; it.pieces = piece('spianata', layout(sh, spec.kind === 'pinsa' ? 8 : 9, inn * 0.96, r, rot0 + 0.6)); break;
      case 'mince': it.anim = 'drop'; it.pieces = piece('mince', layout(sh, 19, inn * 0.95, r, rot0 + 1.1)); break;
      case 'chilli': it.anim = 'drop'; it.pieces = piece('chilli', layout(sh, spec.kind === 'pinsa' ? 11 : 14, inn * 0.94, r, rot0 + 0.2)); break;
      case 'mortadella': { it.anim = 'drop'; const pts = layout(sh, 7, inn * 0.98, r, rot0 + 0.4).slice(1); it.pieces = piece('mortadella', pts, { rotOff: Math.PI / 2 }); break; }
      case 'stracc': { it.anim = 'drop'; const pts = layout(sh, 7, inn * 0.98, r, rot0 + 0.4 + Math.PI / 6); it.pieces = piece('stracc', pts); A.straccPts = pts; break; }
      case 'ribeye': it.anim = 'drop'; it.pieces = piece('ribeye', layout(sh, 6, inn * 0.72, r, rot0 + 0.9).slice(1), { rotOff: Math.PI / 2 }); break;
      case 'prosciutto': it.anim = 'drop'; it.pieces = piece('prosciutto', layout(sh, 7, inn * 0.95, r, rot0 + 0.2), { rotOff: Math.PI / 2 }); break;
      case 'rocket': it.anim = 'drop'; it.pieces = piece('rocket', layout(sh, 24, inn * 0.72, r, rot0)); break;
      case 'basil': {
        it.anim = 'drop';
        const pts = layout(sh, 5, inn * 0.82, r, rot0 + 0.7).slice(1);
        const sprig = [0, 1, 2].map(k => { const a = rot0 + k * 2.15 + 0.3; return [sh.cx + Math.cos(a) * R * 0.075, sh.cy + Math.sin(a) * R * 0.075, a]; });
        it.pieces = piece('basil', pts).concat(sprig.map(([x, yy, a], k) => ({ x, y: yy, raw: PIECES.basil({ S, R, seed: seed + 777 + k, rot: a, big: true, baked: false }), baked: null })));
        break;
      }
      case 'pist': {
        it.anim = 'drop';
        const pts = (A.straccPts || layout(sh, 7, inn * 0.8, r, rot0)).map(p => [p[0] + (r() - 0.5) * 4 * S, p[1] - 2 * S, 0]);
        const extra = layout(sh, 10, inn * 0.9, r, rot0 + 0.33).slice(1);
        it.pieces = pts.map(([x, yy], k) => ({ x, y: yy, raw: PIECES.pistpile({ S, R, seed: seed + 5000 + k }), baked: null }))
          .concat(extra.map(([x, yy], k) => ({ x, y: yy, raw: PIECES.pistpile({ S, R, seed: seed + 6000 + k, small: true }), baked: null })));
        break;
      }
      case 'parmesan': {
        it.anim = 'fall';
        const pts = layout(sh, 340, inn * 0.98, r, rot0), cols = [[0.99, 0.94, 0.74], [0.97, 0.9, 0.66], [1, 0.97, 0.86]];
        const mk = baked => layerStamps(sh, pts.filter((p, k) => !baked || k % 4 === 0).map(([x, yy], k) => {
          const rr = (0.8 + r() * 1.2) * S * (baked ? 0.8 : 1), el = 1.5 + r() * 1.5, ro = r() * TAU, cc = Math.cos(ro), ss = Math.sin(ro), c = cols[k % 3];
          return { x: x + (r() - 0.5) * 10 * S, y: yy + (r() - 0.5) * 10 * S, r: rr * el, fill: (b, i, dx, dy) => {
            const u = (dx * cc + dy * ss) / el, v = -dx * ss + dy * cc, q = Math.hypot(u, v) / rr; if (q > 1) return;
            b.H[i] = Math.max(b.H[i], 0.9 * S * (1 - q * q)); setPx(b, i, baked ? [0.86, 0.66, 0.34] : c, clamp((1 - q) * rr * 1.5, 0, 1) * (baked ? 0.55 : 1), 0.2, 0.05);
          } };
        }), {});
        it.canvas = cv(mk(false)); it.bakedCanvas = cv(mk(true));
        break;
      }
      case 'pinkpep': case 'pine': {
        it.anim = 'fall';
        const pine = s.type === 'pine', pts = layout(sh, pine ? 30 : 38, inn * 0.92, r, rot0 + 0.5);
        const L = layerStamps(sh, pts.map(([x, yy]) => {
          const rr = pine ? (6.4 + r() * 1.6) * S : (4 + r() * 0.9) * S, ro = r() * TAU, cc = Math.cos(ro), ss = Math.sin(ro);
          return { x, y: yy, r: rr * 1.6, fill: (b, i, dx, dy) => {
            const u = dx * cc + dy * ss, v = -dx * ss + dy * cc;
            const q = pine ? Math.hypot(u / rr, v / (rr * (0.42 + 0.18 * (u / rr)))) : Math.hypot(u, v) / rr; if (q > 1) return;
            const h = (pine ? 3 : 3.2) * S * Math.sqrt(1 - q * q) + 2 * S;
            if (h < b.H[i]) return; b.H[i] = h;
            const col = pine ? mix3([0.96, 0.86, 0.62], [0.74, 0.5, 0.24], sstep(0.3, 1, Math.abs(u / rr)) * 0.85) : mix3([0.7, 0.12, 0.2], [0.93, 0.36, 0.44], 1 - q);
            setPx(b, i, col, clamp((1 - q) * rr + 0.5, 0, 1), 0.35, pine ? 0.25 : 0.6, 0.15);
          } };
        }), {});
        it.canvas = toCanvas(shade(L, {}));
        it.shadowed = true;
        break;
      }
      case 'truffle': case 'oil': case 'nutella': {
        it.anim = 'draw';
        const isN = s.type === 'nutella', paths = [];
        if (isN) {
          const rows = 6, rotN = -0.35 + (r() - 0.5) * 0.2, pts = [];
          for (let j = 0; j <= 520; j++) {
            const t = j / 520, yy = -0.74 + 1.48 * t + Math.sin(t * 23 + 1.3) * 0.012;
            const half = Math.sqrt(Math.max(0, 0.86 * 0.86 - yy * yy)) * 0.94;
            const xx = Math.sin(t * Math.PI * rows * 2 + Math.PI / 2) * half * (0.92 + 0.08 * Math.sin(t * 9));
            pts.push([xx, yy, j]);
          }
          const cr = Math.cos(rotN), sr = Math.sin(rotN), Rx = sh.inner(0), Ry = sh.inner(Math.PI / 2);
          paths.push(pts.map(([x, yy, j]) => [sh.cx + (x * cr - yy * sr) * Rx, sh.cy + (x * sr + yy * cr) * Ry, 0.75 + 0.5 * nz(j * 0.05 + 9, 3.3)]));
          const L = tubeLayer(sh, paths, 9.5 * S, [0.16, 0.07, 0.03], 1, 0.75, 1.3);
          it.canvas = toCanvas(shade(L, { sh2: 70 }));
          it.width = 10 * S;
        } else {
          for (let k = 0; k < 3; k++) {
            const pts = [], ph = r() * TAU, y0 = -0.45 + k * 0.45;
            for (let j = 0; j <= 70; j++) { const t = j / 70, x = -0.72 + 1.44 * t, yy = y0 + Math.sin(t * 6 + ph) * 0.1; if (Math.hypot(x, yy) < 0.84) pts.push([sh.cx + x * sh.inner(0), sh.cy + yy * sh.inner(Math.PI / 2), 0.6 + 0.9 * nz(j * 0.7 + k * 40, 7)]); }
            if (pts.length > 2) paths.push(pts);
          }
          const drops = []; for (let k = 0; k < 16; k++) { const [px, py] = sh.at(r() * TAU, Math.sqrt(r()) * 0.82); drops.push([[px, py, 1.6 + r()], [px + 0.5, py + 0.3, 1.6 + r()]]); }
          const col = s.type === 'truffle' ? [0.8, 0.58, 0.18] : [0.76, 0.68, 0.22];
          const L = tubeLayer(sh, paths.concat(drops), 1.8 * S, col, 0.22, 0.9, 1.8);
          it.canvas = toCanvas(shade(L, { sh2: 90, specAlpha: 1.1 }));
          it.width = 3 * S;
        }
        it.paths = paths;
        break;
      }
      default: continue;
    }
    items.push(it);
    if (await y()) return;
  }
  if (!bakedDone) { bakedDone = true; if (await doBake()) return; items.length = 0; }
  // τελική εικόνα
  const fin = mkCanvas(N, N), fx = fin.getContext('2d'); fx.drawImage(bakedC, 0, 0);
  fx.save(); clipPizza(fx, sh);
  for (const it of items) drawItemFinal(fx, it, S);
  fx.restore();
  await emit('post', { items: await Promise.all(items.map(ser)), final: await out(fin, true) });
}
function drawItemFinal(x, it, S) {
  if (it.pieces) for (const p of it.pieces) x.drawImage(p.raw.c, Math.round(p.x - p.raw.ox), Math.round(p.y - p.raw.oy));
  else if (it.canvas) {
    if (it.shadowed) { x.save(); x.shadowColor = 'rgba(30,12,2,.5)'; x.shadowBlur = 2 * S; x.shadowOffsetX = S; x.shadowOffsetY = 1.4 * S; x.drawImage(it.canvas, 0, 0); x.restore(); }
    else x.drawImage(it.canvas, 0, 0);
  }
}
return { build, parse, shapeFromInfo, irregularPath, clipPizza, plateShadow, drawItemFinal, nz, ensureNoise: () => { if (!NZ) buildNoise(); }, sstep, clamp, mix, rng, TAU, PIECES, Shape, dough, spread, shade };
}

/* ======================= κύριο νήμα: worker, cache, animation ======================= */
const E = ENGINE();
const TAU = Math.PI * 2, clamp = E.clamp, sstep = E.sstep, mix = E.mix;
const mkC = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const easeOut = t => 1 - Math.pow(1 - t, 3);
const yieldMain = () => new Promise(res => requestAnimationFrame(() => setTimeout(res, 0)));

/* worker (αν υποστηρίζεται OffscreenCanvas) — αλλιώς ο ίδιος κώδικας στο κύριο νήμα */
let worker = null, workerOK = null, jobSeq = 0;
const jobs = new Map();
function getWorker() {
  if (workerOK === false) return null;
  if (worker) return worker;
  try {
    if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined' || typeof createImageBitmap === 'undefined') throw 0;
    const t = new OffscreenCanvas(2, 2); if (!t.getContext('2d')) throw 0;
    const src = `'use strict';const E=(${ENGINE.toString()})();const cancelled=new Set();
self.onmessage=async e=>{const d=e.data;if(d.cancel){cancelled.add(d.cancel);return}
const id=d.id;const bm=[];const collect=o=>{if(!o||typeof o!=='object')return;if(o instanceof ImageBitmap){bm.push(o);return}if(Array.isArray(o)){o.forEach(collect);return}for(const k in o)collect(o[k])};
try{await E.build(d.spec,async(stage,payload)=>{bm.length=0;collect(payload);self.postMessage({id,stage,payload},bm.slice())},{yieldF:()=>new Promise(r=>setTimeout(r,0)),cancelled:()=>cancelled.has(id),out:(c)=>createImageBitmap(c)});}
catch(err){self.postMessage({id,error:String(err&&err.stack||err)})}};`;
    worker = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
    worker.onmessage = e => { const d = e.data, j = jobs.get(d.id); if (!j) return; if (d.error) { console.warn('[pizza worker]', d.error); fallbackJob(d.id); return; } j.onStage(d.stage, d.payload); if (d.stage === 'post') jobs.delete(d.id); };
    worker.onerror = e => { console.warn('[pizza worker] off', e.message); workerOK = false; worker = null; [...jobs.keys()].forEach(fallbackJob); };
    workerOK = true;
    return worker;
  } catch (e) { workerOK = false; return null; }
}
function fallbackJob(id) {
  const j = jobs.get(id); if (!j) return;
  workerOK = false; worker = null;
  runMain(id, j);
}
function runMain(id, j) {
  E.build(j.spec, async (stage, payload) => { if (!j.dead) j.onStage(stage, payload); if (stage === 'post') jobs.delete(id); },
    { yieldF: yieldMain, cancelled: () => !!j.dead, out: async c => c }).catch(err => console.warn('[pizza]', err));
}
/* cache των τελευταίων πιτσών (όλα τα στάδια) */
const CACHE = new Map();
const keyOf = spec => spec.id + '|' + spec.N + '|' + spec.parts.join('·');
function request(spec, onStage) {
  const key = keyOf(spec), hit = CACHE.get(key);
  if (hit && hit.done) { const st = hit.stages.slice(); Promise.resolve().then(() => st.forEach(([s, p]) => onStage(s, p))); return () => {}; }
  const id = ++jobSeq, rec = { stages: [], done: false };
  const j = { spec, dead: false, onStage: (s, p) => { rec.stages.push([s, p]); if (s === 'post') { rec.done = true; CACHE.set(key, rec); while (CACHE.size > 3) { const k = CACHE.keys().next().value; const old = CACHE.get(k); CACHE.delete(k); free(old); } } if (!j.dead) onStage(s, p); } };
  jobs.set(id, j);
  const w = getWorker();
  if (w) w.postMessage({ id, spec }); else runMain(id, j);
  return () => { j.dead = true; jobs.delete(id); if (worker) worker.postMessage({ cancel: id }); };
}
function free(rec) { // ελευθέρωση μνήμης των ImageBitmap
  const walk = o => { if (!o || typeof o !== 'object') return; if (typeof ImageBitmap !== 'undefined' && o instanceof ImageBitmap) { o.close && o.close(); return; } if (Array.isArray(o)) { o.forEach(walk); return; } for (const k in o) walk(o[k]); };
  if (rec) rec.stages.forEach(([, p]) => walk(p));
}

/* χρονοδιάγραμμα από τα υλικά (χωρίς να περιμένουμε τις εικόνες) */
const SPREAD_T = { tomato: 1, white: 1, pesto: 1, pistpesto: 1, nutcream: 1 };
function animOf(type) { return SPREAD_T[type] ? 'ladle' : (type === 'parmesan' || type === 'pinkpep' || type === 'pine') ? 'fall' : (type === 'truffle' || type === 'oil' || type === 'nutella') ? 'draw' : 'drop'; }
function timeline(steps) {
  const SLOT = 0.62, BAKE = 1.35, ev = [{ kind: 'dough', t: 0, d: 0.65, need: 'dough' }];
  let t = 0.5, baked = false, endMax = 0.65;
  for (const s of steps) {
    const post = s.ph >= 3;
    if (post && !baked) { t = Math.max(t, endMax + 0.05); ev.push({ kind: 'bake', t, d: BAKE, need: 'baked' }); t += BAKE + 0.05; baked = true; }
    const anim = animOf(s.type), d = anim === 'ladle' ? 0.85 : anim === 'draw' ? 1.1 : anim === 'fall' ? 0.6 : 0.85;
    ev.push({ kind: 'item', step: s, t, d, need: post ? 'post' : 'pre', post }); endMax = Math.max(endMax, t + d);
    t += anim === 'ladle' ? 0.8 : anim === 'draw' ? 1 : SLOT;
  }
  if (!baked) { t = Math.max(t, endMax + 0.05); ev.push({ kind: 'bake', t, d: BAKE, need: 'baked' }); t += BAKE + 0.05; }
  return { ev, end: Math.max(t, endMax) + 0.4 };
}

const RUNS = new WeakMap();
function cancel(canvas) { const run = RUNS.get(canvas); if (run) { run.cancelled = true; run.stop && run.stop(); } RUNS.delete(canvas); }

/* play(canvas, spec, {labels:{index:text}, bakeLabel, onLabel(text), onDone(), onEnd(), still}) */
function play(canvas, spec, opts) {
  cancel(canvas);
  opts = opts || {};
  E.ensureNoise();
  const run = { cancelled: false }; RUNS.set(canvas, run);
  const N = spec.N; if (canvas.width !== N) { canvas.width = N; canvas.height = N; }
  const x = canvas.getContext('2d');
  const steps = E.parse(spec.parts), TL = timeline(steps);
  const A = { sh: null, items: {}, ready: {} };
  const reduce = opts.still || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const drawFinal = () => { x.clearRect(0, 0, N, N); E.plateShadow(x, A.sh, 1); x.drawImage(A.final, 0, 0); };
  run.stop = request(spec, (stage, p) => {
    if (run.cancelled) return;
    if (stage === 'dough') { A.sh = E.shapeFromInfo(p.shape); A.doughRaw = p.doughRaw; }
    if (stage === 'pre' || stage === 'post') p.items.forEach(it => { A.items[it.k] = it; });
    if (stage === 'baked') A.baked = p.baked;
    if (stage === 'post') { A.final = p.final; if (reduce) { drawFinal(); RUNS.delete(canvas); opts.onEnd && opts.onEnd(); } }
    A.ready[stage] = true;
  });
  if (reduce) return run;

  let clock = 0, last = 0, wait = 0, steam = [], preSnap = null, drawMask = null, lastLabel = -1;
  const acc = mkC(N, N), ax = acc.getContext('2d'), committed = new Set();
  let accStage = 'pre';
  const say = (k, txt) => { if (k !== lastLabel) { lastLabel = k; opts.onLabel && opts.onLabel(txt); } };
  const clip = ctx => E.clipPizza(ctx, A.sh);
  function drawPieceAnim(ctx, p, k, spr) {
    const e = easeOut(clamp(k, 0, 1)), sc = 1 + 0.3 * (1 - e) - (k > 0.72 && k < 1 ? Math.sin((k - 0.72) / 0.28 * Math.PI) * 0.03 : 0);
    const dy = -16 * A.sh.S * (1 - e) * (1 - e);
    ctx.save(); ctx.globalAlpha = sstep(0, 0.35, k); ctx.translate(p.x, p.y + dy); ctx.scale(sc, sc);
    ctx.drawImage(spr.c, -spr.ox, -spr.oy); ctx.restore();
  }
  function drawItem(ctx, Ev, k, final) {
    const it = A.items[Ev.step.k]; if (!it) return;
    if (it.anim === 'ladle') {
      if (final || k >= 1) { ctx.drawImage(it.canvas, 0, 0); return; }
      const e = easeOut(clamp(k, 0, 1));
      ctx.save(); E.irregularPath(ctx, A.sh, 0.06 + e * 1.0, e * 4, 0.35 * (1 - e) + 0.08, 40); ctx.clip(); ctx.drawImage(it.canvas, 0, 0); ctx.restore();
      const ang = e * 9, rr = A.sh.inner(ang) * e * 0.85, gx = A.sh.cx + Math.cos(ang) * rr, gy = A.sh.cy + Math.sin(ang) * rr;
      const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, A.sh.rim * 1.3);
      g.addColorStop(0, `rgba(255,240,220,${0.2 * (1 - e)})`); g.addColorStop(1, 'rgba(255,240,220,0)');
      ctx.fillStyle = g; ctx.fillRect(gx - A.sh.rim * 1.3, gy - A.sh.rim * 1.3, A.sh.rim * 2.6, A.sh.rim * 2.6);
    } else if (it.anim === 'drop') {
      const n = it.pieces.length, span = Math.max(0.0001, Ev.d - 0.32);
      ctx.save(); clip(ctx);
      it.pieces.forEach((p, j) => {
        const k0 = final ? 1 : (k * Ev.d - (n > 1 ? (j / (n - 1)) * span : 0)) / 0.32;
        if (k0 <= 0) return;
        if (k0 >= 1) ctx.drawImage(p.raw.c, Math.round(p.x - p.raw.ox), Math.round(p.y - p.raw.oy));
        else drawPieceAnim(ctx, p, k0, p.raw);
      });
      ctx.restore();
    } else if (it.anim === 'fall') {
      const e = final ? 1 : easeOut(clamp(k, 0, 1));
      ctx.save(); clip(ctx); ctx.globalAlpha = e; ctx.translate(0, -10 * A.sh.S * (1 - e));
      if (it.shadowed) { ctx.shadowColor = 'rgba(30,12,2,.5)'; ctx.shadowBlur = 2 * A.sh.S; ctx.shadowOffsetX = A.sh.S; ctx.shadowOffsetY = 1.4 * A.sh.S; }
      ctx.drawImage(it.canvas, 0, 0); ctx.restore();
    } else if (it.anim === 'draw') {
      if (final || k >= 1) { ctx.drawImage(it.canvas, 0, 0); return; }
      const m = drawMask || (drawMask = mkC(N, N)), mx = m.getContext('2d');
      mx.globalCompositeOperation = 'source-over'; mx.clearRect(0, 0, N, N); mx.drawImage(it.canvas, 0, 0);
      mx.globalCompositeOperation = 'destination-in'; mx.lineCap = 'round'; mx.lineJoin = 'round'; mx.lineWidth = it.width * 2.4 + 4; mx.strokeStyle = '#000';
      const total = it.paths.reduce((s, p) => s + p.length - 1, 0), upto = k * total; let c = 0;
      mx.beginPath();
      for (const p of it.paths) { for (let j = 0; j < p.length - 1; j++) { if (c >= upto) break; const f = Math.min(1, upto - c); if (j === 0) mx.moveTo(p[0][0], p[0][1]); mx.lineTo(mix(p[j][0], p[j + 1][0], f), mix(p[j][1], p[j + 1][1], f)); c++; } }
      mx.stroke(); mx.globalCompositeOperation = 'source-over';
      ctx.drawImage(m, 0, 0);
    }
  }
  function frame(now) {
    if (run.cancelled) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
    if (!A.ready.dough) { // απαλό "πιάτο" όσο ετοιμάζεται η ζύμη
      wait += dt; x.clearRect(0, 0, N, N);
      const k = 0.5 + 0.5 * Math.sin(wait * 4), g = x.createRadialGradient(N / 2, N / 2 + N * 0.02, N * 0.1, N / 2, N / 2 + N * 0.02, N * 0.46);
      g.addColorStop(0, `rgba(255,190,120,${0.05 + 0.04 * k})`); g.addColorStop(1, 'rgba(255,190,120,0)'); x.fillStyle = g; x.fillRect(0, 0, N, N);
      requestAnimationFrame(frame); return;
    }
    // το ρολόι σταματά λίγο πριν από ένα στάδιο που δεν έχει έρθει ακόμη (σε αργό κινητό)
    let nc = clock + dt;
    for (const Ev of TL.ev) if (!A.ready[Ev.need] && nc > Ev.t - 0.01) { nc = Math.max(clock, Math.min(nc, Ev.t - 0.01)); break; }
    clock = nc;
    const sh = A.sh;
    x.clearRect(0, 0, N, N);
    const dEv = TL.ev[0], dk = clamp(clock / dEv.d, 0, 1), de = 1 - Math.pow(1 - dk, 3);
    E.plateShadow(x, sh, 0.86 + 0.14 * de);
    const bake = TL.ev.find(e => e.kind === 'bake');
    const inBake = bake && clock >= bake.t && A.ready.baked, bk = inBake ? clamp((clock - bake.t) / bake.d, 0, 1) : 0;
    for (let n = 0; n < TL.ev.length; n++) {
      const Ev = TL.ev[n]; if (committed.has(n) || clock < Ev.t + Ev.d || !A.ready[Ev.need]) continue;
      if (Ev.kind === 'dough') ax.drawImage(A.doughRaw, 0, 0);
      else if (Ev.kind === 'bake') { ax.clearRect(0, 0, N, N); ax.drawImage(A.baked, 0, 0); accStage = 'post'; }
      else if (Ev.kind === 'item' && !(Ev.post === false && accStage === 'post')) drawItem(ax, Ev, 1, true);
      committed.add(n);
    }
    if (!committed.has(0)) {
      x.save(); x.globalAlpha = sstep(0, 0.16, dk); x.translate(sh.cx, sh.cy); const s0 = 0.86 + 0.14 * de + Math.sin(dk * Math.PI) * 0.02; x.scale(s0, s0 * (1 + 0.04 * (1 - de))); x.rotate((1 - de) * -0.25); x.translate(-sh.cx, -sh.cy); x.drawImage(A.doughRaw, 0, 0); x.restore();
    } else if (inBake && bk < 1) {
      if (!preSnap) { preSnap = mkC(N, N); preSnap.getContext('2d').drawImage(acc, 0, 0); }
      x.drawImage(preSnap, 0, 0);
      // ψήσιμο: από την άκρη προς το κέντρο, όπως στον ξυλόφουρνο, με λάμψη φωτιάς
      const f = easeOut(sstep(0.08, 0.92, bk));
      x.save(); x.beginPath(); x.rect(0, 0, N, N); E.irregularPath(x, sh, Math.max(0.001, 1.04 - f * 1.08), bk * 3, 0.22, 77); x.clip('evenodd'); x.drawImage(A.baked, 0, 0); x.restore();
      x.save(); x.globalAlpha = sstep(0.75, 1, bk); x.drawImage(A.baked, 0, 0); x.restore();
      const glow = Math.sin(bk * Math.PI) * (0.85 + 0.15 * Math.sin(clock * 37) * Math.sin(clock * 23));
      x.save(); E.irregularPath(x, sh, 1.06, 0, 0, 0); x.clip(); x.globalCompositeOperation = 'lighter';
      const rr = sh.a, g = x.createRadialGradient(sh.cx, sh.cy - rr * 0.15, rr * 0.5, sh.cx, sh.cy, rr * 1.08);
      g.addColorStop(0, 'rgba(255,120,30,0)'); g.addColorStop(0.78, `rgba(255,110,25,${0.27 * glow})`); g.addColorStop(1, 'rgba(255,80,10,0)');
      x.fillStyle = g; x.fillRect(0, 0, N, N);
      const g2 = x.createLinearGradient(0, sh.cy - rr, 0, sh.cy + rr * 0.2); g2.addColorStop(0, `rgba(255,150,60,${0.16 * glow})`); g2.addColorStop(1, 'rgba(255,150,60,0)');
      x.fillStyle = g2; x.fillRect(0, 0, N, N); x.restore();
      if (!steam.length) { const rs = E.rng(7); for (let k = 0; k < 7; k++) { const th = rs() * TAU, [px, py] = sh.at(th, Math.sqrt(rs()) * 0.8); steam.push({ x: px, y: py, t0: clock + 0.35 + k * 0.22, d: 2.4 + rs() * 1.2, sw: (rs() - 0.5) * 2, r: (26 + rs() * 22) * sh.S }); } }
    } else {
      x.drawImage(acc, 0, 0);
    }
    let lab = null;
    TL.ev.forEach((Ev, n) => {
      if (clock < Ev.t) return;
      if (Ev.kind === 'item') lab = [n, Ev.step.i];
      if (Ev.kind === 'bake') lab = [n, -1];
      if (Ev.kind !== 'item' || committed.has(n) || !A.ready[Ev.need]) return;
      if (Ev.post === false && accStage === 'post') return;
      if (inBake && bk < 1 && !Ev.post) return;
      drawItem(x, Ev, (clock - Ev.t) / Ev.d, false);
    });
    if (lab) say(lab[0], lab[1] < 0 ? opts.bakeLabel : (opts.labels && opts.labels[lab[1]]) || '');
    if (steam.length) {
      x.save(); x.globalCompositeOperation = 'screen';
      for (const s of steam) {
        const k = (clock - s.t0) / s.d; if (k <= 0 || k >= 1) continue;
        const px = s.x + Math.sin(k * 3 + s.sw) * 10 * sh.S + s.sw * k * 14 * sh.S, py = s.y - k * 70 * sh.S, rr = s.r * (0.6 + k * 0.9);
        const g = x.createRadialGradient(px, py, 0, px, py, rr), al = 0.11 * Math.sin(k * Math.PI);
        g.addColorStop(0, `rgba(255,250,240,${al})`); g.addColorStop(1, 'rgba(255,250,240,0)');
        x.fillStyle = g; x.fillRect(px - rr, py - rr, rr * 2, rr * 2);
      }
      x.restore();
    }
    if (clock >= TL.end - 0.35 && !run.doneSent) { run.doneSent = true; opts.onDone && opts.onDone(); }
    const steamEnd = steam.length ? Math.max(...steam.map(s => s.t0 + s.d)) : 0;
    if (clock < Math.max(TL.end, steamEnd) || !A.ready.post) requestAnimationFrame(frame);
    else { drawFinal(); RUNS.delete(canvas); opts.onEnd && opts.onEnd(); }
  }
  requestAnimationFrame(frame);
  return run;
}

/* ακίνητη τελική εικόνα (π.χ. μικρογραφίες) */
function still(spec) {
  E.ensureNoise();
  return new Promise(res => {
    let sh = null;
    request(spec, (stage, p) => {
      if (stage === 'dough') sh = E.shapeFromInfo(p.shape);
      if (stage === 'post') { const c = mkC(spec.N, spec.N), x = c.getContext('2d'); E.plateShadow(x, sh, 1); x.drawImage(p.final, 0, 0); res(c); }
    });
  });
}

window.BQPizza = { play, still, cancel, parse: E.parse, _engine: E, _useWorker: v => { workerOK = v ? null : false; } };
})();
