/* Bardeque · bq-lang.js: ο διακόπτης ΕΛ / EN.
   Κάθε γλώσσα έχει τη δική της διεύθυνση: bardeque.gr/ ελληνικά, bardeque.gr/en/ αγγλικά. Ο διακόπτης πάει στην ίδια σελίδα και στο ίδιο σημείο της άλλης γλώσσας, και το site θυμάται την επιλογή.
   Αν είσαι στη μέση μιας κράτησης, όσα έχεις γράψει έρχονται μαζί (bqCarry, index.html). */
(function () {
  'use strict';
  var a = document.getElementById('langBtn'); if (!a) return; var to = a.getAttribute('href'), lang = a.getAttribute('hreflang');
  function aim() { a.setAttribute('href', to + location.search + location.hash); }
  function pick(e) {
    aim(); try { localStorage.setItem('bq-lang', lang); } catch (x) {}
    if (window.bqCarry && !e.button && !e.ctrlKey && !e.metaKey && !e.shiftKey) try { window.bqCarry(); } catch (x) {}      /* σε νέα καρτέλα δεν πάει τίποτα μαζί */
  }
  ['pointerenter', 'pointerdown', 'focus'].forEach(function (n) { a.addEventListener(n, aim); });
  a.addEventListener('click', pick); a.addEventListener('auxclick', pick);
})();
