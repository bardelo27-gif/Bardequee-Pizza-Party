#!/usr/bin/env python3
"""Φτιάχνει τα γράμματα για τις φράσεις της αρχικής (PHRASES). Για άλλη φράση, άλλη σειρά ή περισσότερες, αλλάζει μόνο εκείνη η γραμμή και ξανατρέχει.
Η γραμματοσειρά του site (MAIN) γράφεται μέσα στο assets/bq-fall.js με όλες τις φράσεις, οι προηγούμενες (FONTS) στο assets/bq-fall-fonts.js μόνο με την τελευταία.

Τα αρχεία των γραμματοσειρών δεν μπαίνουν στο site, μόνο τα σχήματα από τα γράμματα που έχουν οι φράσεις.
Κατεβαίνουν μία φορά σε έναν προσωρινό φάκελο, από το npm:
    mkdir -p /tmp/fonts && cd /tmp/fonts
    for f in bagel-fat-one shrikhand alfa-slab-one ...; do npm pack @fontsource/$f; mkdir -p $f; tar xzf fontsource-$f-*.tgz -C $f; done
    npm pack @fontsource-variable/tasa-orbiter; mkdir -p tasa-orbiter-variable; tar xzf fontsource-variable-tasa-orbiter-*.tgz -C tasa-orbiter-variable
    pip install fonttools brotli uharfbuzz shapely
    python3 tools/make-letters.py /tmp/fonts

Για κάθε γράμμα: d το σχήμα (100 μονάδες = το ύψος του F, y = 0 στη γραμμή βάσης), t πού είναι η κορυφή, p ως δύο κυρτά στερεά που συγκρούονται.
R: οι δύο γραμμές, πρώτα η κάτω. w πλάτος, t ύψος, g κάθε γράμμα και πού αρχίζει. l: πόσο πιο ψηλά πατάει η πάνω γραμμή.
"""
import sys, os, io, re, glob, json, math
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.basePen import decomposeQuadraticSegment
from shapely.geometry import Polygon, MultiPolygon, box
from shapely.ops import unary_union
from shapely import affinity

# οι φράσεις με τη σειρά που βγαίνουν: πάνω γραμμή, κάτω γραμμή. Όλες περνούν και χάνονται, η τελευταία μένει
PHRASES = [('Good Pizza', 'Travels'), ('Pizza That', 'Moves You'), ('You Invite', 'We Ignite'), ('Slow Dough', 'Fast Fire')]      # χωρίς τελείες, από τις 30/12/2026
# η γραμματοσειρά του site: φάκελος, βάρος, όνομα. Μεταβλητή, οπότε παίρνει όποιο βάρος θέλουμε: το 720 ταιριάζει πιο πολύ στη φωτογραφία που έστειλε ο ιδιοκτήτης (26/12/2026)
MAIN = ('tasa-orbiter', 720, 'TASA Orbiter')
# οι προηγούμενες. αριθμός (bardeque.gr/?font=…): φάκελος, βάρος, όνομα
FONTS = [(1, 'bagel-fat-one', 400, 'Bagel Fat One'), (2, 'shrikhand', 400, 'Shrikhand'), (3, 'grenze-gotisch', 900, 'Grenze Gotisch'), (4, 'dela-gothic-one', 400, 'Dela Gothic One'), (5, 'caprasimo', 400, 'Caprasimo'),
         (6, 'alfa-slab-one', 400, 'Alfa Slab One'), (7, 'spicy-rice', 400, 'Spicy Rice'), (8, 'abril-fatface', 400, 'Abril Fatface'), (9, 'bungee', 400, 'Bungee')]
WORD, GAP, LEAD = 42, 6.0, 15      # WORD: κενό ανάμεσα στις λέξεις · GAP: ανάμεσα στα γράμματα · LEAD: ανάμεσα στις δύο γραμμές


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
    def __init__(self, path, weight=None):
        f = TTFont(path); f.flavor = None
        if weight: f = instancer.instantiateVariableFont(f, {'wght': weight})
        b = io.BytesIO(); f.save(b)
        self.tt = f; self.gs = f.getGlyphSet(); self.names = f.getGlyphOrder(); self.hb = hb.Font(hb.Face(b.getvalue()))
        cap = self.shape(self.names.index(f.getBestCmap()[ord('F')]), 1)[1]; self.k = 100 / -min(y for c in cap for x, y in c)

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


