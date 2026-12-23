/* Bardeque · η πρώτη οθόνη: τα γράμματα της φράσης μας
   Πρώτη φάση: μόλις ανοίξει η αρχική, πέφτουν μόνα τους και στοιβάζονται στο κάτω μέρος της οθόνης.
   Δεύτερη φάση: τα ελέγχει ο επισκέπτης. Με το scroll προς τα κάτω ανεβαίνουν, προς τα πάνω ξαναπέφτουν (η οθόνη μένει στη θέση της, .hero-run στο assets/fall.css)·
   με το ποντίκι ή το δάχτυλο τα πιάνει και τα πετάει.
   Φυσική: Matter.js (MIT, assets/vendor/matter.min.js). Τρέχει μία φορά, κρυφά, και κρατάμε τη θέση κάθε γράμματος σε μια «ταινία»· στην αρχή παίζει μόνη της, μετά τη γυρίζει το scroll μπρος πίσω.
   Για να κυλά μαλακά: τα γράμματα πέφτουν με αντίσταση αέρα, η ταινία λειαίνεται (soft) και ακολουθεί το scroll με αδράνεια, όχι βήμα βήμα (damp).
   Όταν πιάσεις γράμμα η φυσική τρέχει ζωντανά, και το επόμενο scroll τα ξαναπαίρνει μαλακά στη θέση τους.
   Ζωγραφίζεται σε ένα canvas: δεν είναι βίντεο, οπότε παίζει παντού, και σε εξοικονόμηση ενέργειας. Σταματά μόνη της όταν δεν αλλάζει κάτι.
   Με «μείωση κίνησης» δείχνει κατευθείαν την τελική εικόνα, ακίνητη. */
