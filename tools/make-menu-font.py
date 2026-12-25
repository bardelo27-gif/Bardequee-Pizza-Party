#!/usr/bin/env python3
"""Φτιάχνει τη γραμματοσειρά του μενού της αρχικής: assets/fonts/bq/bardeque-menu.woff2 («Bardeque Menu»).

Ρυθμός γραφομηχανής σε δύο πλάτη: πεζά, ψηφία και κενό πιάνουν όλα το ίδιο (LOW), τα κεφαλαία λίγο πιο πολύ (CAP).
Βάση: Roboto Flex (ελεύθερη, άδεια OFL, με ελληνικά). Κάθε γράμμα στενεύει με τον άξονα wdth όσο χρειάζεται για να
χωρέσει στο κουτάκι του, χωρίς να λεπταίνει, και κάθεται στη μέση του. Οι τελείες γίνονται τετράγωνες, το κεφαλαίο Ι παίρνει πατούρες.

  python3 tools/make-menu-font.py RobotoFlex.ttf
  (το αρχείο: github.com/googlefonts/roboto-flex, φάκελος fonts, το RobotoFlex[...].ttf· χρειάζεται fonttools, brotli, skia-pathops)
"""
import sys, os
from fontTools.ttLib import TTFont, newTable
from fontTools.ttLib.tables import ttProgram
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.recordingPen import DecomposingRecordingPen, RecordingPen
import pathops

LOW, CAP = .48, .68                                              # πλάτος σε em
AXES = {'opsz': 18, 'wght': 400, 'XOPQ': 108, 'YOPQ': 92, 'YTLC': 500, 'YTUC': 700, 'YTAS': 720, 'YTFI': 700}      # πάχος και ύψη
CAPS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ' 'ΆΈΉΊΌΎΏΪΫ' '@'
REST = 'abcdefghijklmnopqrstuvwxyz' 'αβγδεζηθικλμνξοπρςστυφχψω' 'άέήίόύώϊϋΐΰ' '0123456789' '+.,/()-–·;:&!?\'’‘“”«»%…*'
WIDE, ROUND, DIAG = set('mwωώMWΜΝN@%'), set('bcdeopqsagBCDGOQRSPU' 'αβγδεζθξοπρσςφψόάέΰϋύυ' 'ΘΟΦΩΌΏ' '0235689&?'), set('vxyzkVXYZKATfrtj' 'λχκν' 'ΑΔΛΥΧΖΚΤΣΆΎΫ' '147/')


def most(ch):                                                    # το πιο πολύ που αφήνουμε να πιάσει το ίδιο το σχήμα
    if ch in CAPS: return .575 if ch in ROUND | DIAG else .585 if ch in WIDE else .50
    return .445 if ch in WIDE else .42 if ch in ROUND else .425 if ch in DIAG else .385


def rect(pen, x0, y0, x1, y1):
    pen.moveTo((x0, y0)); pen.lineTo((x0, y1)); pen.lineTo((x1, y1)); pen.lineTo((x1, y0)); pen.closePath()


