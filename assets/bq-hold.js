/* Bardeque · bq-hold.js: ΠΡΟΒΑ της νέας προκράτησης. Φορτώνει μόνο με bardeque.gr/?new=hold#book (και /en/?new=hold#book).
   Εδώ δεν στέλνεται και δεν κλειδώνει τίποτα: ούτε προκράτηση, ούτε αίτημα προσφοράς, ούτε «ειδοποίησέ με». Για να γίνει αληθινό χρειάζονται αλλαγές στη βάση και στα email.
   Κανόνες: δωρεάν έως 12 μήνες, με οριστικοποίηση 30 μέρες πριν από την εκδήλωση · σε λιγότερο από 37 μέρες: 7 μέρες · σε λιγότερο από 14: 48 ώρες · παράταση μόνο με έγκριση. */
(function () {
  'use strict';
  var en = lang === 'en', form = $('form'), L = function (a, b) { return en ? b : a; };
  var esc = function (s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; };

  /* ---------- πόσο κρατάμε τη μέρα ---------- */
  var key = function (d) { return iso(d.getFullYear(), d.getMonth(), d.getDate()); };
  var add = function (k, n) { var d = new Date(k + 'T12:00'); d.setDate(d.getDate() + n); return key(d); };
  function terms(day) {
    var now = key(new Date()), left = daysTo(day), y = new Date(now + 'T12:00'), end, kind;
    if (left < 14) { end = add(now, 2); kind = 'h48'; }
    else if (left < 37) { end = add(now, 7); kind = 'd7'; }
    else { y.setFullYear(y.getFullYear() + 1); end = add(day, -30); if (end > key(y)) end = key(y); kind = 'long'; }
    var mind = (kind === 'long' ? [-15, -3] : kind === 'd7' ? [-2] : [-1]).map(function (n) { return add(end, n); }).filter(function (k) { return k > now; });
    return { end: end, kind: kind, remind: mind };
  }
  var say = function (k, o) { return new Intl.DateTimeFormat(LOC(), o).format(new Date(k + 'T12:00')); };
  var short = function (k) { return Number(k.slice(8)) + '/' + Number(k.slice(5, 7)) + '/' + k.slice(2, 4); };
  var full = function (k) { return say(k, { day: 'numeric', month: 'long', year: 'numeric' }); };

  /* ---------- όψη ---------- */
  var css = document.createElement('style');
  css.textContent =
    '.h2-pick{display:none;flex:1;min-width:0;grid-template-columns:1fr 1fr;gap:10px}' +
    '.h2-pick button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;min-width:0;height:58px;padding:0 8px;border-radius:20px;border:1px solid var(--line-2);background:transparent;color:var(--ink);font:600 15px/1.1 var(--sans);text-align:center;cursor:pointer;transition:background-color .3s,border-color .3s}' +
    '.h2-pick small{font:500 12px/1.1 var(--sans);opacity:.78}' +
    '.h2-pick .q{background:var(--act);border-color:transparent;color:var(--act-fg)}.h2-pick .q:hover{background:var(--act-h)}' +
    '.h2-pick .k{border:1.5px solid var(--gold)}.h2-pick .k:hover{background:rgba(201,164,77,.14)}' +
    'body:not(.mode-hold) #form[data-box=day][data-h2=pick] .h2-pick{display:grid}' +
    'body:not(.mode-hold) #form[data-box=day][data-h2=pick] #bStepEvent .next{display:none}' +
    'body:not(.mode-hold) #form[data-box=day][data-h2=pick] #bStepEvent .back{flex:none;width:48px;padding:0}' +
    'body:not(.mode-hold) #form[data-box=day][data-h2=pick] #bStepEvent .back span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}' +
    '.day.hold.h2w:before,.day.hold.h2w:after{display:none}#form[data-h2=wait] #bStepEvent .wizard-nav{position:static}.day.hold.h2w{cursor:pointer}.day.hold.h2w:hover{background:rgba(201,164,77,.22)}.day.hold.h2on{background:#c9a44d;color:#16120e}' +
    '.h2-wait{padding:8px 0 6px;color:var(--ink-2);font-size:14px;line-height:1.5}.h2-wait div{display:flex;gap:8px;margin-top:10px}' +
    '.h2-wait input{flex:1;min-width:0;height:48px;padding:0 16px;border-radius:14px;border:1px solid var(--line-2);background:var(--white);color:var(--ink);font:500 16px/1 var(--sans);color-scheme:dark}' +
    '.h2-wait button{flex:none;height:48px;padding:0 18px;border:0;border-radius:999px;background:var(--act);color:var(--act-fg);font:600 14px/1 var(--sans);cursor:pointer}.h2-wait i{display:block;margin-top:8px;color:#ffb39c;font-style:normal}.h2-wait i:empty{display:none}' +
    '.h2-day{margin:0 0 16px;padding:14px 18px;border-radius:18px;background:var(--cream-2);color:var(--ink-2);font-size:14px;line-height:1.5}.h2-day b{display:block;color:var(--ink);font:400 21px/1.25 var(--serif)}' +
    '#holdBox.h2-off{display:none!important}.h2-done{padding:28px 0 8px;outline:0}.h2-done h3{margin:0 0 12px;font:400 clamp(30px,3vw,40px)/1.1 var(--serif);color:var(--ink);outline:0}' +
    '.h2-done p{margin:0 0 14px;max-width:56ch;color:var(--ink-2);font-size:15px;line-height:1.6;overflow-wrap:anywhere}.h2-done p b{color:var(--ink)}' +
    '.h2-done ol{list-style:none;margin:20px 0 24px;padding:0}.h2-done li{position:relative;padding:0 0 18px 26px;color:var(--ink-2);font-size:14px;line-height:1.5}' +
    '.h2-done li:before{content:"";position:absolute;left:0;top:6px;width:9px;height:9px;border-radius:50%;background:var(--gold)}.h2-done li:not(:last-child):after{content:"";position:absolute;left:4px;top:18px;bottom:-3px;width:1px;background:var(--line-2)}' +
    '.h2-done li b{display:block;color:var(--ink);font-weight:600}.h2-done .submit{width:auto;max-width:100%;margin:4px 0 0}' +
    '.h2-demo{margin-top:22px;padding:16px 18px;border:1px dashed var(--line-2);border-radius:18px;color:var(--ink-3);font-size:13px;line-height:1.5}.h2-demo button{display:block;margin-top:10px}' +
    'body .booking-wizard{--hold:32px}body.mode-hold .booking-wizard{--hold:88px}.h2-tag{margin:0 0 14px;color:var(--gold-ink);font:500 12.5px/1.45 var(--sans)}' +
    '@media(max-width:760px){.h2-pick{gap:8px}.h2-pick button{height:54px;padding:0 2px;font-size:13.5px;letter-spacing:-.01em;white-space:nowrap;border-radius:18px}.h2-pick small{font-size:11.5px}.h2-done{padding-top:18px}.h2-done .submit{width:100%}}';
  document.head.appendChild(css);

  var tag = document.createElement('p'); tag.className = 'h2-tag';
  tag.textContent = L('Πρόβα: πάτα ό,τι θέλεις, τίποτα δεν στέλνεται.', 'Preview: press anything, nothing is sent.');
  var card = form.querySelector('.book-card'); card.insertBefore(tag, card.firstChild);

  /* ---------- λόγια που αλλάζουν ---------- */
  T.el.hintHold = 'Διάλεξε ένα ελεύθερο Σάββατο ή μια Κυριακή. Δωρεάν, χωρίς προκαταβολή.';
  T.en.hintHold = 'Pick a free Saturday or Sunday. Free of charge, with no deposit.';
  $('modeHint').textContent = tr('hintHold');
  $('hBtn').textContent = L('Κράτα μου τη μέρα', 'Hold my day');
  var put = function (k, t) { var e = document.querySelector('[data-i18n="' + k + '"]'); if (e) e.textContent = t; };
  put('a4', L('Ναι, δωρεάν και χωρίς προκαταβολή, έως 12 μήνες. Οριστικοποιείς το αργότερο 30 μέρες πριν από την εκδήλωση. Για πιο κοντινές εκδηλώσεις κρατάμε τη μέρα για 7 μέρες ή 48 ώρες.', 'Yes, free and with no deposit, for up to 12 months. You confirm at least 30 days before the event. For events coming up sooner we hold the day for 7 days or 48 hours.'));
  put('corp3_p', L('Περιμένεις έγκριση; Σου κρατάμε την ημερομηνία δωρεάν έως 12 μήνες. Αρκεί να οριστικοποιήσεις 30 μέρες πριν από την εκδήλωση.', 'Waiting for approval? We hold the date free of charge for up to 12 months, as long as you confirm 30 days before the event.'));

  /* ---------- οι δύο επιλογές, μόλις διαλέξεις ελεύθερο Σαββατοκύριακο ---------- */
  var nav = $('bStepEvent').querySelector('.wizard-nav'), pick = document.createElement('div');
  pick.className = 'h2-pick'; pick.setAttribute('role', 'group'); pick.setAttribute('aria-label', L('Πώς θέλεις να συνεχίσεις;', 'How would you like to continue?'));
  pick.innerHTML = '<button type="button" class="k"><span>' + L('Κράτα τη μέρα', 'Hold the day') + '</span><small></small></button>' +
    '<button type="button" class="q" data-go="next"><span>' + L('Θέλω προσφορά', 'Get a quote') + '</span><small>' + L('με το μενού σου', 'with your menu') + '</small></button>';
  nav.appendChild(pick);
  pick.querySelector('.k').onclick = function () { window.bookMode('hold'); window.bookShow('hname'); if (!matchMedia('(pointer: coarse)').matches) $('hName').focus({ preventScroll: true }); };

  var strip = document.createElement('div'); strip.className = 'h2-day'; $('holdBox').insertBefore(strip, $('holdBox').firstChild);
  var rules = $('holdBox').querySelector('.hold-terms'), waiting = '';

  var oldDate = updateDate;
  updateDate = function () {
    oldDate.apply(this, arguments);
    var ok = !!selected && !byRequest(selected) && !holdAuth, n = $('calNote');
    if (selected) waiting = '';
    if (ok) form.setAttribute('data-h2', 'pick'); else form.removeAttribute('data-h2');
    if (!ok) return;
    var t = terms(selected), until = short(t.end), h48 = t.kind === 'h48';
    pick.querySelector('small').textContent = h48 ? L('δωρεάν για 48 ώρες', 'free for 48 hours') : L('δωρεάν έως ', 'free until ') + until;
    var line = h48 ? L('Την κρατάμε δωρεάν για 48 ώρες', 'We hold it free for 48 hours') : L('Την κρατάμε δωρεάν έως ', 'We hold it free until ') + full(t.end);
    n.innerHTML = '<b>' + esc(longDate(selected)) + '</b>. ' + (mode === 'hold' ? esc(line) + '.' : L('Είναι ελεύθερη. Πώς θέλεις να συνεχίσεις;', 'It is free. How would you like to continue?'));
    strip.innerHTML = '<b>' + esc(longDate(selected)) + '</b>' + esc(line) + '.';
    rules.innerHTML = L('<b>Δωρεάν, χωρίς προκαταβολή.</b> Θα σου θυμίσουμε με email πριν λήξει. Αν δεν οριστικοποιήσεις ως τότε, η μέρα ελευθερώνεται μόνη της. Χρειάζεσαι κι άλλο χρόνο; Ζήτησέ τον και θα σου απαντήσουμε.',
      '<b>Free, with no deposit.</b> We will remind you by email before it ends. If you have not confirmed by then, the day is released. Need more time? Ask us and we will get back to you.');
  };

  /* ---------- προκρατημένη μέρα: «ειδοποίησέ με αν ελευθερωθεί» ---------- */
  function wait(k) {
    selected = null; waiting = k; updateDate(); renderCal();
    form.setAttribute('data-h2', 'wait'); var n = $('calNote'); n.classList.remove('idle', 'warn');
    n.innerHTML = '<div class="h2-wait"><b>' + esc(longDate(k)) + '</b>. ' + L('Την κρατάει ήδη κάποιος. Αν ελευθερωθεί, θέλεις να σου γράψουμε;', 'Someone is already holding it. Shall we write to you if it is released?') +
      '<div><input type="email" inputmode="email" autocomplete="email" autocapitalize="off" aria-label="Email" placeholder="Email"><button type="button">' + L('Ειδοποίησέ με', 'Notify me') + '</button></div><i role="alert"></i></div>';
    var f = n.querySelector('input'), send = function () {
      if (!/^\S+@\S+\.\S+$/.test(f.value.trim())) { n.querySelector('i').textContent = tr('eEmail'); f.focus(); return; }
      n.innerHTML = '<div class="h2-wait">' + L('Εντάξει. Αν ελευθερωθεί η <b>', 'Done. If <b>') + esc(fmt(k)) + L('</b>, θα σου γράψουμε στο ', '</b> is released, we will write to ') + esc(f.value.trim()) + '.</div>';
    };
    n.querySelector('button').onclick = send;
    f.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); send(); } });
    n.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  var oldCal = renderCal;
  renderCal = function () {
    oldCal.apply(this, arguments);
    var now = key(new Date());
    document.querySelectorAll('#grid .day.hold:not(.busy)').forEach(function (b) {
      var k = iso(cursor.getFullYear(), cursor.getMonth(), Number(b.textContent)); if (k <= now) return;
      b.disabled = false; b.classList.add('h2w'); b.classList.toggle('h2on', k === waiting);
      b.setAttribute('aria-label', b.getAttribute('aria-label') + L(', ειδοποίησέ με αν ελευθερωθεί', ', notify me if it is released'));
      b.onclick = function () { wait(k); };
    });
  };

  /* ---------- μετά το «Κράτα μου τη μέρα» ---------- */
  var done = null;
  function clear() { if (!done) return; done.remove(); done = null; form.removeAttribute('data-held'); $('holdBox').classList.remove('h2-off'); }
  function screen(html) {
    clear(); done = document.createElement('div'); done.className = 'h2-done'; done.innerHTML = html;
    $('holdBox').classList.add('h2-off'); $('holdBox').after(done); form.setAttribute('data-held', '');
    window.bookTop(); var h = done.querySelector('h3'); h.tabIndex = -1; h.focus({ preventScroll: true });
  }
  $('hBtn').onclick = function () {
    if (window.bookGap()) return;
    screen('<h3>' + L('Ένα πάτημα ακόμα', 'One more tap') + '</h3><p>' +
      L('Σου στείλαμε email στο <b>', 'We sent an email to <b>') + esc($('hEmail').value.trim()) + L('</b>. Πάτα το κουμπί «Ναι, κράτα τη μέρα» μέσα σε 1 ώρα και η ', '</b>. Tap “Yes, hold the day” within 1 hour and ') + '<b>' + esc(longDate(selected)) + '</b>' + L(' είναι δική σου.', ' is yours.') + '</p><p>' +
      L('Δεν το βλέπεις; Ψάξε και στα Ανεπιθύμητα (Spam).', 'Can’t see it? Look in your Spam folder too.') + '</p>' +
      '<div class="h2-demo">' + L('Πρόβα: δεν έφυγε email. Δες τι θα έβλεπε ο πελάτης αφού πατήσει το κουμπί.', 'Preview: no email was sent. See what the customer gets after tapping the button.') + '<button type="button" class="wizard-btn">' + L('Ναι, κράτα τη μέρα', 'Yes, hold the day') + '</button></div>');
    done.querySelector('button').onclick = held;
  };
  function held() {
    var t = terms(selected), li = function (b, s) { return '<li><b>' + esc(b) + '</b>' + s + '</li>'; };
    screen('<h3>' + L('Η μέρα κρατήθηκε για σένα', 'The day is held for you') + '</h3><p><b>' + esc(longDate(selected)) + '</b></p><ol>' +
      t.remind.map(function (k) { return li(full(k), L('Σου στέλνουμε υπενθύμιση με email.', 'We send you a reminder by email.')); }).join('') +
      li((t.kind === 'h48' ? L('Σε 48 ώρες, ', 'In 48 hours, ') : L('Έως ', 'Until ')) + full(t.end), L('Οριστικοποιείς την κράτηση. Αλλιώς η μέρα ελευθερώνεται.', 'You confirm the booking. Otherwise the day is released.')) +
      li(full(selected), L('Ανάβουμε τον φούρνο.', 'We light the oven.')) + '</ol><button type="button" class="submit">' + L('Διάλεξε το μενού σου', 'Choose your menu') + '</button>');
    done.querySelector('.submit').onclick = function () {
      $('name').value = $('hName').value; $('phone').value = $('hPhone').value; $('email').value = $('hEmail').value;
      clear(); window.bookMode('book'); var u = window.bookUntil('menu'); window.bookShow(u ? u[0] : 'menu');
    };
  }
  addEventListener('popstate', clear, true);
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a[href$="#book"]')) clear(); }, true);

  /* στην πρόβα δεν φεύγει ούτε αίτημα προσφοράς */
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('#submit')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    $('err').textContent = L('Πρόβα: εδώ δεν στέλνεται αίτημα. Για κανονική κράτηση άνοιξε το bardeque.gr.', 'Preview: no request is sent from here. To book, open bardeque.gr.');
  }, true);

  updateDate(); renderCal();
})();
