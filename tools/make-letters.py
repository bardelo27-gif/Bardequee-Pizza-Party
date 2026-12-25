#!/usr/bin/env python3
"""Φτιάχνει τα γράμματα της αρχικής σε πολλές γραμματοσειρές.
    ελληνικά  «Ο χώρος σου. Η φωτιά μας.»  assets/bq-fall-el.js (η πρώτη γραμματοσειρά) και assets/bq-fall-fonts-el.js (οι υπόλοιπες)
    αγγλικά   «Your Place. Our Fire.»      assets/bq-fall-fonts.js (η πρώτη, η Bagel Fat One, είναι μέσα στο assets/bq-fall.js)

Τα αρχεία των γραμματοσειρών δεν μπαίνουν στο site, μόνο τα σχήματα από τα γράμματα της φράσης.
Κατεβαίνουν μία φορά σε έναν προσωρινό φάκελο, από το npm:
    mkdir -p /tmp/fonts && cd /tmp/fonts
    for f in shrikhand alfa-slab-one ...; do npm pack @fontsource/$f; mkdir -p $f; tar xzf fontsource-$f-*.tgz -C $f; done
    pip install fonttools brotli uharfbuzz shapely
    python3 tools/make-letters.py /tmp/fonts el
    python3 tools/make-letters.py /tmp/fonts en

Για κάθε γράμμα: d το σχήμα (100 μονάδες = το ύψος του F, y = 0 στη γραμμή βάσης), t πού είναι η κορυφή, p ως δύο κυρτά στερεά που συγκρούονται.
R: οι δύο γραμμές, πρώτα η κάτω. w πλάτος, t ύψος, g κάθε γράμμα και πού αρχίζει. l: πόσο πιο ψηλά πατάει η πάνω γραμμή.
"""
import sys, os, io, glob, json, math
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.basePen import decomposeQuadraticSegment
from shapely.geometry import Polygon, MultiPolygon, box
from shapely.ops import unary_union
from shapely import affinity

# αριθμός: φάκελος, βάρος και στυλ, όνομα. Στα αγγλικά το 1 είναι η Bagel Fat One, μέσα στο assets/bq-fall.js
EN = [(2, 'shrikhand', '400-normal', 'Shrikhand'), (3, 'grenze-gotisch', '900-normal', 'Grenze Gotisch'), (4, 'dela-gothic-one', '400-normal', 'Dela Gothic One'), (5, 'caprasimo', '400-normal', 'Caprasimo'),
      (6, 'alfa-slab-one', '400-normal', 'Alfa Slab One'), (7, 'spicy-rice', '400-normal', 'Spicy Rice'), (8, 'abril-fatface', '400-normal', 'Abril Fatface'), (9, 'bungee', '400-normal', 'Bungee')]
EL = [(1, 'playpen-sans', '800-normal', 'Playpen Sans'), (2, 'literata', '900-italic', 'Literata'), (3, 'tektur', '900-normal', 'Tektur'), (4, 'oi', '400-normal', 'Oi'), (5, 'noto-serif-display', '900-normal', 'Noto Serif Display'),
      (6, 'sofia-sans-extra-condensed', '1000-normal', 'Sofia Sans Extra Condensed'), (7, 'piazzolla', '900-italic', 'Piazzolla'), (8, 'advent-pro', '900-italic', 'Advent Pro'), (9, 'vollkorn', '900-normal', 'Vollkorn')]
WORD, GAP, LEAD = 29.6, 6.0, 15      # WORD: κενό ανάμεσα στις λέξεις · GAP: ανάμεσα στα γράμματα · LEAD: ανάμεσα στις δύο γραμμές


def num(v):
    s = f'{v:.1f}'
    if s.endswith('.0'): s = s[:-2]
    if s == '-0': s = '0'
    return s.replace('-0.', '-.').lstrip('0') if s.startswith('0.') else s.replace('-0.', '-.')


def join(vals):
    out = ''
    for v in vals:
        s = num(v); out += s if not out or s[0] == '-' else ' ' + s
    return out


