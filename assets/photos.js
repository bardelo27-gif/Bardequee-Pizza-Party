/* Bardeque · Νέες φωτογραφίες
   Μπαίνουν από το Telegram, μετά από έγκριση: όσες στέλνονται στο bot και οι νέες του Instagram (telegram-hook → πίνακας site_photos).
   BQPhotos.latest(n) δίνει τις n πιο νέες. Αν η βάση δεν απαντήσει γρήγορα, γυρίζει [] και η σελίδα μένει με τις δικές της φωτογραφίες. */
window.BQPhotos = (function () {
'use strict';
var U = 'https://cuagotbmdxmuxnwnoybu.supabase.co/rest/v1/site_photos?select=id,full_url,thumb_url,alt_el,alt_en&hidden=eq.false&order=added_at.desc,id&limit=12';
var K = 'sb_publishable_NFVoZ-H9gVsIw5oSm7zgCg_y5wUVTlg', WAIT = 1500, list = null;
function load() {
  return list || (list = new Promise(function (done) {
    var t = setTimeout(function () { done([]); }, WAIT);
    fetch(U, { headers: { apikey: K, Authorization: 'Bearer ' + K } })
      .then(function (r) { return r.ok ? r.json() : []; })
      .catch(function () { return []; })
      .then(function (rows) { clearTimeout(t); done(Array.isArray(rows) ? rows : []); });
  }));
}
return { latest: function (n) { return load().then(function (rows) { return rows.slice(0, n); }); } };
})();
