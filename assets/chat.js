/* Bardeque live chat: ο επισκέπτης γράφει εδώ, το μήνυμα πάει στο Telegram του Bardeque,
   η απάντηση (Reply στο Telegram) εμφανίζεται εδώ. Αποθηκεύεται τοπικά μόνο ο κωδικός της συνομιλίας. */
(function () {
  var API = 'https://cuagotbmdxmuxnwnoybu.supabase.co/functions/v1/visit-notify';
  var KEY = 'bq_chat';
  var en = function () { return (document.documentElement.lang || '').indexOf('en') === 0; };
  var T = function (el, en_) { return en() ? en_ : el; };

  function load() { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || {}; } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  var st = load(); // {thread, token, name, after, log:[{s,b}]}
  st.log = st.log || []; st.after = st.after || 0;

  var css = document.createElement('style');
  css.textContent =
    '.bqlc-btn{position:fixed;left:20px;bottom:calc(20px + env(safe-area-inset-bottom));z-index:70;height:58px;padding:0 22px 0 16px;border:0;border-radius:29px;background:linear-gradient(135deg,#E2C275,#C9A44D);color:#111;display:flex;align-items:center;gap:10px;font:700 15px/1 inherit;letter-spacing:.06em;cursor:pointer;box-shadow:0 10px 30px rgba(0,0,0,.5),0 0 0 0 rgba(226,194,117,.55);animation:bqlcPulse 2.6s ease-out infinite}' +
    '.bqlc-btn:hover{filter:brightness(1.06)}' +
    '.bqlc-btn svg{width:24px;height:24px}' +
    '.bqlc-live{width:9px;height:9px;border-radius:50%;background:#1f9d55;box-shadow:0 0 0 3px rgba(31,157,85,.25)}' +
    '@keyframes bqlcPulse{0%{box-shadow:0 10px 30px rgba(0,0,0,.5),0 0 0 0 rgba(226,194,117,.55)}70%{box-shadow:0 10px 30px rgba(0,0,0,.5),0 0 0 16px rgba(226,194,117,0)}100%{box-shadow:0 10px 30px rgba(0,0,0,.5),0 0 0 0 rgba(226,194,117,0)}}' +
    '@media (prefers-reduced-motion:reduce){.bqlc-btn{animation:none}}' +
    '.bqlc-dot{width:9px;height:9px;border-radius:50%;background:#e2553b;display:none}' +
    '.bqlc-btn.new .bqlc-dot{display:block}' +
    '.bqlc{position:fixed;left:20px;bottom:calc(90px + env(safe-area-inset-bottom));z-index:71;width:min(360px,calc(100vw - 40px));height:min(480px,calc(100vh - 140px));background:#0d0b09;color:#f3ead8;border:1px solid rgba(201,164,77,.5);border-radius:16px;display:none;flex-direction:column;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.6);font-size:15px}' +
    '.bqlc.open{display:flex}' +
    '.bqlc-h{padding:14px 16px;border-bottom:1px solid rgba(201,164,77,.25);display:flex;justify-content:space-between;align-items:center}' +
    '.bqlc-h b{color:#C9A44D;letter-spacing:.06em}.bqlc-h small{display:block;opacity:.7;font-size:12px;margin-top:3px}' +
    '.bqlc-x{background:none;border:0;color:#f3ead8;font-size:22px;cursor:pointer;line-height:1}' +
    '.bqlc-m{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:8px}' +
    '.bqlc-m p{margin:0;max-width:82%;padding:9px 12px;border-radius:12px;line-height:1.45;white-space:pre-wrap;word-wrap:break-word}' +
    '.bqlc-m .v{align-self:flex-end;background:#C9A44D;color:#111}.bqlc-m .o{align-self:flex-start;background:#2a241d}' +
    '.bqlc-m .i{align-self:center;background:none;opacity:.7;font-size:13px;text-align:center}' +
    '.bqlc-f{border-top:1px solid rgba(201,164,77,.25);padding:10px;display:flex;flex-direction:column;gap:8px}' +
    '.bqlc-f input,.bqlc-f textarea{width:100%;box-sizing:border-box;background:#1a1612;color:#f3ead8;border:1px solid rgba(201,164,77,.35);border-radius:10px;padding:10px;font:inherit;font-size:16px;resize:none}' +
    '.bqlc-row{display:flex;gap:8px}.bqlc-row textarea{flex:1}' +
    '.bqlc-send{background:#C9A44D;color:#111;border:0;border-radius:10px;padding:0 16px;font-weight:700;cursor:pointer}' +
    '.bqlc-send:disabled{opacity:.5}' +
    '.bqlc-note{font-size:11px;opacity:.6;line-height:1.4}' +
    '@media (prefers-reduced-motion:no-preference){.bqlc.open{animation:bqlcIn .25s ease}}@keyframes bqlcIn{from{opacity:0;transform:translateY(10px)}}';
  document.head.appendChild(css);

  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'bqlc-btn'; btn.setAttribute('aria-label', 'Live chat');
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/></svg><i class="bqlc-live"></i><span class="bqlc-l"></span><i class="bqlc-dot"></i>';

  var box = document.createElement('div');
  box.className = 'bqlc'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Live chat');
  box.innerHTML =
    '<div class="bqlc-h"><div><b>Bardeque · Live chat</b><small class="bqlc-sub"></small></div><button type="button" class="bqlc-x" aria-label="Close">×</button></div>' +
    '<div class="bqlc-m" aria-live="polite"></div>' +
    '<form class="bqlc-f"><input class="bqlc-name" maxlength="60" autocomplete="given-name"/>' +
    '<div class="bqlc-row"><textarea class="bqlc-txt" rows="2" maxlength="1000" required></textarea><button class="bqlc-send" type="submit"></button></div>' +
    '<div class="bqlc-note"></div></form>';

  function $(s) { return box.querySelector(s); }
  var list = $('.bqlc-m'), form = $('.bqlc-f'), nameI = $('.bqlc-name'), txt = $('.bqlc-txt'), send = $('.bqlc-send');

  function labels() {
    btn.querySelector('.bqlc-l').textContent = 'Live chat';
    $('.bqlc-sub').textContent = T('Απαντάμε συνήθως μέσα σε λίγα λεπτά.', 'We usually reply within a few minutes.');
    nameI.placeholder = T('Το όνομά σου', 'Your name');
    txt.placeholder = T('Γράψε το μήνυμά σου…', 'Type your message…');
    send.textContent = T('Αποστολή', 'Send');
    $('.bqlc-note').textContent = T('Το μήνυμα φτάνει στον Παναγιώτη στο Telegram. Μη γράφεις στοιχεία κάρτας ή κωδικούς.',
      'Your message reaches Panagiotis on Telegram. Please do not share card details or passwords.');
    nameI.style.display = st.thread ? 'none' : '';
  }

  function add(s, b) {
    var p = document.createElement('p'); p.className = s; p.textContent = b; list.appendChild(p);
    list.scrollTop = list.scrollHeight;
  }
  function render() {
    list.textContent = '';
    if (!st.log.length) add('i', T('Γεια σου! Ρώτα μας ό,τι θέλεις για το event σου.', 'Hi! Ask us anything about your event.'));
    st.log.forEach(function (m) { add(m.s, m.b); });
  }

  function post(body) {
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
      .catch(function () { return { ok: false }; });
  }

  var open = false, timer = null;
  function poll() {
    if (!st.thread) return;
    post({ action: 'chat_poll', thread: st.thread, token: st.token, after: st.after }).then(function (r) {
      if (!r || !r.ok || !r.messages) return;
      var got = false;
      r.messages.forEach(function (m) {
        st.after = Math.max(st.after, m.id);
        if (m.sender === 'owner') { st.log.push({ s: 'o', b: m.body }); got = true; if (open) add('o', m.body); }
      });
      st.log = st.log.slice(-60); save(st);
      if (got && !open) btn.classList.add('new');
    });
  }
  function schedule() {
    clearTimeout(timer);
    if (!st.thread) return;
    timer = setTimeout(function () { if (!document.hidden) poll(); schedule(); }, open ? 4000 : 20000);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var b = txt.value.trim(); if (!b) return;
    if (!st.thread && !nameI.value.trim()) { nameI.focus(); return; }
    send.disabled = true;
    post({ action: 'chat_send', thread: st.thread, token: st.token, name: nameI.value.trim(), text: b }).then(function (r) {
      send.disabled = false;
      if (!r || !r.ok) {
        add('i', r && r.throttled ? T('Πολλά μηνύματα μαζί. Περίμενε λίγο και ξαναδοκίμασε.', 'Too many messages. Please wait a moment.')
          : T('Δεν στάλθηκε. Δοκίμασε ξανά ή στείλε μας στο WhatsApp.', 'Not sent. Please try again or message us on WhatsApp.'));
        return;
      }
      if (!st.log.length) list.textContent = '';
      st.thread = r.thread; st.token = r.token;
      if (r.id) st.after = Math.max(st.after, r.id);
      st.log.push({ s: 'v', b: b }); save(st);
      add('v', b); txt.value = ''; nameI.style.display = 'none';
      schedule();
    });
  });
  txt.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit')); }
  });

  function toggle(v) {
    open = v; box.classList.toggle('open', v); btn.classList.remove('new');
    if (v) { labels(); render(); poll(); setTimeout(function () { (st.thread ? txt : nameI).focus(); }, 50); }
    schedule();
  }
  btn.addEventListener('click', function () { toggle(!open); });
  $('.bqlc-x').addEventListener('click', function () { toggle(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) toggle(false); });

  function mount() {
    document.body.appendChild(btn); document.body.appendChild(box); labels();
    new MutationObserver(labels).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    schedule();
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