(function () {
  'use strict';
  var W = window, D = document, H = D.documentElement, M = W.Matter, cv = D.getElementById('fall'), hero = cv && cv.parentNode, run = hero && hero.closest && hero.closest('.hero-run') || hero;
  if (H.classList.contains('pz-run')) return;      /* δοκιμή παζλ (assets/bq-puzzle.js) */
  if (!cv || !M || !W.Path2D) { H.classList.remove('fall-run'); return; }
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, g = cv.getContext('2d'), STEP = 1000 / 240, REC = 4, TICK = STEP * REC;      /* η ταινία κρατά μία θέση κάθε 4 βήματα της φυσικής */
  /* γράμματα: 100 μονάδες ύψος, y = 0 στη γραμμή βάσης. d: σχήμα, p: τα κομμάτια που συγκρούονται */
  /* R: οι λέξεις (ποια γράμματα έχει η καθεμία) · Γραμματοσειρά: Host Grotesk 800, SIL Open Font License */
  var Q = {"t":"Pizza is Passione","R":[[0,1,2,3,4],[5,6],[7,8,9,10,11,12,13,14]],"L":[{"d":"M6.7 0V-100H44.9Q57 -100 64.9 -95.9Q72.9 -91.9 76.8 -84.8Q80.7 -77.7 80.7 -68.9Q80.7 -60.7 76.9 -53.6Q73.1 -46.6 65.2 -42.2Q57.3 -37.9 44.9 -37.9H26.7V0ZM26.7 -54H43.6Q52.4 -54 56.4 -58Q60.4 -62 60.4 -68.9Q60.4 -75.9 56.4 -79.8Q52.4 -83.7 43.6 -83.7H26.7Z","x":6.7,"w":73.7,"p":[[[28,-37.4],[26.6,-0.1],[6.7,-0.1],[6.7,-100]],[[6.7,-100],[47.9,-100],[61.6,-97.4],[73.7,-89.1],[79.1,-79.1],[80.4,-65.1],[76.3,-52.7],[69.1,-44.9],[59.3,-39.9],[28,-37.4]]]},{"d":"M5.1 0V-70.9H25.1V0ZM6 -82.1V-100.7H24.6V-82.1Z","x":89.3,"w":19.9,"p":[[[25,-70.9],[25,-0.1],[5.1,-0.1],[5.1,-70.9]]]},{"d":"M3.4 0V-16L38.7 -54.3H3.9V-70.9H61.6V-54.9L25.7 -16.6H62.3V0Z","x":117.9,"w":58.7,"p":[[[3.4,-16.1],[29.7,-19.3],[33,-16.6]],[[33,-16.6],[62.1,-16.6],[62.1,-0.1],[3.4,-0.1],[3.4,-16.1]],[[61.4,-54.9],[29.7,-19.3],[3.4,-16.1],[34.6,-50.6]],[[61.4,-54.9],[34.6,-50.6],[31.3,-54.4]],[[31.3,-54.4],[3.9,-54.4],[3.9,-70.9],[61.4,-70.9],[61.4,-54.9]]]},{"d":"M3.4 0V-16L38.7 -54.3H3.9V-70.9H61.6V-54.9L25.7 -16.6H62.3V0Z","x":184.3,"w":58.7,"p":[[[3.4,-16.1],[29.7,-19.3],[33,-16.6]],[[33,-16.6],[62.1,-16.6],[62.1,-0.1],[3.4,-0.1],[3.4,-16.1]],[[61.4,-54.9],[29.7,-19.3],[3.4,-16.1],[34.6,-50.6]],[[61.4,-54.9],[34.6,-50.6],[31.3,-54.4]],[[31.3,-54.4],[3.9,-54.4],[3.9,-70.9],[61.4,-70.9],[61.4,-54.9]]]},{"d":"M29.9 1.7Q22 1.7 16.3 -1.1Q10.6 -4 7.5 -8.9Q4.4 -13.7 4.4 -19.6Q4.4 -30.6 12.4 -36.6Q20.3 -42.7 33.1 -42.7Q39.3 -42.7 43.6 -41.9Q48 -41 50.7 -40.1V-43.6Q50.7 -50.6 46.6 -53.7Q42.6 -56.9 36.3 -56.9Q32 -56.9 28.6 -55.1Q25.1 -53.4 24.1 -48.9H5.4Q6.3 -56.4 10.5 -61.7Q14.7 -67 21.4 -69.8Q28.1 -72.6 36.3 -72.6Q52.3 -72.6 61.5 -65.1Q70.7 -57.6 70.7 -43.6V-28.9Q70.7 -23.4 71.4 -20.8Q72 -18.1 73.4 -17.4Q74.9 -16.7 77.1 -16.7H77.7V0H73.3Q65.6 0 60.4 -1.9Q55.3 -3.9 52.9 -9.4Q49.1 -4.6 43.3 -1.4Q37.4 1.7 29.9 1.7ZM34.6 -13.4Q38.7 -13.4 41.6 -15.2Q44.6 -17 46.6 -20.2Q48.6 -23.4 49.6 -27.4Q46.7 -28.3 42.9 -29.1Q39.1 -29.9 35.3 -29.9Q30.9 -29.9 27.7 -27.6Q24.6 -25.4 24.6 -21.3Q24.6 -17.9 27.3 -15.6Q30 -13.4 34.6 -13.4Z","x":251.7,"w":73.1,"p":[[[73.1,-17.6],[77.6,-16.7],[77.6,-0.1]],[[77.6,-0.1],[62.1,-1.4],[70.9,-22.4],[73.1,-17.6]],[[70.9,-22.4],[62.1,-1.4],[52.3,-7.4]],[[70.9,-22.4],[52.3,-7.4],[41.6,-0.7],[31.9,1.6],[20,0.3],[10.9,-4.9],[5.6,-12.7],[4.4,-21.6],[6.3,-29.3],[11.4,-36],[25.3,-42.1],[47.4,-41.1]],[[69.7,-51.9],[70.9,-22.4],[47.4,-41.1],[50.7,-43.9]],[[50.1,-70.9],[62.6,-64.1],[69.7,-51.9],[50.7,-43.9],[48,-52.6]],[[33.7,-72.6],[50.1,-70.9],[48,-52.6],[38,-57]],[[20.7,-69.6],[33.7,-72.6],[38,-57],[28.1,-55.1]],[[28.1,-55.1],[24,-49],[5.4,-49],[12,-63.6],[20.7,-69.6]]]},{"d":"M5.1 0V-70.9H25.1V0ZM6 -82.1V-100.7H24.6V-82.1Z","x":5.1,"w":19.9,"p":[[[25,-70.9],[25,-0.1],[5.1,-0.1],[5.1,-70.9]]]},{"d":"M35.4 1.7Q21.1 1.7 12 -5Q2.9 -11.7 1.7 -22.6H22.1Q23.1 -18.4 27 -15.9Q30.9 -13.4 36.1 -13.4Q42 -13.4 45.1 -15.5Q48.1 -17.6 48.1 -20.6Q48.1 -23 45.9 -24.5Q43.6 -26 38 -26.6Q36 -26.9 32.5 -27.4Q29 -28 26.9 -28.4Q20.9 -29.6 15.9 -32.2Q11 -34.9 8.1 -39.2Q5.3 -43.6 5.3 -49.9Q5.3 -59.4 12.4 -66Q19.6 -72.6 33.4 -72.6Q47.4 -72.6 55.5 -66.4Q63.6 -60.3 64.6 -49.4H45.3Q44.9 -53.3 41.4 -55.3Q38 -57.3 33.6 -57.3Q28.1 -57.3 25.4 -55.4Q22.7 -53.6 22.7 -50.9Q22.7 -46.4 31.6 -44.9Q32.9 -44.7 35.2 -44.4Q37.6 -44 40.1 -43.6Q42.6 -43.3 44 -43Q48.3 -42.4 52.4 -41.1Q56.4 -39.7 59.6 -37.4Q62.9 -35.1 64.7 -31.4Q66.6 -27.7 66.6 -22.3Q66.6 -15.1 63 -9.7Q59.4 -4.3 52.5 -1.3Q45.6 1.7 35.4 1.7Z","x":32,"w":64.7,"p":[[[45.7,-71.1],[54.7,-67],[61.6,-59.4],[64.4,-49.6],[45.3,-49.6],[42.3,-54.9]],[[30.7,-72.6],[45.7,-71.1],[42.3,-54.9],[35,-57.4]],[[19.6,-70.4],[30.7,-72.6],[35,-57.4],[26.9,-56.4]],[[6.4,-57.3],[12.3,-66],[19.6,-70.4],[26.9,-56.4],[22.6,-51.7]],[[19.6,-30.6],[7.6,-40.1],[5.3,-48.1],[6.4,-57.3],[22.6,-51.7],[27,-46]],[[26.3,0.9],[13.3,-4.1],[4.9,-12.7],[1.7,-22.6],[22,-22.6],[26.1,-16.4]],[[26.3,0.9],[26.1,-16.4],[34.4,-13.4]],[[41.9,1.3],[26.3,0.9],[34.4,-13.4],[43,-14.4]],[[61.7,-8.1],[55.1,-2.7],[41.9,1.3],[43,-14.4],[48,-19.3]],[[45.7,-24.7],[19.6,-30.6],[27,-46],[53.4,-40.7]],[[53.4,-40.7],[64.1,-32.4],[66.4,-24.3],[65.6,-15.6],[61.7,-8.1],[48,-19.3],[45.7,-24.7]]]},{"d":"M6.7 0V-100H44.9Q57 -100 64.9 -95.9Q72.9 -91.9 76.8 -84.8Q80.7 -77.7 80.7 -68.9Q80.7 -60.7 76.9 -53.6Q73.1 -46.6 65.2 -42.2Q57.3 -37.9 44.9 -37.9H26.7V0ZM26.7 -54H43.6Q52.4 -54 56.4 -58Q60.4 -62 60.4 -68.9Q60.4 -75.9 56.4 -79.8Q52.4 -83.7 43.6 -83.7H26.7Z","x":6.7,"w":73.7,"p":[[[28,-37.4],[26.6,-0.1],[6.7,-0.1],[6.7,-100]],[[6.7,-100],[47.9,-100],[61.6,-97.4],[73.7,-89.1],[79.1,-79.1],[80.4,-65.1],[76.3,-52.7],[69.1,-44.9],[59.3,-39.9],[28,-37.4]]]},{"d":"M29.9 1.7Q22 1.7 16.3 -1.1Q10.6 -4 7.5 -8.9Q4.4 -13.7 4.4 -19.6Q4.4 -30.6 12.4 -36.6Q20.3 -42.7 33.1 -42.7Q39.3 -42.7 43.6 -41.9Q48 -41 50.7 -40.1V-43.6Q50.7 -50.6 46.6 -53.7Q42.6 -56.9 36.3 -56.9Q32 -56.9 28.6 -55.1Q25.1 -53.4 24.1 -48.9H5.4Q6.3 -56.4 10.5 -61.7Q14.7 -67 21.4 -69.8Q28.1 -72.6 36.3 -72.6Q52.3 -72.6 61.5 -65.1Q70.7 -57.6 70.7 -43.6V-28.9Q70.7 -23.4 71.4 -20.8Q72 -18.1 73.4 -17.4Q74.9 -16.7 77.1 -16.7H77.7V0H73.3Q65.6 0 60.4 -1.9Q55.3 -3.9 52.9 -9.4Q49.1 -4.6 43.3 -1.4Q37.4 1.7 29.9 1.7ZM34.6 -13.4Q38.7 -13.4 41.6 -15.2Q44.6 -17 46.6 -20.2Q48.6 -23.4 49.6 -27.4Q46.7 -28.3 42.9 -29.1Q39.1 -29.9 35.3 -29.9Q30.9 -29.9 27.7 -27.6Q24.6 -25.4 24.6 -21.3Q24.6 -17.9 27.3 -15.6Q30 -13.4 34.6 -13.4Z","x":88.6,"w":73.1,"p":[[[73.1,-17.6],[77.6,-16.7],[77.6,-0.1]],[[77.6,-0.1],[62.1,-1.4],[70.9,-22.4],[73.1,-17.6]],[[70.9,-22.4],[62.1,-1.4],[52.3,-7.4]],[[70.9,-22.4],[52.3,-7.4],[41.6,-0.7],[31.9,1.6],[20,0.3],[10.9,-4.9],[5.6,-12.7],[4.4,-21.6],[6.3,-29.3],[11.4,-36],[25.3,-42.1],[47.4,-41.1]],[[69.7,-51.9],[70.9,-22.4],[47.4,-41.1],[50.7,-43.9]],[[50.1,-70.9],[62.6,-64.1],[69.7,-51.9],[50.7,-43.9],[48,-52.6]],[[33.7,-72.6],[50.1,-70.9],[48,-52.6],[38,-57]],[[20.7,-69.6],[33.7,-72.6],[38,-57],[28.1,-55.1]],[[28.1,-55.1],[24,-49],[5.4,-49],[12,-63.6],[20.7,-69.6]]]},{"d":"M35.4 1.7Q21.1 1.7 12 -5Q2.9 -11.7 1.7 -22.6H22.1Q23.1 -18.4 27 -15.9Q30.9 -13.4 36.1 -13.4Q42 -13.4 45.1 -15.5Q48.1 -17.6 48.1 -20.6Q48.1 -23 45.9 -24.5Q43.6 -26 38 -26.6Q36 -26.9 32.5 -27.4Q29 -28 26.9 -28.4Q20.9 -29.6 15.9 -32.2Q11 -34.9 8.1 -39.2Q5.3 -43.6 5.3 -49.9Q5.3 -59.4 12.4 -66Q19.6 -72.6 33.4 -72.6Q47.4 -72.6 55.5 -66.4Q63.6 -60.3 64.6 -49.4H45.3Q44.9 -53.3 41.4 -55.3Q38 -57.3 33.6 -57.3Q28.1 -57.3 25.4 -55.4Q22.7 -53.6 22.7 -50.9Q22.7 -46.4 31.6 -44.9Q32.9 -44.7 35.2 -44.4Q37.6 -44 40.1 -43.6Q42.6 -43.3 44 -43Q48.3 -42.4 52.4 -41.1Q56.4 -39.7 59.6 -37.4Q62.9 -35.1 64.7 -31.4Q66.6 -27.7 66.6 -22.3Q66.6 -15.1 63 -9.7Q59.4 -4.3 52.5 -1.3Q45.6 1.7 35.4 1.7Z","x":165.1,"w":64.7,"p":[[[45.7,-71.1],[54.7,-67],[61.6,-59.4],[64.4,-49.6],[45.3,-49.6],[42.3,-54.9]],[[30.7,-72.6],[45.7,-71.1],[42.3,-54.9],[35,-57.4]],[[19.6,-70.4],[30.7,-72.6],[35,-57.4],[26.9,-56.4]],[[6.4,-57.3],[12.3,-66],[19.6,-70.4],[26.9,-56.4],[22.6,-51.7]],[[19.6,-30.6],[7.6,-40.1],[5.3,-48.1],[6.4,-57.3],[22.6,-51.7],[27,-46]],[[26.3,0.9],[13.3,-4.1],[4.9,-12.7],[1.7,-22.6],[22,-22.6],[26.1,-16.4]],[[26.3,0.9],[26.1,-16.4],[34.4,-13.4]],[[41.9,1.3],[26.3,0.9],[34.4,-13.4],[43,-14.4]],[[61.7,-8.1],[55.1,-2.7],[41.9,1.3],[43,-14.4],[48,-19.3]],[[45.7,-24.7],[19.6,-30.6],[27,-46],[53.4,-40.7]],[[53.4,-40.7],[64.1,-32.4],[66.4,-24.3],[65.6,-15.6],[61.7,-8.1],[48,-19.3],[45.7,-24.7]]]},{"d":"M35.4 1.7Q21.1 1.7 12 -5Q2.9 -11.7 1.7 -22.6H22.1Q23.1 -18.4 27 -15.9Q30.9 -13.4 36.1 -13.4Q42 -13.4 45.1 -15.5Q48.1 -17.6 48.1 -20.6Q48.1 -23 45.9 -24.5Q43.6 -26 38 -26.6Q36 -26.9 32.5 -27.4Q29 -28 26.9 -28.4Q20.9 -29.6 15.9 -32.2Q11 -34.9 8.1 -39.2Q5.3 -43.6 5.3 -49.9Q5.3 -59.4 12.4 -66Q19.6 -72.6 33.4 -72.6Q47.4 -72.6 55.5 -66.4Q63.6 -60.3 64.6 -49.4H45.3Q44.9 -53.3 41.4 -55.3Q38 -57.3 33.6 -57.3Q28.1 -57.3 25.4 -55.4Q22.7 -53.6 22.7 -50.9Q22.7 -46.4 31.6 -44.9Q32.9 -44.7 35.2 -44.4Q37.6 -44 40.1 -43.6Q42.6 -43.3 44 -43Q48.3 -42.4 52.4 -41.1Q56.4 -39.7 59.6 -37.4Q62.9 -35.1 64.7 -31.4Q66.6 -27.7 66.6 -22.3Q66.6 -15.1 63 -9.7Q59.4 -4.3 52.5 -1.3Q45.6 1.7 35.4 1.7Z","x":235.9,"w":64.7,"p":[[[45.7,-71.1],[54.7,-67],[61.6,-59.4],[64.4,-49.6],[45.3,-49.6],[42.3,-54.9]],[[30.7,-72.6],[45.7,-71.1],[42.3,-54.9],[35,-57.4]],[[19.6,-70.4],[30.7,-72.6],[35,-57.4],[26.9,-56.4]],[[6.4,-57.3],[12.3,-66],[19.6,-70.4],[26.9,-56.4],[22.6,-51.7]],[[19.6,-30.6],[7.6,-40.1],[5.3,-48.1],[6.4,-57.3],[22.6,-51.7],[27,-46]],[[26.3,0.9],[13.3,-4.1],[4.9,-12.7],[1.7,-22.6],[22,-22.6],[26.1,-16.4]],[[26.3,0.9],[26.1,-16.4],[34.4,-13.4]],[[41.9,1.3],[26.3,0.9],[34.4,-13.4],[43,-14.4]],[[61.7,-8.1],[55.1,-2.7],[41.9,1.3],[43,-14.4],[48,-19.3]],[[45.7,-24.7],[19.6,-30.6],[27,-46],[53.4,-40.7]],[[53.4,-40.7],[64.1,-32.4],[66.4,-24.3],[65.6,-15.6],[61.7,-8.1],[48,-19.3],[45.7,-24.7]]]},{"d":"M5.1 0V-70.9H25.1V0ZM6 -82.1V-100.7H24.6V-82.1Z","x":310,"w":19.9,"p":[[[25,-70.9],[25,-0.1],[5.1,-0.1],[5.1,-70.9]]]},{"d":"M41.1 1.7Q30.4 1.7 21.8 -3Q13.1 -7.7 8.1 -16.1Q3 -24.6 3 -35.4Q3 -46.4 8.1 -54.8Q13.1 -63.1 21.9 -67.9Q30.6 -72.6 41.1 -72.6Q51.9 -72.6 60.5 -67.9Q69.1 -63.1 74.2 -54.8Q79.3 -46.4 79.3 -35.4Q79.3 -24.6 74.2 -16.1Q69.1 -7.7 60.5 -3Q51.9 1.7 41.1 1.7ZM41.1 -15.6Q46 -15.6 50 -17.8Q54 -20 56.4 -24.4Q58.7 -28.9 58.7 -35.4Q58.7 -42 56.3 -46.4Q53.9 -50.9 49.9 -53.1Q46 -55.3 41.3 -55.3Q36.4 -55.3 32.4 -53.1Q28.4 -50.9 26 -46.5Q23.6 -42.1 23.6 -35.4Q23.6 -28.9 25.9 -24.4Q28.3 -20 32.3 -17.8Q36.3 -15.6 41.1 -15.6Z","x":338.7,"w":75.1,"p":[[[50.1,-71.7],[62.7,-66.6],[72.4,-57.4],[78.4,-43.7],[78.7,-29],[74,-16],[63.6,-5],[49.4,0.9],[32.7,0.9],[19.4,-4.4],[9.9,-13.4],[3.6,-28.1],[3.7,-43.7],[10.1,-58],[21.4,-67.7],[35.4,-72.3]]]},{"d":"M5.1 0V-70.9H25.1V-60.4Q28.6 -66 34.5 -69.3Q40.4 -72.6 48.4 -72.6Q61.9 -72.6 69 -64.1Q76.1 -55.6 76.1 -39.6V0H56.1V-37.7Q56.1 -46.4 52.6 -51.1Q49.1 -55.7 41.6 -55.7Q34.4 -55.7 29.8 -50.6Q25.1 -45.6 25.1 -36.6V0Z","x":422.6,"w":70.9,"p":[[[66.9,-66.3],[72.9,-57.7],[75.6,-47.4],[76,-0.1],[56.1,-0.1],[55.1,-46.1]],[[50.6,-72.6],[59.3,-70.9],[66.9,-66.3],[55.1,-46.1],[50,-53.7]],[[28.3,-65.7],[39.4,-71.4],[50.6,-72.6],[50,-53.7],[40,-55.9]],[[28.3,-65.7],[40,-55.9],[30.7,-51.9]],[[25.3,-67.6],[28.3,-65.7],[30.7,-51.9],[25.9,-43.9]],[[25.9,-43.9],[25,-0.1],[5.1,-0.1],[5.1,-70.9],[25,-70.9],[25.3,-67.6]]]},{"d":"M40.3 1.7Q29.3 1.7 20.9 -2.9Q12.4 -7.6 7.7 -15.8Q3 -24 3 -34.7Q3 -45.7 7.6 -54.3Q12.3 -62.9 20.7 -67.7Q29.1 -72.6 40.3 -72.6Q50.9 -72.6 59 -68Q67.1 -63.4 71.7 -55.5Q76.3 -47.6 76.3 -37.4Q76.3 -36 76.3 -34.2Q76.3 -32.4 76 -30.6H17.3V-42.6H56Q55.6 -48.9 51.2 -52.6Q46.9 -56.4 40.4 -56.4Q35.6 -56.4 31.5 -54.3Q27.4 -52.1 25.1 -47.8Q22.7 -43.4 22.7 -36.7V-32.6Q22.7 -27.1 24.9 -23.1Q27.1 -19 31.1 -16.8Q35 -14.6 40.1 -14.6Q45.1 -14.6 48.6 -16.8Q52 -19 53.9 -22.6H74.3Q72.3 -15.7 67.5 -10.2Q62.7 -4.7 55.8 -1.5Q48.9 1.7 40.3 1.7Z","x":502.1,"w":72.4,"p":[[[4,-44.7],[9.9,-58],[20.3,-67.6],[34.4,-72.3],[49.9,-71.6],[61.6,-66.4],[70.9,-56.9],[75.7,-43.9],[75.9,-30.7],[26.6,-30.7]],[[3.4,-28.1],[4,-44.7],[26.6,-30.7],[23.6,-28.9]],[[17.6,-5],[8.4,-14.6],[3.4,-28.1],[23.6,-28.9],[28.6,-18.4]],[[30.3,0.6],[17.6,-5],[28.6,-18.4],[38.4,-14.6]],[[45.7,1.3],[30.3,0.6],[38.4,-14.6],[48,-16.4]],[[48,-16.4],[53.9,-22.6],[74.1,-22.6],[70.1,-13.9],[63.3,-6.3],[45.7,1.3]]]}]}, L = Q.L;
  var w = 0, h = 0, dpr = 1, floor = 0, LH = 0, S = 1, eng = null, all = [], items = [], queue = [], order = [], drag = null, sparks = [], raf = 0, last = 0, acc = 0, clock = 0, seen = true, lastHit = 0, crash = 2150, fell = false, walls = [], text = null, list = null, wideU = 0, x0 = 0, veil = null;
  var film = [], hits = [], done = false, auto = false, born = 0, map = null, shown = 0, goal = 0, lag = 0, vel = 0, live = false, liveAt = 0, len = 0, y0 = 0, now0 = 0, stir = 0, amp = 0, on = false, away = false, fresh = false, stale = false;
  var TUM = [[-.2, -.035], [.5, .050], [-.6, .034], [.9, -.052], [-.4, .058], [.8, .040], [.5, -.046], [-.7, .036]];      /* πώς φεύγει το κάθε γράμμα */
  var seed = 7; function rnd() { seed = (seed + 0x6D2B79F5) | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  var AIR = .022;      /* αντίσταση του αέρα: πόσο απαλά κατεβαίνουν */
  var CREAM = '#f6ecd6', BLACK = '#0b0a08';      /* κρεμ γράμματα πάνω στο μαύρο του φόντου· το λεπτό μαύρο περίγραμμα τα ξεχωρίζει όπου ακουμπάνε */

  /* ---- μεγέθη: το πάτωμα είναι το κάτω μέρος της οθόνης (στο κινητό, πάνω από το κουμπί) ---- */
  /* θέση μέσα στην πρώτη οθόνη χωρίς τις κινήσεις του ανοίγματος: τα λόγια και το κουμπί ανεβαίνουν λίγο στην αρχή, και το πάτωμα έβγαινε πιο χαμηλά */
  function topOf(e) { var y = 0; while (e && e !== hero) { y += e.offsetTop; e = e.offsetParent; } return y; }
  function botOf(e) { return topOf(e) + e.offsetHeight; }
  function track() { len = Math.max(0, run.offsetHeight - hero.offsetHeight); y0 = Math.max(0, -(parseFloat(getComputedStyle(hero).top) || 0)); W.bqRun = len ? len + y0 : 0; }      /* bqRun: όσο scroll κρατάει η πτώση· η μπάρα του μενού περιμένει να τελειώσει */
  function measure() {
    var r = hero.getBoundingClientRect(), phone = r.width <= 760, cta = D.querySelector('.hero-fall .hero-cta');
    w = r.width; h = r.height; floor = phone && cta ? topOf(cta) : h; dpr = Math.min(2, W.devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    var flat = h < 480, tall = !phone && h > w, tx = D.querySelector('.hero-fall .hero-in' + (phone ? ' > p' : '')); if (!tx.offsetHeight) tx = D.querySelector('.hero-fall h1'); var yt = botOf(tx), room = floor - (phone || tall ? yt : 70);
    var ls = D.querySelector('.hf-links'); if (ls && !ls.offsetHeight) ls = null; if (ls && phone) { yt = botOf(ls); room = floor - yt; }
    text = phone ? { x1: w + 200, y1: yt + 10 } : { x1: words(['p', '.hero-cta']) - r.left + 26, y1: botOf(cta) + 12 };
    list = ls && !phone ? { x1: words(['.hf-links']) - r.left + 30, y1: botOf(ls) + 6 } : null;
    wideU = Math.max.apply(null, Q.R.map(function (a) { var z = L[a[a.length - 1]]; return z.x + z.w - L[a[0]].x; }));      /* η πιο μεγάλη λέξη, σε μονάδες */
    x0 = phone ? 8 : tall ? 24 : Math.max(w * .36, Math.min(text.x1, w * .5)); var fit = (w - x0 - (phone ? 8 : 26)) / wideU * 100;
    /* ύψος γραμμάτων: κινητό, κινητό στο πλάι, τάμπλετ όρθιο, υπολογιστής */
    LH = flat ? Math.max(48, Math.min(w * .14, room * (phone ? .48 : .37))) : phone ? Math.max(ls ? 54 : 84, Math.min(fit * 1.46, w * .305, room * (ls ? .42 : .46))) : tall ? Math.max(120, Math.min(fit * 1.3, w * .235, room * .34)) : Math.max(130, Math.min(fit * 1.45, w * .178, (floor - 70) * .36, 420));
    S = LH / 100; track();
    /* κινητό και όρθιο τάμπλετ: τα γράμματα βγαίνουν κάτω από τα λόγια, ποτέ πίσω τους (με το scroll μπορεί να σταματήσουν όπου να 'ναι) */
    var vy = phone || tall ? Math.max(yt, list ? list.y1 : 0) + 4 : 0; veil = null;
    if (vy) { veil = { y: vy, h: vy + LH * .1, g: g.createLinearGradient(0, vy, 0, vy + LH * .1) }; veil.g.addColorStop(0, 'rgba(0,0,0,1)'); veil.g.addColorStop(1, 'rgba(0,0,0,0)'); }
  }
  function words(what) { var m = 0; what.forEach(function (q) { var e = D.querySelector('.hero-fall ' + q); if (!e) return; var a = D.createRange(); a.selectNodeContents(e); m = Math.max(m, a.getBoundingClientRect().right); }); return m; }

  /* ---- σκηνή ---- */
  function body(d, i) {
    var parts = d.p.map(function (q) { var v = q.map(function (a) { return { x: a[0] * S, y: a[1] * S }; }); M.Vertices.clockwiseSort(v); return M.Body.create({ position: M.Vertices.centre(v), vertices: v }); });
    var b = M.Body.create({ parts: parts, restitution: .03, friction: .5, frictionStatic: .8, frictionAir: AIR, slop: .4, sleepThreshold: 70 });
    b._c = { x: b.position.x, y: b.position.y }; b._path = new Path2D(d.d); b._d = d; b._i = i; b._ox = b._oy = b._oa = 0; b._f = rnd2(i) * 6.28; return b;
  }
  function rnd2(i) { return (Math.sin(i * 127.1 + 3.7) * 43758.5453 % 1 + 1) % 1; }
  function build() {
    measure(); seed = 7; fell = done = live = auto = false; all = []; items = []; order = []; sparks = []; queue = []; film = []; hits = []; map = null; drag = null; clock = 0; acc = 0; lastHit = 0;
    eng = M.Engine.create({ enableSleeping: true, positionIterations: 12, velocityIterations: 8, constraintIterations: 4 }); eng.gravity.scale = .00105 + LH * 4.6e-6;
    var st = { isStatic: true, friction: .7, frictionStatic: 1, restitution: .1 }, HH = h + 9000;
    M.Composite.add(eng.world, [M.Bodies.rectangle(w / 2, floor + 400, w + 6000, 800, st), M.Bodies.rectangle(-400, h - HH / 2, 800, HH, st), M.Bodies.rectangle(w + 400, h - HH / 2, 800, HH, st)]);
    var phone = w <= 760, at0 = 0;
    var G = eng.gravity.scale * 277.8, V = 6, sep = 0; for (var fy = 0; fy < LH * 1.08; sep += 16.667) { fy += V; V = V * (1 - AIR) + G; }      /* σε πόσα ms ένα γράμμα έχει κατέβει όσο το ύψος του */
    Q.R.slice().reverse().forEach(function (row, k) {      /* πρώτα η τελευταία λέξη, ώστε να στοιβαχτούν με τη σειρά που διαβάζονται */
      var a = L[row[0]].x, z = L[row[row.length - 1]], wide = (z.x + z.w - a) * S, free = w - x0 - (phone ? 8 : 26), sq = Math.min(1, free / wide), left = x0 + (free - wide) * (phone ? .5 : .62), f0 = L[row[0]], cf = f0.x + f0.w / 2, cl = z.x + z.w / 2, t = at0, out = [];
      /* λέξη πιο μεγάλη από τον χώρο: πέφτουν πρώτα τα μισά (1ο, 3ο, 5ο…) και μετά τα ανάμεσα, για να μη γεννιούνται το ένα πάνω στο άλλο */
      if (sq < .98) row = row.filter(function (m, i) { return !(i % 2); }).concat(row.filter(function (m, i) { return i % 2; }));
      row.forEach(function (m) {
        var d = L[m], b = body(d, all.length), c = d.x + d.w / 2, x = sq < 1 ? x0 + f0.w / 2 * S + (cl > cf ? (c - cf) / (cl - cf) : 0) * (free - (f0.w + z.w) / 2 * S) : left + (c - a) * S; b.collisionFilter.mask = -1 ^ 4; b._row = k;
        out.forEach(function (o) { if (Math.abs(o.x - x) < (o.w + d.w) / 2 * S + 6) t = Math.max(t, o.t + sep); });
        M.Body.setPosition(b, { x: x, y: -LH * .8 }); M.Body.setAngle(b, (rnd() - .5) * .22); M.Body.setAngularVelocity(b, (rnd() - .5) * .016);
        crash = t; out.push({ x: x, w: d.w, t: t }); all.push(b); order.push(b); queue.push({ t: t, b: b, v: { x: 0, y: 6 + rnd() * .8 } }); t += 76 + rnd() * 34;
      });
      at0 = crash + Math.max(330, sep);
    });
    born = crash; crash += 850;      /* born: πότε μπήκε το τελευταίο γράμμα */
    walls = [text, list].filter(Boolean); walls.forEach(function (r) { M.Composite.add(eng.world, M.Bodies.rectangle(r.x1 / 2 - 200, r.y1 - 3000, r.x1 + 400, 6000, { isStatic: true, friction: .05, restitution: .25, collisionFilter: { category: 4, mask: -1 } })); });
    M.Events.on(eng, 'collisionStart', hit);
    M.Events.on(eng, 'beforeUpdate', function () { if (live) items.forEach(function (b) { if (b._hang && !b.isSleeping) b.force.y -= b.mass * eng.gravity.scale * (b.position.y < 0 ? .75 : 1); }); });      /* όσα ήταν στον αέρα όταν έπιασες ένα, αιωρούνται· όποιο βγει από πάνω, ξανακατεβαίνει σιγά */
    keep();
  }
  function hit(ev) {
    ev.pairs.forEach(function (p) {
      var A = p.bodyA.parent, B = p.bodyB.parent, a = M.Body.getVelocity(A), b = M.Body.getVelocity(B), n = p.collision.normal, v = Math.abs((a.x - b.x) * n.x + (a.y - b.y) * n.y), s = p.collision.supports[0];
      if (v < 7 || !s || clock - lastHit < 45 || s.y < 0) return; lastHit = clock; var o = { t: clock, x: s.x, y: s.y, n: Math.min(12, 2 + v * .5), k: Math.min(1.3, .5 + v * .04) };
      if (live) burst(o.x, o.y, o.n, o.k); else hits.push(o);
    });
  }
  function burst(x, y, n, k) { for (var i = 0; i < n && sparks.length < 140; i++) { var a = -Math.PI * (.08 + Math.random() * .84), v = (2 + Math.random() * 6.5) * k; sparks.push({ x: x, y: y, u: Math.cos(a) * v * 1.25, v: Math.sin(a) * v, t: 0, m: 380 + Math.random() * 620, s: .8 + Math.random() * 1.5 }); } }

  /* ---- βήμα της φυσικής ---- */
  function mark(b) { b._x = b.position.x; b._y = b.position.y; b._a = b.angle; }
  function step() {
    clock += STEP; items.forEach(mark);
    for (var i = 0; i < queue.length; i++) if (queue[i].t <= clock) { var q = queue.splice(i--, 1)[0]; M.Composite.add(eng.world, q.b); q.b._in = true; M.Body.setVelocity(q.b, q.v); mark(q.b); items.push(q.b); }
    M.Engine.update(eng, STEP);
    if (!live) {
      /* στην αρχή τα γράμματα κρατάνε την ισορροπία τους όρθια: διαβάζεται η λέξη. Μετά σωριάζονται ελεύθερα */
      if (clock < crash + 330) items.forEach(function (b) { if (!b._row && Math.abs(b.angle) < .6) M.Body.setAngularVelocity(b, M.Body.getAngularVelocity(b) * .9644 - b.angle * .005); });
      if (!fell && clock > crash + 330) { fell = true; items.forEach(function (b, i) { M.Sleeping.set(b, false); var v = M.Body.getVelocity(b); M.Body.setVelocity(b, { x: v.x + TUM[i % 8][0] * LH * .007, y: v.y - LH * (.008 + .004 * rnd()) }); M.Body.setAngularVelocity(b, TUM[i % 8][1] * .5); }); }
    }
    /* τα λόγια και τα κουμπιά είναι κι αυτά «στερεά»: ό,τι κατέβηκε κάτω από αυτά δεν ξαναπερνά από πάνω τους */
    items.forEach(function (b) { if (b.collisionFilter.mask !== -1 && b.bounds.min.y > 0 && clear(b)) b.collisionFilter.mask = -1; if (veil && !b._clr && b.bounds.min.y > veil.y + 6) b._clr = clock; });      /* _clr: πότε βγήκε ολόκληρο κάτω από τα λόγια */
    items.forEach(function (b) {
      if (b.position.y > floor + 60 || b.position.x < -LH || b.position.x > w + LH) { M.Sleeping.set(b, false); M.Body.setPosition(b, { x: w * (.2 + .6 * rnd()), y: -LH }); M.Body.setVelocity(b, { x: 0, y: 4 }); mark(b); }
    });
  }
  function clear(b) { return walls.every(function (r) { return b.bounds.min.y > r.y1 + 2 || b.bounds.min.x > r.x1 + 2; }); }

  /* ---- η ταινία: γυρίζεται λίγο λίγο σε κάθε καρέ, για να μην κολλάει το άνοιγμα ---- */
  function keep() { var A = new Float32Array(all.length * 3); all.forEach(function (b, i) { A[i * 3] = b.position.x; A[i * 3 + 1] = b.position.y; A[i * 3 + 2] = b.angle; }); film.push(A); }
  function shoot(ms) {
    var t = performance.now(), i;
    while (!done && performance.now() - t < ms) {
      for (i = 0; i < REC; i++) step(); keep();
      if (fell && (clock > crash + 5200 || items.every(function (b) { return b.isSleeping; }))) { done = true; cut(); }
    }
  }
  /* λείανση: κάθε θέση γίνεται ο μέσος όρος των γειτονικών της, ώστε να μη φαίνονται τινάγματα και να κάθονται μαλακά */
  function soft(r) {
    var K = [], sum = 0, n = film.length, m = film[0].length, out = [], i, j, k, q, F; for (i = -r; i <= r; i++) { K.push(q = Math.exp(-4.5 * i * i / (r * r))); sum += q; }
    for (i = 0; i < n; i++) { F = new Float32Array(m); for (k = -r; k <= r; k++) { var A = film[Math.max(0, Math.min(n - 1, i + k))]; q = K[k + r] / sum; for (j = 0; j < m; j++) F[j] += A[j] * q; } out.push(F); }
    all.forEach(function (b, i) { var a = pose(i, shown), x = a.x, y = a.y, t = a.a, F = film; film = out; a = pose(i, shown); b._ox += x - a.x; b._oy += y - a.y; b._oa += t - a.a; film = F; }); film = out;      /* η αλλαγή δεν φαίνεται: η διαφορά σβήνει σιγά σιγά */
  }
  /* το μοντάζ: κάθε πόντος scroll κουνάει περίπου το ίδιο, χωρίς νεκρά σημεία εκεί που τα γράμματα απλώς ηρεμούν */
  function cut() {
    soft(13); var n = film.length, a = 0, c = [0], u = [], i, j, s, A, B, z;
    for (i = 1; i < n; i++) { A = film[i - 1]; B = film[i]; s = 0; for (j = 0; j < B.length; j += 3) if (B[j + 1] > -LH * .5) s += Math.hypot(B[j] - A[j], B[j + 1] - A[j + 1]) + Math.abs(B[j + 2] - A[j + 2]) * LH * .3; c.push(s); }
    for (i = 1, s = 0, B = c.slice(); i < n; i++) { for (j = -14, A = 0; j <= 14; j++) A += B[Math.max(1, Math.min(n - 1, i + j))]; c[i] = c[i - 1] + A / 29; }      /* και ο ρυθμός αλλάζει μαλακά */
    while (n > a + 9 && c[film.length - 1] - c[n - 2] < 2) n--;      /* το τέλος: από εδώ και κάτω κουνιούνται λιγότερο από 2px όλα μαζί */
    film.length = n; for (z = n - 1; z > a + 1 && c[n - 1] - c[z - 1] < (c[n - 1] - c[a]) * .01;) z--;
    for (i = 0; i < n; i++) u.push(i <= a ? 0 : .22 * Math.min(1, (i - a) / (z - a)) + .78 * (c[i] - c[a]) / (c[n - 1] - c[a]));
    u[n - 1] = 1;
    map = function (s) { var lo = a, hi = n - 1, m; if (s <= 0) return 0; if (s >= 1) return (n - 1) * TICK; while (hi - lo > 1) { m = (lo + hi) >> 1; if (u[m] <= s) lo = m; else hi = m; } return (lo + (s - u[lo]) / Math.max(1e-6, u[hi] - u[lo])) * TICK; };
  }
  var P = { x: 0, y: 0, a: 0, v: 0, dx: 0, dy: 0, da: 0 };
  function pose(i, t) { var n = film.length - 1, f = Math.max(0, Math.min(n, t / TICK)), k = Math.max(0, Math.min(n - 1, f | 0)), u = f - k, A = film[k], B = film[Math.min(n, k + 1)], j = i * 3; P.x = A[j] + (B[j] - A[j]) * u; P.y = A[j + 1] + (B[j + 1] - A[j + 1]) * u; P.a = A[j + 2] + (B[j + 2] - A[j + 2]) * u; P.dx = B[j] - A[j]; P.dy = B[j + 1] - A[j + 1]; P.da = B[j + 2] - A[j + 2]; P.v = Math.hypot(P.dx, P.dy) / TICK; return P; }
  /* πού θέλει το scroll την ταινία: πάνω πάνω στο τέλος της (όλα κάτω, στον σωρό), και όσο κυλάς προς τα κάτω γυρίζει πίσω και τα γράμματα ανεβαίνουν */
  function down() { return len > 0 ? Math.max(0, Math.min(1, (W.pageYOffset - y0) / (len * .94))) : 0; }
  function aim() { var s = down(); return map ? map(1 - s) : s ? (crash + 1500) * (1 - s) : 1e9; }

  /* ---- ζωγραφική ---- */
  function paint(dt, t) {
    var i, b, k = dt / 16.67, A = amp * LH; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); g.save(); g.beginPath(); g.rect(0, 0, w, floor); g.clip();
    g.fillStyle = CREAM; g.strokeStyle = BLACK; g.lineWidth = Math.max(3.4, 3 / S); g.lineJoin = 'round';
    for (i = 0; i < order.length; i++) {
      b = order[i]; if (live) { if (b._out) continue; b.x = b._x + (b.position.x - b._x) * t; b.y = b._y + (b.position.y - b._y) * t; b.a = b._a + (b.angle - b._a) * t; }
      else { pose(b._i, shown); var f = Math.min(1, P.v / .4) * A; b.x = P.x + b._ox; b.y = P.y + b._oy + Math.sin(now0 / 900 + b._f) * f * .022; b.a = P.a + b._oa + Math.sin(now0 / 1300 + b._f * 2) * f / LH * .022; }
      if (b.y < -LH * 1.1) continue;
      /* κάτω από τα λόγια κάθε γράμμα βγαίνει ολόκληρο από το σκοτάδι, όχι κομμένο· όσα βγήκαν ή κάθισαν, φαίνονται καθαρά */
      if (veil) { var o = Math.max((b.y - veil.y - LH * .07) / (LH * .4), live ? +b._free : shown >= b._clr ? 1 : b.y > veil.y ? 1 - P.v / .05 : 0); if (o <= .1) continue; o = Math.min(1, o); g.globalAlpha = o * o * (3 - 2 * o); }
      g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.translate(-b._c.x, -b._c.y); g.scale(S, S); g.stroke(b._path); g.fill(b._path); g.restore();
    }
    if (veil) { g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; g.fillStyle = veil.g; g.fillRect(0, 0, w, veil.h); g.globalCompositeOperation = 'source-over'; }
    if (sparks.length) { g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (i = 0; i < sparks.length; i++) { var p = sparks[i]; p.t += dt; if (p.t > p.m) { sparks.splice(i--, 1); continue; } p.v += .22 * k; p.x += p.u * k; p.y += p.v * k; p.u *= .985; if (p.y > floor - 1 && p.v > 0) { p.y = floor - 1; p.v *= -.35; } var l = 1 - p.t / p.m; g.globalAlpha = l; g.strokeStyle = l > .7 ? '#fff0c4' : l > .38 ? '#ffb64e' : '#e4551f'; g.lineWidth = p.s; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.u * 1.5, p.y - p.v * 1.5); g.stroke(); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    g.restore();
  }

  /* ---- καρέ ---- */
  /* ελατήριο χωρίς ταλάντωση: ξεκινά μαλακά, φρενάρει μαλακά. lag: σε πόσα ms περίπου προλαβαίνει το scroll */
  function damp(to, dt) { var o = 2 / lag, x = o * dt, e = 1 / (1 + x + .48 * x * x + .235 * x * x * x), d = shown - to, t = (vel + o * d) * dt; vel = (vel - o * t) * e; return to + (d + t) * e; }
  function frame(now) {
    raf = 0; if (!seen || D.hidden) { last = 0; return; }
    var dt = last ? Math.min(48, now - last) : 16, busy = false, was = shown, i, b, k; last = now; now0 += dt;
    if (!done) { shoot(auto ? 8 : 14); busy = true; if (done && !auto && !live) { shown = aim(); vel = 0; show(true); } }
    if (live) { acc += dt; while (acc >= STEP) { step(); acc -= STEP; } busy = !!drag || !items.every(function (b) { return b.isSleeping; }); }
    else {
      goal = aim(); b = Math.min(goal, (film.length - 1) * TICK);
      if (auto) { shown = Math.min(shown + dt, Math.max(shown, b)); busy = true; if (shown >= goal) { auto = false; vel = 0; } }      /* πρώτη φάση: παίζει μόνη της. Αν ο επισκέπτης κυλήσει στο μεταξύ, από το σημείο που συναντιούνται και μετά κάνει κουμάντο το scroll */
      else { shown = damp(b, dt); if (Math.abs(goal - shown) < .6 && Math.abs(vel) < .02) { shown = goal; vel = 0; } else busy = true; }
      if (shown > was) for (i = 0; i < hits.length; i++) if (hits[i].t > was && hits[i].t <= shown) burst(hits[i].x, hits[i].y, hits[i].n, hits[i].k);      /* σπίθες εκεί που χτυπάνε, μόνο προς τα κάτω */
      k = Math.exp(-dt / 210); for (i = 0; i < all.length; i++) { b = all[i]; if (!b._ox && !b._oy && !b._oa) continue; b._ox *= k; b._oy *= k; b._oa *= k; if (Math.abs(b._ox) + Math.abs(b._oy) + Math.abs(b._oa) * LH < .3) b._ox = b._oy = b._oa = 0; busy = true; }
      /* όσο δεν κυλάς, όσα είναι στον αέρα αιωρούνται λίγο· μετά από μισό λεπτό ησυχάζουν, για να μην καίνε μπαταρία */
      k = !auto && now0 - stir < 30000 && shown < (film.length - 1) * TICK ? 1 : 0; amp += (k - amp) * Math.min(1, dt / (k ? 900 : 260)); if (!k && amp < .01) amp = 0; if (amp) busy = true;
    }
    paint(dt, acc / STEP); if (busy || sparks.length) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && !calm && film.length) raf = requestAnimationFrame(frame); }

  /* ---- χέρι: πιάνεις, τραβάς, πετάς. Ένα απλό πάτημα το κάνει να πηδήξει. Στο κινητό η κάθετη κίνηση κυλά κανονικά τη σελίδα ---- */
  function goLive() {
    live = true; liveAt = goal; acc = 0; items = [];
    all.forEach(function (b) {
      var p = pose(b._i, shown), v = p.v, inn = b.y > -LH * .75; b._out = !inn; if (inn !== b._in) { M.Composite[inn ? 'add' : 'remove'](eng.world, b); b._in = inn; } if (!inn) return;
      /* αν τα πιάσεις ενώ ακόμα πέφτουν, τα υπόλοιπα συνεχίζουν με τη φόρα τους· αν τα έχει σταματήσει το scroll στον αέρα, μένουν εκεί */
      M.Sleeping.set(b, false); M.Body.setPosition(b, { x: b.x, y: b.y }); M.Body.setAngle(b, b.a); M.Body.setVelocity(b, auto ? { x: p.dx, y: p.dy } : { x: 0, y: 0 }); M.Body.setAngularVelocity(b, auto ? p.da : 0);
      b._free = shown >= b._clr || v < .05; b._hang = !auto && v > .06; b.frictionAir = b._hang ? .03 : auto ? AIR : .006; b.collisionFilter.mask = clear(b) ? -1 : -1 ^ 4; b._ox = b._oy = b._oa = 0; mark(b); items.push(b);
    });
    auto = false;
  }
  function goFilm() {
    letGo(); live = false;
    all.forEach(function (b) { if (b._out) return; var p = pose(b._i, shown), a = b.angle - p.a; b._ox = b.position.x - p.x; b._oy = b.position.y - p.y; b._oa = Math.atan2(Math.sin(a), Math.cos(a)); });
  }
  function at(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  function inside(q, x, y) { for (var i = 0, j = q.length - 1, c = false; i < q.length; j = i++) if (q[i][1] > y !== q[j][1] > y && x < (q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) c = !c; return c; }
  function under(p) {
    if (veil && p.y < veil.y) return null;
    for (var i = order.length - 1; i >= 0; i--) {
      var b = order[i]; if (b.x === undefined || live && b._out) continue; var dx = p.x - b.x, dy = p.y - b.y, c = Math.cos(b.a), s = Math.sin(b.a), X = (dx * c + dy * s + b._c.x) / S, Y = (dy * c - dx * s + b._c.y) / S;
      for (var k = 0; k < b._d.p.length; k++) if (inside(b._d.p[k], X, Y)) return b;
    }
    return null;
  }
  function letGo() { if (!drag) return; M.Composite.remove(eng.world, drag.c); drag = null; cv.classList.remove('hold'); }
  cv.addEventListener('pointerdown', function (e) {
    if (e.button || calm || !done || auto && shown < born + 80) return; var p = at(e), b = under(p); stir = now0; if (!b) return; if (!live) goLive(); if (b._out) return; M.Sleeping.set(b, false); wake();
    var c = M.Constraint.create({ pointA: p, bodyB: b, pointB: { x: p.x - b.position.x, y: p.y - b.position.y }, stiffness: .11, damping: .10, length: .01 }); c.angleB = b.angle; M.Composite.add(eng.world, c);
    drag = { b: b, c: c, id: e.pointerId, x: p.x, y: p.y, t: performance.now(), far: 0 }; order.splice(order.indexOf(b), 1); order.push(b); try { cv.setPointerCapture(e.pointerId); } catch (x) {} cv.classList.add('hold');
  });
  cv.addEventListener('pointermove', function (e) {
    var p = at(e); if (!drag) { if (e.pointerType === 'mouse') cv.classList.toggle('over', done && !!under(p)); return; } if (e.pointerId !== drag.id) return;
    drag.far = Math.max(drag.far, Math.hypot(p.x - drag.x, p.y - drag.y)); drag.c.pointA.x = p.x; drag.c.pointA.y = p.y; items.forEach(function (o) { if (o.isSleeping) M.Sleeping.set(o, false); }); wake();
  });
  function drop(e) {
    if (!drag || e.pointerId !== drag.id) return; var b = drag.b, tap = drag.far < 7 && performance.now() - drag.t < 280 && e.type === 'pointerup'; letGo(); stir = now0; wake();
    var v = M.Body.getVelocity(b), m = Math.hypot(v.x, v.y), X = 26 + LH * .05; if (m > X) M.Body.setVelocity(b, { x: v.x * X / m, y: v.y * X / m }); M.Body.setAngularVelocity(b, Math.max(-.3, Math.min(.3, M.Body.getAngularVelocity(b))));
    if (!tap) return; items.forEach(function (o) { if (Math.abs(o.position.x - b.position.x) < LH * 1.3) M.Sleeping.set(o, false); });
    M.Body.setVelocity(b, { x: (Math.random() - .5) * 9, y: -(9 + LH * .024) }); M.Body.setAngularVelocity(b, (Math.random() - .5) * .16); burst(b.position.x, Math.min(floor - 4, b.position.y + LH * .4), 12, 1.1);
  }
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { cv.addEventListener(n, drop); });

  /* ---- το scroll: πάει την ταινία μπρος πίσω ---- */
  W.addEventListener('scroll', function () { if (away) return; if (fresh) { fresh = false; home(); return; } if (calm || !film.length) return; var a = aim(); if (Math.abs(a - goal) < .01 && !live) return; if (live) { if (Math.abs(a - liveAt) < 1) return; goFilm(); } goal = a; lag = 300; stir = now0; wake(); }, { passive: true });

  /* ---- ξεκίνημα, αλλαγή μεγέθους ---- */
  function start() {
    if (!hero.offsetWidth) { stale = true; return; } stale = false;      /* ανοιχτή άλλη σελίδα (assets/bq-pages.js): ετοιμάζεται όταν ανοίξει η αρχική */
    build(); if (calm) { shoot(1e9); shown = (film.length - 1) * TICK; paint(0, 0); return; }
    shoot(12); enter(); ahead();
  }
  function show(on) { cv.style.transition = on ? 'opacity .5s linear' : 'none'; cv.style.opacity = on ? 1 : 0; }
  /* όποιος βρίσκεται πάνω πάνω, βλέπει τα γράμματα να πέφτουν. Όποιος γύρισε σε σημείο πιο κάτω, τα βρίσκει όπως τα άφησε (μέχρι να είναι έτοιμη η ταινία, δεν φαίνονται) */
  function enter() { goal = aim(); auto = !down(); shown = auto ? -320 : goal; vel = amp = 0; lag = 300; stir = now0; if (auto) { cv.style.transition = cv.style.opacity = ''; } else if (!done) show(false); wake(); }
  /* η αρχική άνοιξε ξανά */
  function home() { if (!on) return; if (stale || Math.abs(hero.offsetWidth - w) > 2 || Math.abs(hero.offsetHeight - h) > 2) { start(); return; } if (calm) return; letGo(); live = false; all.forEach(function (b) { b._ox = b._oy = b._oa = 0; }); enter(); }
  W.addEventListener('bq:page', function (e) { away = e.detail !== 'home'; if (!away) { fresh = true; if (!calm) track(); } });
  var idle = 0; function ahead() { clearTimeout(idle); if (done || !film.length || seen && !D.hidden) return; shoot(8); idle = setTimeout(ahead, 40); }      /* όποιος μπήκε πιο κάτω (π.χ. #book): η ταινία ετοιμάζεται με την ησυχία της */
  away = !hero.offsetWidth; if (!calm) track();
  /* η μπάρα διευθύνσεων του κινητού αλλάζει το ύψος του παραθύρου, όχι της πρώτης οθόνης (100svh): τότε δεν ξαναγυρίζεται τίποτα */
  var rs = 0; W.addEventListener('resize', function () { clearTimeout(rs); rs = setTimeout(function () { if (!on) return; if (!hero.offsetWidth) { stale = true; return; } if (!calm) track(); if (Math.abs(hero.offsetWidth - w) < 2 && Math.abs(hero.offsetHeight - h) < 2) wake(); else start(); }, 180); });
  new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen) wake(); else ahead(); }).observe(hero); D.addEventListener('visibilitychange', function () { if (!D.hidden) wake(); });
  function go() { if (on) return; on = true; start(); } if (D.fonts && D.fonts.ready) { D.fonts.ready.then(go); setTimeout(go, 1600); } else go();      /* περιμένει τα γράμματα του κειμένου, για να ξέρει πού τελειώνει */
  W.addEventListener('pageshow', function (e) { if (e.persisted) wake(); });
  W.BQFall = { again: start, _s: function () { return { shown: Math.round(shown), goal: Math.round(goal), auto: auto, end: Math.round((film.length - 1) * TICK), done: done, live: live, raf: !!raf, amp: +amp.toFixed(2), sparks: sparks.length, len: len, y0: y0, floor: floor, LH: LH, w: w, h: h, items: all.map(function (b) { return [Math.round(b.x), Math.round(b.y), +(b.a || 0).toFixed(2)]; }) }; },
    _at: function (t) { shoot(1e9); shown = t; amp = 0; paint(0, 0); return { born: Math.round(born), crash: Math.round(crash), end: (film.length - 1) * TICK, LH: Math.round(LH), floor: floor, map: [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1].map(function (s) { return Math.round(map(s)); }) }; } };
})();