class Font:
    def __init__(self, path, tall='F'):      # tall: το γράμμα που έχει ύψος 100
        f = TTFont(path); f.flavor = None; b = io.BytesIO(); f.save(b)
        self.tt = f; self.gs = f.getGlyphSet(); self.names = f.getGlyphOrder(); self.hb = hb.Font(hb.Face(b.getvalue()))
        cap = self.shape(self.names.index(f.getBestCmap()[ord(tall)]), 1)[1]; self.k = 100 / -min(y for c in cap for x, y in c)

    def shape(self, gid, k):
        """σχήμα (χωριστά περιγράμματα) και πολύγωνα"""
        pen = DecomposingRecordingPen(self.gs); self.gs[self.names[gid]].draw(pen); cons = []; cur = None; seg = []
        for op, a in pen.value:
            if op == 'moveTo': start = cur = a[0]; seg = []
            elif op == 'lineTo': seg.append(('l', cur, a[0])); cur = a[0]
            elif op == 'qCurveTo':
                if a[-1] is None:
                    n = len(a) - 1; p0 = a[0]; pl = a[n - 1]; m = ((p0[0] + pl[0]) / 2, (p0[1] + pl[1]) / 2); start = cur = m; seg = []; a = list(a[:-1]) + [m]
                for c, e in decomposeQuadraticSegment(a): seg.append(('q', cur, c, e)); cur = e
            elif op == 'curveTo': seg.append(('c', cur, *a)); cur = a[-1]
            elif op in ('closePath', 'endPath'):
                if cur != start: seg.append(('l', cur, start))
                cons.append(seg)
        T = lambda p: (p[0] * k, -p[1] * k); d = []; polys = []
        for seg in cons:
            r = lambda p: (round(T(p)[0], 1), round(T(p)[1], 1)); at = r(seg[0][1]); s = 'M' + join(at); pts = [T(seg[0][1])]; last = 'M'
            for g in seg:
                end = r(g[-1])
                if g[0] == 'l':
                    if end == at: continue
                    dx, dy = end[0] - at[0], end[1] - at[1]
                    s += ('h' + num(dx)) if not round(dy, 1) else ('v' + num(dy)) if not round(dx, 1) else 'l' + join((dx, dy)); pts.append(T(g[-1])); last = 'l'
                else:
                    v = [];
                    for p in g[2:]: q = r(p); v += [q[0] - at[0], q[1] - at[1]]
                    t = join(v); s += (g[0] if last != g[0] else ('' if t[0] == '-' else ' ')) + t; last = g[0]; P = [T(p) for p in g[1:]]
                    for i in range(1, 13):
                        u = i / 12; w = 1 - u
                        pts.append((w*w*P[0][0] + 2*u*w*P[1][0] + u*u*P[2][0], w*w*P[0][1] + 2*u*w*P[1][1] + u*u*P[2][1]) if len(P) == 3 else tuple(w**3*P[0][j] + 3*u*w*w*P[1][j] + 3*u*u*w*P[2][j] + u**3*P[3][j] for j in (0, 1)))
                at = end
            d.append((s + 'Z', pts)); polys.append(pts)
        d.sort(key=lambda q: -max(y for x, y in q[1]))      # η τελεία του i τελευταία
        return ''.join(q[0] for q in d), polys

    def set(self, text):
        buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(self.hb, buf, {'kern': True, 'liga': False, 'calt': False, 'clig': False}); x = 0; out = []
        for i, p in zip(buf.glyph_infos, buf.glyph_positions): out.append((text[i.cluster], i.codepoint, (x + p.x_offset) * self.k)); x += p.x_advance
        return out


class Greek(Font):
    """τα ελληνικά κομμάτια των γραμματοσειρών δεν έχουν τελεία: την παίρνουν από το λατινικό κομμάτι της ίδιας"""
    def __init__(self, path, latin):
        super().__init__(path, 'Η'); self.dot = Font(latin, 'H'); self.dot.k = self.k

    def set(self, text):
        body, out = text.rstrip('.'), []; buf = hb.Buffer(); buf.add_str(body); buf.guess_segment_properties(); hb.shape(self.hb, buf, {'kern': True, 'liga': False, 'calt': False, 'clig': False, 'ccmp': False}); x = 0      # ccmp: το ώ και το ά μένουν ένα σχήμα, με τον τόνο τους
        for i, p in zip(buf.glyph_infos, buf.glyph_positions): out.append((body[i.cluster], i.codepoint, (x + p.x_offset) * self.k)); x += p.x_advance if body[i.cluster] != ' ' else 0
        return out + [('.', self.dot.set('.')[0][1], x * self.k)]

    def glyph(self, ch, gid): return self.dot.shape(gid, self.k) if ch == '.' else self.shape(gid, self.k)


