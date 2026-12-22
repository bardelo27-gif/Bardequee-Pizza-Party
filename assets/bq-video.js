/* Bardeque · βίντεο που ξεκινούν μόνα τους, σε κάθε συσκευή.
   Το Safari (Mac και iPhone) σε εξοικονόμηση ενέργειας δεν αφήνει κανένα <video> να ξεκινήσει μόνο του, ούτε βουβό.
   Τότε διαβάζουμε το ίδιο mp4 και ζωγραφίζουμε τα καρέ του σε ένα canvas στη θέση του. Αν ο browser δεν μπορεί ούτε αυτό,
   το βίντεο ξεκινά στο πρώτο άγγιγμα, κλικ ή πλήκτρο.
   Χρήση: BQV.play(video) · BQV.pause(video) · BQV.playing(video) · BQV.reveal(video, 'κλάση που το εμφανίζει') */
window.BQV = (function () {
  'use strict';
  var W = window, D = document, late = [], LAPS = 6;          /* σε εξοικονόμηση ενέργειας: έξι γύροι και μετά μένει η εικόνα */

  /* ---- το βίντεο φαίνεται μόνο αφού ζωγραφιστεί το πρώτο του καρέ, ώστε να μην αναβοσβήνει ---- */
  function reveal(v, cls) {
    v._cls = cls; var done = false;
    function go() { if (done) return; done = true; v.removeEventListener('timeupdate', moved); v.classList.add(cls); }
    function moved() { if (v.currentTime > .04 && v.readyState > 1) go(); }
    if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(go);
    v.addEventListener('timeupdate', moved);
  }

  function keep(v) { if (late.indexOf(v) < 0) late.push(v); }
  function hand() { var a = navigator.userActivation; return !!(a && a.isActive); }      /* είμαστε μέσα σε πάτημα του επισκέπτη; */
  function play(v, now) {
    v._want = true;
    if (v._cv && v.muted && !now && !hand()) { v._cv.run(); return; }
    if (v._cv) try { v.currentTime = v._cv.time(); } catch (e) {}
    var p = v.play();
    if (p && p.then) p.then(function () { if (v._cv) setTimeout(function () { if (v._cv && !v.paused) { if (v._cls) v.classList.add(v._cls); v._cv.end(); } }, 140); }, function (e) {
      if (!e || e.name !== 'NotAllowedError') return;
      keep(v); if (v._cv) v._cv.run(); else if (v.muted && v.loop) canvas(v);
    });
  }
  function pause(v) { v._want = false; v.pause(); }
  function playing(v) { return !v.paused || !!(v._cv && v._cv.on()); }

  function touched(e) {
    if (!late.length) return; var l = late; late = [];
    l.forEach(function (v) { if (v._want && e.target !== v) play(v, true); else late.push(v); });
  }
  ['touchend', 'click', 'keydown'].forEach(function (n) { D.addEventListener(n, touched, { passive: true, capture: true }); });

  /* ---- mp4 → λίστα από καρέ (ό,τι χρειάζεται για τα δικά μας αρχεία: H.264, ένα κανάλι εικόνας) ---- */
  function read(buf) {
    var d = new DataView(buf), u = new Uint8Array(buf), tracks = [], deep = { moov: 1, mdia: 1, minf: 1, stbl: 1 };
    function kids(o, end, fn) {
      while (o + 8 <= end) {
        var n = d.getUint32(o), h = 8, k = String.fromCharCode(u[o + 4], u[o + 5], u[o + 6], u[o + 7]);
        if (n === 1) { n = d.getUint32(o + 8) * 4294967296 + d.getUint32(o + 12); h = 16; } if (n === 0) n = end - o; if (n < h) return;
        fn(k, o + h, o + n); o += n;
      }
    }
    (function walk(o, end, t) {
      kids(o, end, function (k, a, b) { if (k === 'trak') { var n = {}; tracks.push(n); walk(a, b, n); } else if (deep[k]) walk(a, b, t); else if (t) t[k] = a; });
    })(0, buf.byteLength, null);
    var t = tracks.filter(function (x) { return x.vmhd && x.stsd; })[0]; if (!t) return null;
    var e = t.stsd + 8, desc = null; kids(e + 86, e + d.getUint32(e), function (k, a, b) { if (k === 'avcC') desc = u.slice(a, b); }); if (!desc) return null;
    var scale = d.getUint32(t.mdhd + (u[t.mdhd] ? 20 : 12)), i, j, n, o, count = d.getUint32(t.stsz + 8), one = d.getUint32(t.stsz + 4), S = [];
    for (i = 0; i < count; i++) S.push({ n: one || d.getUint32(t.stsz + 12 + 4 * i), k: !t.stss, o: 0, t: 0 });
    if (t.stss) for (i = 0, n = d.getUint32(t.stss + 4); i < n; i++) S[d.getUint32(t.stss + 8 + 4 * i) - 1].k = true;
    /* χρόνοι */
    var c = 0, dts = 0; for (i = 0, n = d.getUint32(t.stts + 4); i < n; i++) { var q = d.getUint32(t.stts + 8 + 8 * i), dl = d.getUint32(t.stts + 12 + 8 * i); for (j = 0; j < q; j++) { S[c++].t = dts; dts += dl; } }
    if (t.ctts) { var neg = u[t.ctts] === 1; for (c = 0, i = 0, n = d.getUint32(t.ctts + 4); i < n; i++) { var q2 = d.getUint32(t.ctts + 8 + 8 * i), of = neg ? d.getInt32(t.ctts + 12 + 8 * i) : d.getUint32(t.ctts + 12 + 8 * i); for (j = 0; j < q2; j++) S[c++].t += of; } }
    var first = Math.min.apply(null, S.map(function (s) { return s.t; })); S.forEach(function (s) { s.t = (s.t - first) / scale; });
    /* θέσεις μέσα στο αρχείο */
    var big = !t.stco, cn = d.getUint32((t.stco || t.co64) + 4), at = function (x) { return big ? d.getUint32(t.co64 + 8 + 8 * x) * 4294967296 + d.getUint32(t.co64 + 12 + 8 * x) : d.getUint32(t.stco + 8 + 4 * x); };
    var rn = d.getUint32(t.stsc + 4), r = 0; for (c = 0, i = 0; i < cn; i++) {
      while (r + 1 < rn && d.getUint32(t.stsc + 8 + 12 * (r + 1)) <= i + 1) r++;
      for (o = at(i), j = 0, n = d.getUint32(t.stsc + 12 + 12 * r); j < n && c < count; j++) { S[c].o = o; o += S[c].n; c++; }
    }
    var hx = function (x) { return (x < 16 ? '0' : '') + x.toString(16); };
    return { buf: buf, s: S, dur: dts / scale, w: d.getUint16(e + 32), h: d.getUint16(e + 34), desc: desc, codec: 'avc1.' + hx(desc[1]) + hx(desc[2]) + hx(desc[3]) };
  }

  /* ---- τα καρέ σε canvas, στην ίδια θέση με το βίντεο ---- */
  function canvas(v) {
    if (v._cv || v._cvBusy || !W.VideoDecoder || !W.EncodedVideoChunk || !W.fetch) return;
    var src = v.currentSrc || v.src; if (!src) return; v._cvBusy = true;
    fetch(src).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) {
      var m = read(b); if (!m) throw 0;
      return VideoDecoder.isConfigSupported({ codec: m.codec, codedWidth: m.w, codedHeight: m.h, description: m.desc }).then(function (ok) { if (!ok.supported) throw 0; if (!v.paused || (v.currentSrc || v.src) !== src) return; loop(v, m, src); });
    }).catch(function () {}).then(function () { v._cvBusy = false; });
  }
  function loop(v, m, src) {
    var c = D.createElement('canvas'), g = c.getContext('2d', { alpha: false }), q = [], i = 0, lap = 0, t0 = 0, raf = 0, dead = false, last = 0, dec, us = Math.round(m.dur * 1e6);
    c.width = m.w; c.height = m.h; c.setAttribute('aria-hidden', 'true'); c.style.pointerEvents = 'none'; if (!v._cls) c.style.cssText += ';position:absolute;inset:0;width:100%;height:100%;object-fit:cover'; v.parentNode.insertBefore(c, v.nextSibling);
    function end() { if (dead) return; dead = true; if (raf) cancelAnimationFrame(raf); q.forEach(function (f) { f.close(); }); q = []; try { dec.close(); } catch (e) {} c.remove(); v._cv = null; }
    dec = new VideoDecoder({ output: function (f) { if (dead) f.close(); else q.push(f); }, error: function () { end(); keep(v); } });
    dec.configure({ codec: m.codec, codedWidth: m.w, codedHeight: m.h, description: m.desc });
    function feed() {
      while (!dead && lap < LAPS && dec.decodeQueueSize < 6 && q.length < 6) {
        var s = m.s[i]; dec.decode(new EncodedVideoChunk({ type: s.k ? 'key' : 'delta', timestamp: Math.round(s.t * 1e6) + lap * us, data: new Uint8Array(m.buf, s.o, s.n) }));
        if (++i === m.s.length) { i = 0; lap++; if (lap === LAPS) dec.flush().catch(function () {}); }
      }
    }
    function tick(now) {
      raf = 0; if (dead) return; if ((v.currentSrc || v.src) !== src) { end(); return; } if (!v._want) { t0 = 0; return; }
      raf = requestAnimationFrame(tick); feed(); if (!q.length) { if (lap >= LAPS && !dec.decodeQueueSize) { cancelAnimationFrame(raf); raf = 0; } return; }
      if (!t0 || now - t0 - q[0].timestamp / 1000 > 250) t0 = now - q[0].timestamp / 1000;      /* μετά από παύση ή καθυστέρηση συνεχίζει από εκεί που έμεινε */
      var t = (now - t0) * 1000 + 2000, f = null; while (q.length && q[0].timestamp <= t) { if (f) f.close(); f = q.shift(); }
      if (f) { g.drawImage(f, 0, 0, c.width, c.height); last = f.timestamp; f.close(); if (!c._on) { c._on = true; c.classList.add(v._cls || 'on'); } }
    }
    v._cv = { run: function () { if (!raf && !dead) raf = requestAnimationFrame(tick); }, end: end, on: function () { return !!raf; }, time: function () { return last % us / 1e6; } };
    v._cv.run();
  }
  return { play: play, pause: pause, playing: playing, reveal: reveal, _read: read };
})();