def main(src, out):
    f = TTFont(src); cm = f.getBestCmap(); U = f['head'].unitsPerEm; k = 1000 / U
    order, cmap, glyphs, adv = ['.notdef', 'space'], {32: 'space', 160: 'space'}, {}, {'.notdef': 480, 'space': round(LOW * 1000)}
    glyphs['.notdef'] = glyphs['space'] = TTGlyphPen(None).glyph()

    def at(g, w):
        gs = f.getGlyphSet(location=dict(AXES, wdth=w, XOPQ=thick)); b = BoundsPen(gs); gs[g].draw(b); return gs, b.bounds
    for ch in CAPS + REST:
        thick = 132 if ch in 'mw' else AXES['XOPQ']               # τα δύο πιο πλατιά λεπταίνουν όσο στενεύουν
        g, cell, top = cm[ord(ch)], (CAP if ch in CAPS else LOW) * 1000, most(ch) * U
        lo, hi = 25., 100.; gs, b = at(g, hi)
        if b[2] - b[0] > top:
            for _ in range(14):
                mid = (lo + hi) / 2; b = at(g, mid)[1]
                if b[2] - b[0] > top: hi = mid
                else: lo = mid
            gs, b = at(g, lo)
        sx = k * min(1, top / (b[2] - b[0]))                     # ό,τι δεν στένεψε αρκετά με τον άξονα
        l, r = b[0], gs[g].width - b[2]; free = cell - (b[2] - b[0]) * sx
        x = free * (min(.58, max(.42, l / (l + r))) if l + r > 0 and ch not in 'tfrjτιίγΓ' else .5) - b[0] * sx
        rec = DecomposingRecordingPen(gs); gs[g].draw(rec); moved = RecordingPen(); rec.replay(TransformPen(moved, (sx, 0, 0, k, x, 0)))
        path = pathops.Path(); part = []
        if ch in 'IΙΊΪ':                                          # πατούρες: αλλιώς το Ι μένει μόνο του στη μέση του κενού
            s = 104; c = cell / 2; pen = path.getPen(); rect(pen, c - s / 2, 0, c + s / 2, 700); rect(pen, c - 175, 0, c + 175, 88); rect(pen, c - 175, 612, c + 175, 700)
        for op, args in moved.value:
            part.append((op, args))
            if op not in ('closePath', 'endPath'): continue
            q = RecordingPen(); q.value = part; bp = BoundsPen(None); q.replay(bp); X0, Y0, X1, Y1 = bp.bounds; w, h = X1 - X0, Y1 - Y0; part = []
            dot = w < 175 and h < 175 and abs(w - h) < 30
            if ch in 'IΙΊΪ' and not dot and h > 500: continue
            if dot:
                s = (w + h) / 4 * .94; X, Y = (X0 + X1) / 2, (Y0 + Y1) / 2; rect(path.getPen(), X - s, Y - s, X + s, Y + s)
            else: q.replay(path.getPen())
        path.simplify(fix_winding=True, keep_starting_points=False); n = 'u%04X' % ord(ch); tt = TTGlyphPen(None); path.draw(tt)
        glyphs[n] = tt.glyph(); order.append(n); adv[n] = round(cell); cmap[ord(ch)] = n

    fb = FontBuilder(1000, isTTF=True); fb.setupGlyphOrder(order); fb.setupCharacterMap(cmap); fb.setupGlyf(glyphs); gl = fb.font['glyf']
    fb.setupHorizontalMetrics({n: (adv[n], getattr(gl[n], 'xMin', 0) or 0) for n in order}); fb.setupHorizontalHeader(ascent=930, descent=-270)
    fb.setupNameTable({'familyName': 'Bardeque Menu', 'styleName': 'Regular', 'copyright': 'Copyright 2011 The Roboto Flex Project Authors (https://github.com/googlefonts/roboto-flex). Modified for Bardeque, 2026: fixed widths, square dots.',
                       'licenseDescription': 'This Font Software is licensed under the SIL Open Font License, Version 1.1.', 'licenseInfoURL': 'https://openfontlicense.org'})
    fb.setupOS2(sTypoAscender=930, sTypoDescender=-270, sTypoLineGap=0, usWinAscent=1000, usWinDescent=300, sxHeight=500, sCapHeight=700, usWeightClass=500); fb.setupPost()
    gasp = newTable('gasp'); gasp.gaspRange = {0xFFFF: 15}; fb.font['gasp'] = gasp
    prep = newTable('prep'); prep.program = ttProgram.Program(); prep.program.fromAssembly(['PUSHW[]', '511', 'SCANCTRL[]', 'PUSHB[]', '4', 'SCANTYPE[]']); fb.font['prep'] = prep
    fb.font.flavor = 'woff2'; fb.save(out); print(out, os.path.getsize(out), 'bytes ·', len(order), 'σχήματα')


if __name__ == '__main__':
    main(sys.argv[1], os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets/fonts/bq/bardeque-menu.woff2'))