def solid(polys):
    g = unary_union([Polygon(p).buffer(0) for p in polys if len(p) > 2 and abs(Polygon(p).area) > 1]); g = g if isinstance(g, MultiPolygon) else MultiPolygon([g]); return unary_union([Polygon(q.exterior) for q in g.geoms])


def convex(g):
    """ένα κυρτό στερεό, ή δύο όταν το ένα αφήνει μεγάλα κενά (Y, r, F)"""
    whole = g.convex_hull; best = [whole]; least = whole.area; x0, y0, x1, y1 = g.bounds; R = 400
    for deg in range(0, 180, 15):
        c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg)); lo, hi = min(x * c + y * s for x, y in whole.exterior.coords), max(x * c + y * s for x, y in whole.exterior.coords)
        for i in range(3, 18):
            m = lo + (hi - lo) * i / 20; a = Polygon([(c * m - s * R, s * m + c * R), (c * m + s * R, s * m - c * R), (c * (m - R) + s * R, s * (m - R) - c * R), (c * (m - R) - s * R, s * (m - R) + c * R)])
            p, q = g.intersection(a).convex_hull, g.difference(a).convex_hull
            if min(p.area, q.area) < whole.area * .14: continue
            t = unary_union([p, q]).area + whole.area * .015
            if t < least: least = t; best = [p, q]
    if len(best) == 2 and least > whole.area * .86: best = [whole]
    if len(best) == 2:      # τα δύο κομμάτια πατάνε λίγο το ένα πάνω στο άλλο, για να μην πιάνεται γωνία ανάμεσά τους
        a, b = best; best = [a.union(b.intersection(a.buffer(5, join_style=2))).convex_hull if a.area < b.area else a, b.union(a.intersection(b.buffer(5, join_style=2))).convex_hull if b.area <= a.area else b]
    out = []
    for h in best:
        tol = .35
        while len(h.simplify(tol).exterior.coords) > 21: tol += .1
        out.append([[round(x, 1), round(y, 1)] for x, y in list(h.simplify(tol).exterior.coords)[:-1]])
    return out