def build(path, weight=None, phrase=PHRASES[-1]):
    f = Font(path, weight); G = {}; P = {}; R = []
    for text in (phrase[1], phrase[0]):
        run = [q for q in f.set(text) if q[0] != ' ']
        for ch, gid, x in run:
            if ch not in G:
                d, polys = f.shape(gid, f.k); P[ch] = solid(polys); G[ch] = {'d': d, 't': round(P[ch].bounds[1], 1), 'p': convex(P[ch])}
        words = text.split(' '); cut = len(words[0]); xs = [q[2] for q in run]; ink = lambda i: P[run[i][0]].bounds
        gaps = sorted(xs[i] + ink(i)[0] - xs[i-1] - ink(i-1)[2] for i in range(1, len(run)) if i != cut); tr = GAP - gaps[len(gaps) // 2]; pos = [0.]
        for i in range(1, len(run)):
            step = WORD + ink(i-1)[2] - ink(i)[0] if i == cut else xs[i] - xs[i-1] + tr
            if i != cut:      # κανένα ζευγάρι δεν πλησιάζει πιο κοντά από 3,5 μονάδες
                a, b = affinity.translate(P[run[i-1][0]], 0, 0), P[run[i][0]]
                while a.distance(affinity.translate(b, step, 0)) < 3.5: step += .5
            pos.append(pos[-1] + step)
        x0 = pos[0] + ink(0)[0]; R.append({'w': round(max(p + ink(i)[2] for i, p in enumerate(pos)) - x0, 1), 't': round(max(-ink(i)[1] for i in range(len(run))), 1), 'g': [[q[0], round(p - x0, 1)] for q, p in zip(run, pos)]})
    up = R[0]['w'] / R[1]['w']; lo = unary_union([affinity.translate(P[c], x, 0) for c, x in R[0]['g']]); hi = affinity.scale(unary_union([affinity.translate(P[c], x, 0) for c, x in R[1]['g']]), up, up, origin=(0, 0)); l = R[0]['t'] + LEAD
    while lo.distance(affinity.translate(hi, 0, -l)) < LEAD: l += 1
    return {'G': G, 'R': R, 'l': round(l, 1)}


def pack(q):
    return json.dumps(q, ensure_ascii=False, separators=(',', ':')).replace('"G":', 'G:').replace('"R":', 'R:').replace('"l":{', '\0').replace('"d":', 'd:').replace('"t":', 't:').replace('"p":', 'p:').replace('"w":', 'w:').replace('"g":', 'g:').replace('\0', '"l":{')


def tell(n, name, q, s):
    print(n, name, len(s), 'γραμμές', [r['w'] for r in q['R']], 'l', q['l'], 'στερεά', ''.join(str(len(g['p'])) for g in q['G'].values()))


if __name__ == '__main__':
    src = sys.argv[1]; assets = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets'); rows = []
    d, w, name = MAIN; G = {}; say = []; js = os.path.join(assets, 'bq-fall.js'); t = open(js, encoding='utf-8').read()
    for phrase in PHRASES:
        q = build(f'{src}/{d}-variable/package/files/{d}-latin-wght-normal.woff2', w, phrase); s = pack(q); tell(' '.join(phrase), name, q, s); G.update(q.pop('G')); say.append('      ' + pack(q))
    for name, s in (('GLYPHS', pack(G)), ('SAY', '[\n' + ',\n'.join(say) + '\n  ]')):
        t, n = re.subn(rf'(?ms)^  var {name} = .*?;$', lambda m: f'  var {name} = {s};', t); assert n == 1, name
    open(js, 'w', encoding='utf-8').write(t)
    for n, d, w, name in FONTS:
        q = build(glob.glob(f'{src}/{d}/package/files/{d}-latin-{w}-normal.woff2')[0]); s = pack(q); rows.append(f'{n}: {s}'); tell(n, name, q, s)
    head = '''/* Bardeque · bq-fall-fonts.js: οι προηγούμενες γραμματοσειρές για τα γράμματα της αρχικής. Ως τις 26/12/2026 η φράση άλλαζε συνέχεια ανάμεσά τους. Τώρα έχει μόνο μία, την ''' + MAIN[2] + ''', που είναι μέσα στο assets/bq-fall.js.
   Οι επισκέπτες δεν κατεβάζουν αυτό το αρχείο: φορτώνει μόνο με bardeque.gr/?font=1 ως 9, για να δεις μία από αυτές.
   Το φτιάχνει το tools/make-letters.py: μόνο τα σχήματα των γραμμάτων της φράσης, όχι ολόκληρες οι γραμματοσειρές.
   ''' + ' · '.join(f'{n} {name}' for n, _, _, name in FONTS) + '''. Όλες με SIL Open Font License */
window.BQFallFonts = {
'''
    out = os.path.join(assets, 'bq-fall-fonts.js'); open(out, 'w', encoding='utf-8').write(head + ',\n'.join(rows) + '\n};\n'); print(os.path.getsize(out) // 1024, 'KB')