def build(f, lines):
    G = {}; P = {}; R = []; glyph = getattr(f, 'glyph', None) or (lambda ch, gid: f.shape(gid, f.k))
    for text in lines:
        run = [q for q in f.set(text) if q[0] != ' ']
        for ch, gid, x in run:
            if ch not in G:
                d, polys = glyph(ch, gid); P[ch] = solid(polys); G[ch] = {'d': d, 't': round(P[ch].bounds[1], 1), 'p': convex(P[ch])}
        words = text.split(' '); cut = {sum(len(w) for w in words[:i]) for i in range(1, len(words))}; xs = [q[2] for q in run]; ink = lambda i: P[run[i][0]].bounds
        gaps = sorted(xs[i] + ink(i)[0] - xs[i-1] - ink(i-1)[2] for i in range(1, len(run)) if i not in cut); tr = GAP - gaps[len(gaps) // 2]; pos = [0.]
        for i in range(1, len(run)):
            step = WORD + ink(i-1)[2] - ink(i)[0] if i in cut else xs[i] - xs[i-1] + tr
            if i not in cut:      # κανένα ζευγάρι δεν πλησιάζει πιο κοντά από 3,5 μονάδες
                a, b = affinity.translate(P[run[i-1][0]], 0, 0), P[run[i][0]]
                while a.distance(affinity.translate(b, step, 0)) < 3.5: step += .5
            pos.append(pos[-1] + step)
        x0 = pos[0] + ink(0)[0]; R.append({'w': round(max(p + ink(i)[2] for i, p in enumerate(pos)) - x0, 1), 't': round(max(-ink(i)[1] for i in range(len(run))), 1), 'g': [[q[0], round(p - x0, 1)] for q, p in zip(run, pos)]})
    up = R[0]['w'] / R[1]['w']; lo = unary_union([affinity.translate(P[c], x, 0) for c, x in R[0]['g']]); hi = affinity.scale(unary_union([affinity.translate(P[c], x, 0) for c, x in R[1]['g']]), up, up, origin=(0, 0)); l = R[0]['t'] + LEAD
    while lo.distance(affinity.translate(hi, 0, -l)) < LEAD: l += 1
    return {'G': G, 'R': R, 'l': round(l, 1)}


def pack(q):
    s = json.dumps(q, ensure_ascii=False, separators=(',', ':')).replace('"G":', 'G:').replace('"R":', 'R:').replace('"l":{', '\0').replace('"d":', 'd:').replace('"t":', 't:').replace('"p":', 'p:').replace('"w":', 'w:').replace('"g":', 'g:').replace('\0', '"l":{')
    return s


def write(name, text):
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', name); open(out, 'w', encoding='utf-8').write(text); print(name, os.path.getsize(out) // 1024, 'KB')


if __name__ == '__main__':
    src, what = sys.argv[1], (sys.argv[2:] or ['el'])[0]; rows = {}; find = lambda d, sub, w: glob.glob(f'{src}/{d}/**/{d}-{sub}-{w}.woff2', recursive=True)[0]
    for n, d, w, name in EL if what == 'el' else EN:
        q = build(Greek(find(d, 'greek', w), find(d, 'latin', w)), ['Η φωτιά μας.', 'Ο χώρος σου.']) if what == 'el' else build(Font(find(d, 'latin', w)), ['Our Fire.', 'Your Place.'])
        rows[n] = pack(q); print(n, name, len(rows[n]), 'γραμμές', [r['w'] for r in q['R']], 'l', q['l'], 'στερεά', ''.join(str(len(g['p'])) for g in q['G'].values()))
    if what == 'en':
        write('bq-fall-fonts.js', '''/* Bardeque · bq-fall-fonts.js: οι υπόλοιπες γραμματοσειρές για τα γράμματα της αρχικής. Η πρώτη, η Bagel Fat One, είναι μέσα στο assets/bq-fall.js, που φορτώνει αυτό το αρχείο μόλις βγει η φράση.
   Το φτιάχνει το tools/make-letters.py: μόνο τα σχήματα των γραμμάτων της φράσης, όχι ολόκληρες οι γραμματοσειρές. Για να μη βγαίνει κάποια, σβήνεται η γραμμή της.
   ''' + ' · '.join(f'{n} {name}' for n, _, _, name in EN) + '''. Όλες με SIL Open Font License */
window.BQFallFonts = {
''' + ',\n'.join(f'{n}: {s}' for n, s in rows.items()) + '\n};\n')
    else:
        write('bq-fall-el.js', '''/* Bardeque · bq-fall-el.js: η φράση της αρχικής στα ελληνικά, «Ο χώρος σου. Η φωτιά μας.», με την πρώτη της γραμματοσειρά (''' + EL[0][3] + ''', SIL Open Font License). Οι υπόλοιπες: assets/bq-fall-fonts-el.js.
   Μπαίνει μόνο στην ελληνική αρχική, πριν από το assets/bq-fall.js. Χωρίς αυτό το αρχείο η φράση είναι στα αγγλικά. Το φτιάχνει το tools/make-letters.py */
window.BQFallSay = { more: 'assets/bq-fall-fonts-el.js?v=1', first: ''' + rows.pop(1) + ' };\n')
        write('bq-fall-fonts-el.js', '''/* Bardeque · bq-fall-fonts-el.js: οι υπόλοιπες γραμματοσειρές για την ελληνική φράση της αρχικής. Το assets/bq-fall.js το φορτώνει μόλις βγει η φράση.
   Το φτιάχνει το tools/make-letters.py: μόνο τα σχήματα των γραμμάτων της φράσης, όχι ολόκληρες οι γραμματοσειρές. Για να μη βγαίνει κάποια, σβήνεται η γραμμή της.
   ''' + ' · '.join(f'{n} {name}' for n, _, _, name in EL[1:]) + '''. Όλες με SIL Open Font License */
window.BQFallFonts = {
''' + ',\n'.join(f'{n}: {s}' for n, s in rows.items()) + '\n};\n')
