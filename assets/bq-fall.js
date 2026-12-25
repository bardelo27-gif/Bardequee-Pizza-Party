/* Bardeque · bq-fall.js: τα γράμματα της πρώτης οθόνης
   Η φράση: στα ελληνικά «Ο χώρος σου. Η φωτιά μας.» (assets/bq-fall-el.js), στην αγγλική σελίδα «Your Place. Our Fire.» (το Q πιο κάτω).
   1. Μόλις ανοίξει η αρχική, πετάγονται από κάτω, το καθένα από τυχαίο σημείο και γυρισμένο όπως να 'ναι, και γράφουν τη φράση: στον υπολογιστή δεξιά από το «Δες το βίντεο», στη μέση του ύψους, στο κινητό στη μέση.
   2. Η φράση μένει εκεί 3 δευτερόλεπτα (HOLD).
   3. Μετά κατεβαίνουν σαν συννεφάκια: αργά, με μικρή σταθερή ταχύτητα (CLOUD), λικνίζονται, ακουμπούν μαλακά και μένουν σκορπισμένα στο πάτωμα. Κάθε φορά αλλιώς.
   Από τη στιγμή που βγαίνει η φράση, ο επισκέπτης πιάνει όποιο γράμμα θέλει με το ποντίκι ή το δάχτυλο, το πάει όπου θέλει ή το πετάει. Ένα απλό πάτημα το κάνει να πηδήξει.
   Το scroll (ροδέλα, trackpad ή σύρσιμο με το δάχτυλο) τα κουνά: πάνε μαζί με την κίνηση, όσο πιο γρήγορα τόσο πιο δυνατά. Όσο στέκεται η φράση, ταλαντεύονται στη θέση τους, και με δυνατό scroll η φράση σκορπίζει.
   Μόλις σταματήσει το scroll, κατεβαίνουν πάλι σιγά σιγά, και όταν κάτσουν η φράση ξαναβγαίνει, μένει 3 δευτερόλεπτα και ξαναπέφτουν.
   Γραμματοσειρές: η φράση βγαίνει πρώτα με την Playpen Sans (στα αγγλικά με την Bagel Fat One) και, όσο στέκεται, γυρίζει γράμμα γράμμα σε άλλη. Κάθε φορά που ξαναβγαίνει έχει άλλη. Στο πάτωμα αλλάζουν ένα ένα, και όσο τα κουνά το scroll πολύ πιο γρήγορα.
   Οι υπόλοιπες είναι στο assets/bq-fall-fonts-el.js (αγγλικά: assets/bq-fall-fonts.js) και φορτώνουν αφού βγει η φράση.
   Χρώματα: απαλά παστέλ που ακολουθούν τον ουρανό (assets/bq-sky.js), πάντα σε απόχρωση που ξεχωρίζει από αυτόν. Δες INKS.
   Το πέταγμα είναι σχεδιασμένη κίνηση (μία διαδρομή για κάθε γράμμα). Η πτώση και το χέρι είναι φυσική: Matter.js (MIT, assets/vendor/matter.min.js).
   Ζωγραφίζεται σε ένα canvas: δεν είναι βίντεο, οπότε παίζει παντού, και σε εξοικονόμηση ενέργειας. Σταματά μόνη της όταν δεν αλλάζει κάτι.
   Με «μείωση κίνησης» δείχνει κατευθείαν τη φράση, ακίνητη. */
(function () {
  'use strict';
  var W = window, D = document, H = D.documentElement, M = W.Matter, cv = D.getElementById('fall'), hero = cv && cv.parentNode;
  if (!cv || !M || !W.Path2D || H.classList.contains('pz-run')) return;      /* pz-run: η δοκιμή με το παζλ (assets/bq-puzzle.js) */
  var HOLD = 3000;      /* πόσο μένει η φράση στη μέση, σε χιλιοστά του δευτερολέπτου */
  var CLOUD = .01;      /* πόσο αργά κατεβαίνουν: πόσα ύψη γράμματος σε κάθε καρέ. Με .01 ένα γράμμα θέλει 1,7 δευτερόλεπτα για να κατέβει όσο το ύψος του, περίπου σαν χιόνι. Μικρότερο: πιο αργά */
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, g = cv.getContext('2d'), STEP = 1000 / 240, TICK = 1000 / 60, AIR = .028, DRAG = .05, TAU = Math.PI * 2;      /* STEP: βήμα της φυσικής · TICK: ένα καρέ · AIR, DRAG: πόσο τα φρενάρει ο αέρας, κάτω και όσο αιωρούνται */
  /* Μία γραμματοσειρά: G: γράμματα, 100 μονάδες ύψος, y = 0 στη γραμμή βάσης. d: σχήμα, t: πού είναι η κορυφή, p: τα στερεά που συγκρούονται (στο i μαζί με την τελεία)
     R: οι δύο γραμμές, πρώτα η κάτω. w: πλάτος, t: ύψος, g: κάθε γράμμα και πού αρχίζει · Γραμματοσειρά: Bagel Fat One, SIL Open Font License */
  var Q = {G:{".":{"d":"M20.7 2.2Q12.5 2.2 8 -2.1Q3.4 -6.5 3.4 -13.6Q3.4 -20.9 8.1 -25.5Q12.8 -30 20.7 -30Q28.4 -30 33 -25.6Q37.6 -21.1 37.6 -13.8Q37.6 -6.6 33.2 -2.2Q28.8 2.2 20.7 2.2Z","t":-30.0,"p":[[[19.1,-30.0],[10.1,-27.1],[5.7,-22.5],[3.5,-15.1],[3.9,-9.6],[5.7,-5.0],[11.0,0.1],[16.1,1.8],[27.9,1.1],[33.2,-2.2],[37.2,-9.7],[37.6,-15.2],[35.3,-22.6],[29.9,-27.8]]]},"F":{"d":"M19 0Q12.3 0 8.3 -3.7Q4.4 -7.4 4.4 -14.6L4.4 -34Q4.4 -48.6 8.8 -56.2Q13.2 -63.8 20 -67.1L19.3 -69.7L16.9 -69.7Q10.6 -69.7 7 -73.8Q3.3 -77.8 3.2 -84.8Q3 -91.7 6.8 -95.9Q10.6 -100 16.9 -100L65.2 -100Q79.9 -100 79.9 -86.2Q79.9 -80 76.3 -76.3Q72.7 -72.6 65.2 -72.6L38.3 -72.6Q33.2 -72.6 33.2 -66.7L33.2 -56.7Q39.7 -58.5 46.7 -60.9Q53.7 -63.2 60.2 -63.2Q67.1 -63.2 70.9 -59.8Q74.7 -56.5 74.7 -49.6Q74.7 -42.8 70.9 -39.5Q67.1 -36.1 60.2 -36Q53.7 -35.8 46.6 -38.1Q39.5 -40.4 33.1 -42.1L32.9 -14.6Q32.9 -7.4 29.1 -3.7Q25.3 0 19 0Z","t":-100.0,"p":[[[15.7,-100.0],[9.3,-98.0],[6.1,-95.0],[3.2,-86.2],[4.4,-13.2],[7.6,-4.5],[15.2,-0.3],[24.7,-0.9],[71.6,-40.2],[74.3,-45.8],[79.7,-83.8],[78.6,-93.3],[76.2,-96.6],[68.0,-99.9]]]},"O":{"d":"M48.9 0.4Q34.2 0.4 24 -6.1Q13.8 -12.5 8.5 -24Q3.3 -35.4 3.3 -50.3Q3.3 -65 8.5 -76.5Q13.8 -88 24 -94.6Q34.2 -101.1 48.9 -101.1Q63.6 -101.1 73.8 -94.6Q83.9 -88 89.1 -76.5Q94.4 -65 94.4 -50.3Q94.4 -35.4 89.1 -24Q83.9 -12.5 73.8 -6.1Q63.6 0.4 48.9 0.4ZM20.7 -52.5Q20.7 -48.2 22.7 -44.4Q24.8 -40.6 30.9 -38.4Q36.9 -36.1 48.9 -36.1Q60.9 -36.1 66.9 -38.4Q72.9 -40.6 74.9 -44.4Q77 -48.2 77 -52.5Q77 -56.9 74.9 -60.4Q72.9 -63.9 66.9 -66Q60.9 -68.2 48.9 -68.2Q36.9 -68.2 30.9 -66Q24.8 -63.9 22.7 -60.4Q20.7 -56.9 20.7 -52.5Z","t":-101.1,"p":[[[40.5,-100.5],[30.5,-97.9],[20.1,-91.7],[12.1,-83.0],[7.5,-74.2],[4.6,-64.2],[3.4,-53.2],[3.8,-41.7],[5.9,-31.1],[9.6,-21.7],[16.6,-12.0],[26.1,-4.8],[40.5,-0.2],[51.8,0.3],[62.5,-1.2],[71.7,-4.8],[81.1,-12.0],[88.0,-21.7],[91.8,-31.1],[93.9,-41.7],[94.3,-53.2],[93.0,-64.2],[90.1,-74.2],[85.5,-83.0],[77.6,-91.7],[71.7,-95.8],[62.5,-99.5],[51.8,-101.0]]]},"P":{"d":"M32.9 -31.8L32.9 -14.6Q32.9 -7.4 29.1 -3.7Q25.3 0 19.1 0L19 0Q12.3 0 8.3 -3.7Q4.4 -7.4 4.4 -14.6L4.4 -34Q4.4 -48.6 8.8 -56.2Q13.2 -63.8 20 -67.1L19.3 -69.7L16.9 -69.7Q10.6 -69.7 7 -73.8Q3.3 -77.8 3.2 -84.8Q3 -91.7 6.8 -96Q10.6 -100.3 16.9 -100.3L53.2 -100.3Q67.1 -100.3 75.8 -91.9Q84.6 -83.6 84.6 -65.7Q84.6 -52.8 80 -45.3Q75.5 -37.9 68 -34.8Q60.6 -31.8 51.9 -31.8ZM31.1 -58.4Q31.1 -55.4 32.3 -54.4Q33.5 -53.4 36.5 -53.4L49.3 -53.4Q55.1 -53.4 57.7 -56.1Q60.3 -58.8 60.3 -63.8Q60.3 -68.7 57.7 -71.3Q55.1 -74 49.3 -74L36.5 -74Q33.5 -74 32.3 -73.1Q31.1 -72.3 31.1 -69.1Z","t":-100.3,"p":[[[15.7,-100.2],[9.3,-98.2],[6.1,-95.1],[3.2,-86.2],[4.4,-13.2],[7.6,-4.5],[10.9,-1.8],[20.4,-0.0],[27.5,-2.4],[74.8,-39.0],[81.7,-48.5],[83.8,-56.2],[84.6,-65.7],[83.2,-78.5],[79.0,-88.2],[75.8,-91.9],[65.8,-98.2],[55.9,-100.2]]]},"Y":{"d":"M5.6 -73.7Q1.7 -82.2 3.9 -89Q6.1 -95.9 12.3 -98.6Q18.6 -101.4 25.1 -98.7Q31.7 -96 34.7 -87.5Q36.2 -83.2 36.9 -77.6Q37.6 -72 38.5 -66.9Q39.4 -61.7 41.5 -58.3Q43.7 -55 48.2 -55Q52.8 -55 55 -58.3Q57.2 -61.7 58.1 -66.9Q59 -72 59.6 -77.6Q60.2 -83.2 61.7 -87.5Q64.9 -96 71.3 -98.7Q77.8 -101.4 84.2 -98.6Q90.4 -95.9 92.6 -89Q94.8 -82.2 90.8 -73.7Q88.7 -69.3 85.3 -65.4Q82 -61.4 78 -57.3Q74 -53.2 70 -48.1Q66 -43.1 62.7 -36.6L62.7 -13.1Q62.7 -7.4 58.5 -3.7Q54.4 0 48.2 0Q42.1 0 37.9 -3.7Q33.7 -7.4 33.7 -13.1L33.7 -36.6Q30.6 -43.1 26.6 -48.1Q22.6 -53.2 18.6 -57.3Q14.6 -61.4 11.2 -65.4Q7.7 -69.3 5.6 -73.7Z","t":-100.0,"p":[[[17.4,-100.0],[12.3,-98.6],[7.9,-95.8],[3.5,-87.7],[3.2,-81.8],[7.0,-71.1],[33.7,-35.0],[62.7,-35.0],[89.4,-71.1],[93.2,-81.8],[92.9,-87.7],[88.5,-95.8],[84.2,-98.6],[79.1,-100.0]],[[31.4,-41.0],[33.9,-10.9],[37.9,-3.7],[42.6,-0.9],[51.7,-0.3],[59.3,-4.5],[62.5,-10.9],[65.1,-41.0]]]},"a":{"d":"M24.1 0Q13.9 0 8.2 -5.5Q2.5 -11 2.5 -20.9Q2.5 -30.9 9.1 -35.3Q15.7 -39.8 26 -39.8Q32.1 -39.8 37.1 -39Q42 -38.2 46 -36.6L46.4 -36.6L46.4 -38.7Q46.4 -41.9 44.1 -43.7Q41.7 -45.6 38.2 -45.5Q34.7 -45.5 32.3 -45Q29.9 -44.6 26.3 -43.7Q19.7 -42 14.9 -43.9Q10.1 -45.9 8.3 -51.5Q6.6 -57.4 9 -61.4Q11.4 -65.4 16.4 -67.6Q20.7 -69.7 26 -71.1Q31.3 -72.5 37.5 -72.5Q55.5 -72.5 64 -63.7Q72.5 -55 72.5 -34.4L72.5 -13.1Q72.5 -7.4 69 -3.7Q65.6 0 59.5 0Q52.9 0 49.7 -3.7Q46.4 -7.4 46.4 -12.8L46.4 -16L43.7 -16Q43.7 -12.4 42.4 -8.7Q41 -5 37 -2.5Q32.9 0 24.1 0ZM25.5 -30.2Q25.5 -27.8 27.2 -26.9Q28.9 -25.9 34.7 -25.9Q39.9 -25.9 42 -26.9Q44.1 -27.8 44.1 -30.2Q44.1 -32.4 42 -33.3Q39.9 -34.2 34.7 -34.2Q28.9 -34.2 27.2 -33.3Q25.5 -32.4 25.5 -30.2Z","t":-72.5,"p":[[[37.5,-72.5],[28.1,-71.6],[13.6,-66.1],[8.2,-59.8],[2.7,-24.7],[2.7,-17.1],[4.5,-10.6],[9.4,-4.5],[15.0,-1.4],[22.1,-0.1],[60.7,-0.0],[64.9,-0.9],[69.0,-3.7],[71.6,-7.9],[72.4,-38.4],[70.3,-52.0],[65.6,-61.8],[60.2,-66.9],[50.4,-71.1]]]},"c":{"d":"M39.1 0.4Q28.4 0.4 20.1 -4.1Q11.8 -8.5 7.2 -16.8Q2.5 -25.1 2.5 -36.2Q2.5 -47.4 7.2 -55.6Q11.8 -63.9 20.2 -68.5Q28.5 -73 39.4 -73Q47.9 -73 54.5 -71.2Q61 -69.4 64.8 -65.8Q68.6 -62.3 68.6 -56.9Q68.6 -50.4 65.3 -46.8Q62 -43.1 55.8 -43.1Q51.7 -43.1 47.6 -44.4Q43.5 -45.6 37.2 -45.6Q32 -45.6 28.4 -43.9Q24.8 -42.3 24.8 -37.9Q24.8 -33.3 28.4 -31.3Q32 -29.3 37.2 -29.3Q41.5 -29.3 44.4 -30.2Q47.2 -31 49.9 -31.8Q52.5 -32.6 55.8 -32.6Q62.8 -32.6 66.2 -28.6Q69.6 -24.5 69.6 -18.2Q69.6 -12.8 65.6 -8.6Q61.6 -4.4 54.7 -2Q47.8 0.4 39.1 0.4Z","t":-73.0,"p":[[[39.4,-73.0],[23.6,-70.1],[14.1,-64.2],[6.3,-54.0],[3.7,-46.7],[2.9,-29.8],[4.8,-22.0],[9.2,-13.7],[15.5,-7.1],[21.8,-3.2],[30.9,-0.3],[39.1,0.4],[51.9,-1.1],[61.9,-5.5],[65.6,-8.6],[68.9,-14.1],[68.6,-57.9],[67.6,-61.8],[61.3,-68.4],[51.8,-71.9]]]},"e":{"d":"M3.2 -35.8Q3.2 -46.7 7.5 -55Q11.8 -63.2 19.9 -67.9Q28 -72.6 39.1 -72.6Q47.8 -72.6 54.8 -69.4Q61.7 -66.3 65.7 -61Q69.7 -55.6 69.7 -49.3Q69.7 -42.7 65.8 -39.9Q62 -37.2 54.4 -37.2L25.5 -37.2Q25.5 -33.6 28.3 -31.3Q31.1 -28.9 37.9 -28.9Q41.3 -28.9 44.3 -29.6Q47.2 -30.3 50.3 -30.9Q53.4 -31.5 57.3 -31.5Q62.8 -31.5 66.4 -27.6Q70 -23.7 70 -16.8Q70 -8.7 61.6 -4.1Q53.3 0.4 39.8 0.4Q30.3 0.4 22 -3.3Q13.6 -7 8.4 -15.1Q3.2 -23.1 3.2 -35.8ZM47.8 -41.7Q49.9 -41.7 49.2 -43.7Q48.6 -45.6 45.9 -47.7Q43.1 -49.7 37.9 -49.7Q31.8 -49.7 28.9 -47.1Q25.9 -44.5 25.9 -41.7Z","t":-72.6,"p":[[[39.1,-72.6],[30.7,-71.8],[23.3,-69.6],[16.8,-65.9],[10.4,-59.6],[6.7,-53.3],[3.9,-44.1],[4.0,-26.4],[6.5,-18.5],[13.1,-9.3],[18.8,-5.0],[25.3,-2.0],[39.8,0.4],[49.8,-0.3],[58.1,-2.5],[64.6,-6.1],[69.6,-13.7],[69.7,-50.6],[67.1,-58.8],[59.8,-66.5],[51.9,-70.6]]]},"i":{"d":"M16.9 0Q10.5 0 7.3 -3.6Q4.1 -7.2 4.1 -12.5L4.1 -59.6Q4.1 -65.6 7.3 -69Q10.5 -72.5 16.9 -72.5Q23.4 -72.5 26.7 -69Q29.9 -65.6 29.9 -59.9L29.9 -12.5Q29.9 -7.2 26.5 -3.6Q23.1 0 16.9 0ZM3.2 -88Q3.2 -93.9 6.8 -97.6Q10.5 -101.2 16.9 -101.2Q23.8 -101.2 27.2 -97.7Q30.6 -94.1 30.6 -88.2Q30.6 -82.4 27.2 -78.9Q23.8 -75.3 16.9 -75.3Q10.2 -75.3 6.7 -78.9Q3.2 -82.4 3.2 -88Z","t":-101.2,"p":[[[11.2,-100.3],[7.6,-98.3],[3.8,-92.4],[4.9,-7.6],[7.3,-3.6],[13.4,-0.3],[22.4,-0.9],[26.5,-3.6],[29.9,-11.5],[30.0,-92.5],[28.4,-96.1],[24.9,-99.5],[20.8,-100.9]]]},"l":{"d":"M16.7 0Q9.9 0 6.5 -3.6Q3.2 -7.2 3.2 -12.5L3.2 -92.4Q3.2 -98.3 6.5 -102.3Q9.9 -106.2 16.7 -106.2Q22.7 -106.2 26 -102.3Q29.3 -98.3 29.3 -92.7L29.3 -12.5Q29.3 -7.2 26 -3.6Q22.7 0 16.7 0Z","t":-106.2,"p":[[[12.9,-105.8],[8.0,-103.7],[5.3,-100.6],[3.2,-93.6],[3.2,-11.5],[6.5,-3.6],[12.9,-0.3],[22.0,-0.9],[26.0,-3.6],[29.3,-11.5],[29.3,-93.8],[26.0,-102.3],[22.0,-105.2]]]},"o":{"d":"M38.4 0.3Q22.3 0.3 12.7 -9.3Q3.2 -18.9 3.2 -36.4Q3.2 -47.1 7.6 -55.2Q12 -63.4 19.9 -68Q27.8 -72.6 38.4 -72.6Q50.3 -72.6 58.1 -68Q66 -63.4 69.9 -55.2Q73.8 -47.1 73.8 -36.4Q73.8 -18.9 65.1 -9.3Q56.3 0.3 38.4 0.3ZM19.6 -38.7Q19.6 -34.4 23.8 -32.7Q28.1 -31 38.4 -31Q48.8 -31 53 -32.7Q57.3 -34.4 57.3 -38.7Q57.3 -42.8 53 -44.5Q48.8 -46.1 38.4 -46.1Q28.1 -46.1 23.8 -44.5Q19.6 -42.8 19.6 -38.7Z","t":-72.6,"p":[[[28.5,-71.4],[21.5,-68.9],[11.7,-61.2],[6.0,-51.9],[3.2,-36.4],[4.7,-23.6],[9.3,-13.4],[16.8,-5.9],[23.9,-2.1],[35.3,0.2],[48.3,-0.6],[59.0,-4.4],[68.2,-13.4],[72.4,-23.6],[73.8,-36.4],[71.3,-51.9],[66.1,-61.2],[61.1,-66.0],[53.1,-70.3],[45.2,-72.2]]]},"r":{"d":"M17.4 0Q10.9 0 7.3 -3.7Q3.7 -7.4 3.7 -13.1L3.7 -58.3Q3.7 -64.2 7.3 -68.1Q10.9 -72 17.4 -72Q23.8 -72 27.3 -68.1Q30.7 -64.2 30.7 -58.5L30.7 -55.6L33.3 -55.6Q33.9 -62.9 38.8 -67.6Q43.8 -72.3 50.6 -72.3Q57.3 -72.3 61.2 -68.2Q65.2 -64 65.2 -57.2Q65.2 -50.7 61.4 -46.4Q57.7 -42.1 51.9 -42.1Q47.1 -42.1 43.9 -44.4Q40.6 -46.7 39.1 -49.7Q34.7 -50.3 32.7 -48.8Q30.7 -47.4 30.7 -43.1L30.7 -13.1Q30.7 -7.4 27.3 -3.7Q23.8 0 17.4 0Z","t":-72.3,"p":[[[16.1,-72.0],[11.6,-71.1],[7.3,-68.1],[4.6,-63.7],[3.7,-35.3],[30.7,-35.3],[56.2,-42.8],[62.8,-48.2],[64.8,-53.5],[65.1,-58.5],[62.6,-66.4],[59.5,-69.7],[53.1,-72.1]],[[3.7,-41.3],[4.6,-7.9],[8.8,-2.4],[13.7,-0.3],[23.1,-0.9],[27.3,-3.7],[29.9,-7.9],[30.7,-41.3]]]},"u":{"d":"M25.8 0Q16.1 0 10.1 -7.3Q4 -14.6 3.9 -27.8L3.7 -59.6Q3.7 -65.6 7.4 -68.9Q11 -72.3 17.4 -72.3Q23.4 -72.3 27.1 -68.9Q30.9 -65.6 30.9 -59.6L30.9 -30.9Q30.9 -20.5 39 -20.5Q43 -20.5 44.4 -23.5Q45.7 -26.4 45.7 -31.1L45.7 -59.6Q45.7 -65 49.4 -68.7Q53.2 -72.3 59.1 -72.3Q65.3 -72.3 68.7 -68.7Q72 -65 72 -59.6L72 -14.5Q72 -7.9 69.1 -3.9Q66.1 0 59.5 0Q53 0 49.4 -3.9Q45.7 -7.9 45.7 -14.5L45.7 -16.8L43.3 -16.8Q43.3 -8.8 38.5 -4.4Q33.7 0 25.8 0Z","t":-72.3,"p":[[[16.1,-72.3],[8.1,-69.6],[5.0,-65.8],[3.9,-61.9],[4.1,-22.8],[7.9,-10.5],[12.6,-4.7],[17.0,-1.8],[23.9,-0.1],[60.8,-0.0],[67.0,-1.9],[69.6,-4.7],[72.0,-13.2],[72.0,-60.7],[68.7,-68.7],[64.6,-71.4]]]}},R:[{"w":548.5,"t":101.2,"g":[["O",-3.4],["u",93.2],["r",168.7],["F",260.1],["i",341.8],["r",375.6],["e",438.5],[".",511.0]]},{"w":692.8,"t":106.2,"g":[["Y",-3.2],["o",76.7],["u",152.2],["r",227.7],["P",319.1],["l",405.7],["a",438.3],["c",512.8],["e",582.7],[".",655.2]]}]}, UP = 1, LINE = 0, TOP = 0;
  var SAY = W.BQFallSay || { more: 'assets/bq-fall-fonts.js?v=2' }, DEEP = 0; if (SAY.first) Q = SAY.first;      /* DEEP: πόσο κατεβαίνουν κάτω από τη γραμμή τα φ, μ, ς της κάτω γραμμής */
  var INK = [], BG = '', DOT = '', LIGHT = false, SHADE = [], CUT = false;      /* τα χρώματα τα λέει το assets/fall.css (--h-…): INK κάτω και πάνω γραμμή, BG φόντο, DOT οι τελείες, SHADE αποχρώσεις μέσα σε κάθε γράμμα, CUT γύρω του φαίνεται το φόντο */
  var w = 0, h = 0, dpr = 1, floor = 0, LH = 0, phone = false, rows = [], walls = [], base = [], aim = [], solids = [], E = {}, low = false, owe = false;      /* walls: ως πού φτάνουν τα λόγια τώρα · base: με κλειστή λίστα · aim: εκεί που πάνε όσο ανοίγει ή κλείνει · low: η λίστα άνοιξε πάνω στη θέση της φράσης */
  var eng = null, all = [], items = [], order = [], sparks = [], queue = [], clock = 0, lastHit = 0;      /* all: όλα τα γράμματα · items: όσα έχουν αφεθεί στη φυσική · queue: όσα περιμένουν να πέσουν */
  var mode = '', film = [], shown = 0, end = 0, hold = 0, owed = false;      /* mode: up βγαίνει η φράση · on μένει · down πέφτουν και μένουν κάτω */
  var raf = 0, last = 0, acc = 0, seen = true, on = false, away = false, fresh = false, stale = false, drag = null, pend = null, hov = null;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function slide(t) { t = clamp(t, 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); }
  function turn(a) { return a - Math.round(a / TAU) * TAU; }      /* η γωνία από −180 έως 180 μοίρες */
  function some(a, b) { return a + Math.random() * (b - a); }
  function side() { return Math.random() < .5 ? -1 : 1; }
  /* ---- γραμματοσειρές. SETS: όσες έχουν φορτώσει, πρώτη η Q · cur: με ποια βγαίνει η φράση · DECK: η σειρά, ανακατεμένη, για να μην ξαναβγαίνει η ίδια πριν περάσουν όλες ---- */
  var SETS = [], cur = null, DECK = [], lead = null, FLIP = 400;      /* FLIP: πόσο κρατάει το γύρισμα ενός γράμματος */
  /* up: η πάνω γραμμή παίρνει το ίδιο πλάτος με την κάτω · line: πόσο πιο ψηλά πατάει · top: το ύψος όλης της φράσης */
  function type(q) {
    if (q.top) return q; q.up = q.R[0].w / q.R[1].w; q.line = q.l || q.R[0].t + 22; q.top = q.line + q.R[1].t * q.up; Object.keys(q.G).forEach(function (k) { q.G[k].path = new Path2D(q.G[k].d); q.G[k].beads = beads(q.G[k]); });
    q.deep = q.R[0].g.reduce(function (m, a) { q.G[a[0]].p.forEach(function (v) { v.forEach(function (o) { m = Math.max(m, o[1]); }); }); return m; }, 0);
    var i = q.G.i, j = i ? i.d.lastIndexOf('M') : 0; if (j > 0) { i.stem = new Path2D(i.d.slice(0, j)); i.dot = new Path2D(i.d.slice(j)); } q.G['.'].dot = q.G['.'].path; return q;
  }
  function first(q) { Q = type(q); UP = q.up; LINE = q.line; TOP = q.top; DEEP = q.deep > 8 ? q.deep : 0; SETS = [q]; cur = q; }
  function next() {
    if (SETS.length < 2) return cur; if (lead) { var q = lead; lead = null; DECK = DECK.filter(function (o) { return o !== q; }); return q; }
    DECK = DECK.filter(function (o) { return o !== cur; }); if (!DECK.length) DECK = SETS.filter(function (o) { return o !== cur; }).sort(function () { return Math.random() - .5; }); return DECK.pop();
  }
  /* πού πατά η φράση σε κάθε γραμματοσειρά: ίδιο πλάτος και ίδιο κέντρο με την πρώτη */
  function fit(q) {
    if (q === Q) return rows; if (q.at === rows) return q.fit; type(q); q.at = rows;
    var wd = Q.R[0].w * rows[0].k, ht = TOP * rows[0].k, k = Math.min(wd / q.R[0].w, ht * 1.1 / q.top), x = rows[0].x + (wd - q.R[0].w * k) / 2, y = rows[0].y - ht / 2 + q.top * k / 2; if (phone) y = Math.max(y, walls[0].y1 - 2 + q.top * k);
    return q.fit = [{ k: k, x: x, y: y }, { k: k * q.up, x: x, y: y - q.line * k }];
  }
  function paints() {
    var c = getComputedStyle(H), v = function (n) { return c.getPropertyValue(n).trim(); }, m; INK = [v('--h-b') || '#f6ecd6', v('--h-a') || '#f6ecd6']; BG = v('--h-bg') || '#0b0a08'; DOT = v('--h-dot'); CUT = v('--h-cut') === '1'; SHADE = v('--h-shade').split(',').map(function (q) { return q.trim(); }).filter(Boolean);
    m = /^#(..)(..)(..)$/.exec(BG); LIGHT = !!m && parseInt(m[1], 16) * .3 + parseInt(m[2], 16) * .59 + parseInt(m[3], 16) * .11 > 150;
  }

  /* ---- πού μπαίνει η φράση, χωρίς να ακουμπά τα λόγια, τα κουμπιά ή τη λίστα και με χώρο από κάτω για να πέσει.
     Υπολογιστής: δεξιά από το «Δες το βίντεο», στη μέση του ύψους, ως το δεξί περιθώριο · κινητό, όρθιο tablet: όσο πιο κοντά στη μέση της σελίδας και όσο πιο μεγάλη γίνεται ---- */
  function topOf(e) { var y = 0; while (e && e !== hero) { y += e.offsetTop; e = e.offsetParent; } return y; }      /* χωρίς τις κινήσεις του ανοίγματος */
  function botOf(e) { return topOf(e) + e.offsetHeight; }
  function rightOf(sel, of) {      /* κείμενο: ως εκεί που φτάνουν τα γράμματα · σύνδεσμος: όλος, με το συν του */
    var m = 0; (of || hero).querySelectorAll(sel).forEach(function (e) { if (!e.offsetHeight) return; var a = e; if (e.tagName !== 'A') { a = D.createRange(); a.selectNodeContents(e); } m = Math.max(m, a.getBoundingClientRect().right); }); return m - hero.getBoundingClientRect().left;
  }
  /* τα όρια που δεν περνούν τα γράμματα, δεξιά (x1) και κάτω (y1). Κινητό: όλο το πλάτος, ως κάτω από τη λίστα. Αλλιώς τρία: τα λόγια με τα κουμπιά, η λίστα, και το κομμάτι της που είναι ανοιχτό (p) */
  function edges(p) {
    var ls = E.ls, q; if (phone) return [{ x1: w + 400, y1: botOf(ls || E.tx) + 10 }];
    var o = [{ x1: rightOf('.hero-in > p, .hero-cta') + 24, y1: botOf(E.cta) + 22 }]; if (!ls) return o;
    q = { x1: rightOf('.hf-links > a') + 34, y1: botOf(ls) + 18 }; o.push(q, p ? { x1: Math.max(q.x1, rightOf('a, span', p) + 28), y1: botOf(p) + 12 } : { x1: q.x1, y1: q.y1 }); return o;
  }
  function copy(a) { return a.map(function (q) { return { x1: q.x1, y1: q.y1 }; }); }
  function measure() {
    var r = hero.getBoundingClientRect(), cta = hero.querySelector('.hero-cta'), tx = hero.querySelector('.hero-in > p'), ls = hero.querySelector('.hf-links'), best = null, k;
    if (!tx.offsetHeight) tx = hero.querySelector('h1'); if (ls && !ls.offsetHeight) ls = null; E = { cta: cta, tx: tx, ls: ls };
    w = r.width; h = r.height; phone = w <= 760; floor = phone ? topOf(cta) : h; dpr = Math.min(2, W.devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);      /* το πάτωμα: το κάτω μέρος της οθόνης, στο κινητό πάνω από το κουμπί */
    walls = edges(); base = copy(walls); aim = base; low = owe = false; hero.classList.remove('hl-tight');
    if (ls && !phone) ls.style.setProperty('--hl-w', Math.round(walls[0].x1 - 24 - ls.getBoundingClientRect().left + r.left) + 'px');      /* ό,τι ανοίγει δεν βγαίνει πιο δεξιά από τα κουμπιά */
    var edge = Math.min(120, hero.querySelector('.hero-in').offsetLeft), left = phone ? 10 : edge, drop = Math.max(40, Math.min(h * .12, (floor - walls[0].y1) * .34)), aside = !phone && (h > w * 1.15 || h < 480);      /* drop: το λιγότερο που αφήνει από κάτω · aside: σε όρθιο tablet και πλαγιαστό κινητό μπορεί να πάει και λίγο δεξιά */
    for (k = 3.4; k > .3; k -= .01) {
      var pw = Q.R[0].w * k, ph = (TOP + DEEP) * k, x = (w - pw) / 2, y = (h - ph) / 2; if (x < left) continue;
      var low = walls.reduce(function (v, q) { return x < q.x1 ? Math.max(v, q.y1) : v; }, y), far = walls.reduce(function (v, q) { return y < q.y1 ? Math.max(v, q.x1) : v; }, x);
      [[x, low], [far, y]].forEach(function (p, i) { if (i && !aside || p[1] + ph > floor - drop || p[0] + pw > w - left + 1) return; var s = Math.pow(k, .7) * Math.max(.05, 1 - 2.9 * Math.max(0, (p[1] + ph / 2) / h - .5) - 1.7 * (p[0] - x) / w); if (!best || s > best.s) best = { s: s, k: k, x: p[0], y: p[1] }; });
    }
    if (!best) { k = Math.min((w - 2 * left) / Q.R[0].w, Math.max(30, floor - walls[0].y1) * .7 / (TOP + DEEP)); best = { k: k, x: (w - Q.R[0].w * k) / 2, y: floor - (TOP + DEEP) * k * 1.3 }; }
    if (!phone && h >= 480) {
      var x0 = walls[0].x1 + 8, x1 = w - edge * .72, kr = Math.min((x1 - x0) / Q.R[0].w, h * .5 / (TOP + DEEP));      /* στα στενά παράθυρα δεξιά θα έβγαινε πολύ μικρή: μένει η άλλη θέση */
      if (kr > best.k * .7) best = { k: kr, x: x0 + (x1 - x0 - Q.R[0].w * kr) / 2, y: (h - (TOP + DEEP) * kr) / 2 };
    }
    k = best.k; LH = k * 100; rows = [{ k: k, x: best.x, y: best.y + TOP * k }, { k: k * UP, x: best.x, y: best.y + (TOP - LINE) * k }];      /* y: πού πατάει κάθε γραμμή */
  }

  /* αποχρώσεις μέσα στο γράμμα: το φως μένει από πάνω όσο κι αν γυρίσει. o: το σχήμα του, a: η γωνία του, C: τα χρώματα από πάνω προς τα κάτω */
  function shade(o, a, C) {
    var x = o.c.x / o.k, y = o.c.y / o.k, r = o.r / o.k * .92, s = Math.sin(a) * r, c = Math.cos(a) * r, q = g.createLinearGradient(x - s, y - c, x + s, y + c), n = C.length - 1;
    C.forEach(function (k, i) { q.addColorStop(i / n, k); }); return q;
  }
  /* ---- χρώματα των γραμμάτων. Μία σειρά για κάθε ουρανό του assets/bq-sky.js, με την ίδια σειρά: απόχρωση στην αρχή της φράσης, στο τέλος της, και ένταση.
     Απόχρωση σε μοίρες: 178 μέντα, 204 πετρόλ, 250 γαλάζιο, 290 λεβάντα, 330 μωβ, 368 ροζ, 390 κοραλί. Από το ένα στο άλλο περνούν μόνο από γαλάζιο, λεβάντα και ροζ, ποτέ από λαδί ή καφέ.
     Πόσο ανοιχτά βγαίνουν το λέει το TONE: στη φράση, και κάτω στο πάτωμα. Πιο ψηλά γίνονται πιο απαλά, αλλά ξεχωρίζουν λιγότερο από τον ουρανό ---- */
  var INKS = [
    [368, 390, .100],      /* γαλάζιο */
    [178, 204, .078],      /* λεβάντα */
    [250, 282, .092],      /* ροζ */
    [290, 330, .092],      /* ροδακινί */
    [238, 196, .082],      /* βανίλια */
    [382, 356, .100]       /* μέντα */
  ], TONE = [.665, .640], inked = 0, dye = false;
  function tint(now) {
    if (!dye || now - inked < 60) return; inked = now; var S = W.BQSky, T = S.t(), wd = Q.R[0].w * rows[0].k, y0 = rows[1].y;
    all.forEach(function (b) {
      var x = clamp((b._tx - rows[0].x) / wd, 0, 1), v = S.mix(Math.max(0, T + (x - .5) * 3 + b._late)).map(function (u) { return u * u * u; }), n = v.reduce(function (m, u) { return m + u; }, 0), a = 0, c = 0, L = TONE[0] + (TONE[1] - TONE[0]) * clamp((b.y - y0) / Math.max(1, floor - y0), 0, 1), A, B;
      INKS.forEach(function (q, i) { a += v[i] / n * (q[0] + (q[1] - q[0]) * x); c += v[i] / n * q[2]; }); A = Math.cos(a / 360 * TAU) * c; B = Math.sin(a / 360 * TAU) * c;
      b._ink = [L + .045, L + .015, L - .02, L - .055].map(function (l) { return S.css(l, A, B); });
    });
  }

  /* ---- σκηνή ---- */
  /* δίνει στο b το σχήμα του γράμματος G, όρθιο. Χωρίς b φτιάχνει καινούργιο */
  function mould(b, G, k) {
    var lf = 1e9, rt = -1e9, bt = 0, P = G.p.map(function (q) { var v = q.map(function (a) { lf = Math.min(lf, a[0] * k); rt = Math.max(rt, a[0] * k); bt = Math.max(bt, a[1] * k); return { x: a[0] * k, y: a[1] * k }; }); M.Vertices.clockwiseSort(v); return M.Body.create({ position: M.Vertices.centre(v), vertices: v }); });
    if (b) { M.Body.setAngle(b, 0); M.Body.setVelocity(b, { x: 0, y: 0 }); M.Body.setAngularVelocity(b, 0); M.Body.setPosition(b, { x: 0, y: 0 }); M.Body.setParts(b, P); } else b = M.Body.create({ parts: P, restitution: .15, friction: .3, frictionStatic: .5, frictionAir: AIR, slop: .3, sleepThreshold: 38 });
    b._c = { x: b.position.x, y: b.position.y }; b._k = k; b._G = G; b._up = b._c.y - G.t * k; b._dn = -b._c.y; b._bt = bt - b._c.y; b._lf = b._c.x - lf; b._rt = rt - b._c.x; b._w = b._lf + b._rt; b._r = Math.max(b._w, b._up + b._bt) * .55; return b;      /* _up, _dn, _bt, _lf, _rt: από το κέντρο βάρους ως την κορυφή, τη γραμμή που πατά, το πιο χαμηλό του σημείο (στα φ, ρ, ς πιο κάτω από τη γραμμή), την αριστερή και τη δεξιά άκρη */
  }
  function body(G, k) {
    var b = mould(null, G, k); b._h = b._over = b._kick = 0; b._z = 1; b._mv = 0; b._in = b._hang = false; b._i = all.length; b._m = b.collisionFilter.mask; b._sw = { x: 0, y: 0, a: 0, u: 0, v: 0, w: 0 }; b._q = Q; b._fl = b._was = null; b._late = some(-.6, .6); b._lift = 0; b._tc = b._dr = b._va = b._st = 0; b._cw = some(2500, 4200); b._cp = some(0, TAU); b._sq = 0; deal(b); return b;
  }
  /* ---- ένα γράμμα αλλάζει γραμματοσειρά: γυρίζει σαν κάρτα, και από πίσω έχει το ίδιο γράμμα με άλλο σχήμα. _was: το σχήμα που είχε, ως τη μέση της στροφής · hold: περιμένει να φύγει από το πάτωμα ---- */
  function look(b) { var f = b._fl; return f && f.on && f.t < FLIP / 2 && b._was || { G: b._G, k: b._k, c: b._c, r: b._r }; }
  function dress(b, q) {
    var R = type(q).R[b._row].g[b._n], F = fit(q)[b._row], a = b.angle, p = { x: b.position.x, y: b.position.y }, v = M.Body.getVelocity(b), r = M.Body.getAngularVelocity(b), x = b._tx, y = b._ty, l = look(b), was = { G: l.G, k: l.k, c: l.c, r: l.r }, near = [], lo = -1e9, lf = 1e9, rt = -1e9, B = b.bounds;
    if (b._in && !b._hang) near = items.filter(function (o) { return o !== b && !o._hang && o.bounds.min.x < B.max.x + 9 && o.bounds.max.x > B.min.x - 9 && o.bounds.min.y < B.max.y + 9 && o.bounds.max.y > B.min.y - 9; });
    mould(b, q.G[R[0]], F.k); b._q = q; b._was = was; b._tx = F.x + R[1] * F.k + b._c.x; b._ty = F.y - b._dn; if (b._hang) { was.x = x - b._tx; was.y = y - b._ty; p = { x: b._tx, y: b._ty }; }
    M.Body.setPosition(b, p); M.Body.setAngle(b, a);
    if (b._in && !b._hang) {      /* στο πάτωμα: το νέο σχήμα δεν βγαίνει από την οθόνη, και ξυπνούν όσα ακουμπούσαν πάνω του */
      b.vertices.forEach(function (o) { lo = Math.max(lo, o.y); lf = Math.min(lf, o.x); rt = Math.max(rt, o.x); }); M.Body.translate(b, { x: lf < 1 ? 1 - lf : rt > w - 1 ? w - 1 - rt : 0, y: Math.min(0, floor - .5 - lo) });
      M.Body.setVelocity(b, v); M.Body.setAngularVelocity(b, r); M.Sleeping.set(b, false); near.forEach(function (o) { M.Sleeping.set(o, false); });
    }
    if (b._in) mark(b);
  }
  function turnTo(b, q, wait) { if (!b._fl && b._q !== q) b._fl = { q: q, t: -(wait || 0) }; }
  function another(b) { var o = SETS.filter(function (q) { return q !== b._q; }); if (o.length) turnTo(b, o[Math.random() * o.length | 0]); }
  function flips(dt) {
    var busy = false; all.forEach(function (b) {
      var f = b._fl, v; if (!f) return; busy = true; if (f.hold) return; f.t += dt; if (f.t >= FLIP) { b._fl = b._was = null; return; } if (f.t < 0 || f.on) return; f.on = true; dress(b, f.q);
      if (b._in && !b._hang && !b._mv && !(drag && drag.b === b)) { v = M.Body.getVelocity(b); if (Math.hypot(v.x, v.y) < 2 && b._lift < .3) M.Body.setVelocity(b, { x: v.x + some(-.5, .5), y: v.y - 1 - LH * .01 }); }      /* ένα μικρό πηδηματάκι */
    }); return busy;
  }
  /* στέκεται η φράση: όλη μαζί σε άλλη γραμματοσειρά, από τα αριστερά προς τα δεξιά */
  var wave = 0, chat = 0;
  function change() {
    clearTimeout(wave); if (mode !== 'on' || SETS.length < 2) return; cur = next(); all.slice().sort(function (a, b) { return a._tx + a._row * LH * .4 - b._tx - b._row * LH * .4; }).forEach(function (b, i) { if (b._hang) turnTo(b, cur, i * 32); }); wake(); wave = setTimeout(change, 2100);
  }
  /* κάτω στο πάτωμα: κάθε τόσο ένα γράμμα μόνο του */
  function play() {
    clearTimeout(chat); if (SETS.length < 2 || calm || mode !== 'down') return;
    chat = setTimeout(function () { var o = seen && !D.hidden && !away && !queue.length && shook <= 70 ? items.filter(function (b) { return !b._fl && !b._mv && !(drag && drag.b === b); }) : []; if (o.length) { another(o[Math.random() * o.length | 0]); wake(); } play(); }, some(1500, 2700));
  }
  function build() {
    measure(); paints(); dye = CUT && !!W.BQSky; clearTimeout(hold); clearTimeout(wave); clearTimeout(chat); all = []; items = []; order = []; sparks = []; queue = []; drag = hov = null; clock = acc = lastHit = 0; owed = false; mode = '';
    eng = M.Engine.create({ enableSleeping: true, positionIterations: 10, velocityIterations: 8 }); eng.gravity.scale = .00036 + LH * 1.3e-6;
    var st = { isStatic: true, friction: .7, frictionStatic: 1, restitution: .1 }, hh = h + 9000;
    M.Composite.add(eng.world, [M.Bodies.rectangle(w / 2, floor + 400, w + 6000, 800, st), M.Bodies.rectangle(-400, h - hh / 2, 800, hh, st), M.Bodies.rectangle(w + 400, h - hh / 2, 800, hh, st)]);
    solids = []; solid();
    Q.R.forEach(function (R, n) { R.g.forEach(function (a, i) { var b = body(Q.G[a[0]], rows[n].k); b._row = n; b._n = i; b.x = b._tx = rows[n].x + a[1] * rows[n].k + b._c.x; b.y = b._ty = rows[n].y - b._dn; b.a = 0; all.push(b); order.push(b); }); });      /* _tx, _ty: η θέση του στη φράση */
    M.Events.on(eng, 'collisionStart', hit);
  }
  function solid() {      /* τα λόγια και η λίστα είναι «στερεά»: κανένα γράμμα δεν μένει πάνω τους */
    solids.forEach(function (b) { M.Composite.remove(eng.world, b); }); solids = walls.map(function (r) { var b = M.Bodies.rectangle(r.x1 / 2 - 200, r.y1 - 3000, r.x1 + 400, 6000, { isStatic: true, friction: .05, restitution: .25, collisionFilter: { category: 4, mask: -1 } }); M.Composite.add(eng.world, b); return b; });
  }
  /* ---- η λίστα ανοίγει ή κλείνει (assets/bq-list.js): τα όρια πάνε μαζί της και σπρώχνουν όσα γράμματα βρουν.
     Αν στέκεται η φράση εκεί που ανοίγει, πέφτει αμέσως, και ξαναβγαίνει μόλις κλείσει ---- */
  function list(p) {
    if (!on || stale || !rows.length || !eng) return; var top = rows[0].y - TOP * rows[0].k, was = low, foot = botOf(E.ls); aim = p ? edges(p) : base;
    low = !!p && aim.some(function (q) { return q.x1 > rows[0].x - 6 && q.y1 > top + 6; });
    if (phone && p) { aim[0].y1 = Math.max(base[0].y1, Math.min(aim[0].y1, floor - LH * 1.9)); }
    hero.classList.toggle('hl-tight', low && (calm || phone && foot + 10 > aim[0].y1));
    if (calm) { walls = copy(aim); return; }
    if (low && !was) owe = mode === 'on' || mode === 'up'; if (low && mode === 'on') { clearTimeout(hold); fall(); } if (!low && was && owe) { owe = false; shook = 71; quiet = 4700; }
    wake();
  }
  function slip(dt) {
    var k = 1 - Math.exp(-dt / 80), go = false; function to(o, n, v) { var d = v - o[n]; if (!d) return; go = true; o[n] = Math.abs(d) < .6 ? v : o[n] + d * k; }
    walls.forEach(function (q, i) { to(q, 'x1', aim[i].x1); to(q, 'y1', aim[i].y1); }); if (!go) return false; solid(); rouse(); return true;
  }
  /* γράμμα που χώνεται κάτω από το διπλανό του (το o κάτω από το χέρι του Y): _after είναι εκείνο που πρέπει να έχει φτάσει πρώτο, αφού όλα έρχονται από κάτω. Κάθε γραμματοσειρά έχει τα δικά της */
  function links(q) {
    if (!q.tie) { all.forEach(function (b) { M.Body.setAngle(b, 0); }); q.tie = all.map(function (b, i) { var a = all[i + 1]; return !a || a._row !== b._row ? 0 : blocks(a, b) ? 1 : blocks(b, a) ? -1 : 0; }); }
    all.forEach(function (b) { b._after = null; }); q.tie.forEach(function (t, i) { if (t > 0) all[i + 1]._after = all[i]; if (t < 0) all[i]._after = all[i + 1]; });
  }
  function blocks(a, b) { M.Body.setPosition(a, { x: a._tx, y: a._ty }); for (var d = .1; d < .7; d += .1) { M.Body.setPosition(b, { x: b._tx, y: b._ty + d * LH }); if (M.Query.collides(b, [a]).some(function (c) { return c.depth > 1.5; })) return true; } return false; }
  function hit(ev) {
    ev.pairs.forEach(function (p) {
      var a = M.Body.getVelocity(p.bodyA.parent), b = M.Body.getVelocity(p.bodyB.parent), n = p.collision.normal, v = Math.abs((a.x - b.x) * n.x + (a.y - b.y) * n.y), s = p.collision.supports[0];
      if (v < 6.5 || !s || clock - lastHit < 40 || s.y < 0) return; lastHit = clock; burst(s.x, s.y, Math.min(11, 2 + v * .5), Math.min(1.2, .45 + v * .04));
    });
  }
  function burst(x, y, n, k) { for (var i = 0; i < n && sparks.length < 140; i++) { var a = -Math.PI * (.08 + Math.random() * .84), v = (2 + Math.random() * 6.5) * k; sparks.push({ x: x, y: y, u: Math.cos(a) * v * 1.25, v: Math.sin(a) * v, t: 0, m: 380 + Math.random() * 620, s: .8 + Math.random() * 1.5 }); } }

  /* ---- 1. η φράση βγαίνει: κάθε γράμμα πετάγεται, φρενάρει όσο ανεβαίνει, όπως ό,τι πετάς ψηλά, και σταματά ίσιο στη θέση του ---- */
  /* s: από πού ξεκινά · T: πότε φτάνει · e: πόσο καμπύλη είναι η διαδρομή */
  function path(b, s, T, e) {
    var G0 = .15 + LH * 5.5e-4, over = b._after ? 0 : LH * .05, n = Math.round(clamp(Math.sqrt(2 * Math.max(1, s.y - b._ty + over) / G0), 30, 74)), X = [], Y = [], A = [], i, u, wob = side() * some(.01, .028);
    walls.forEach(function (q) { var v = (q.y1 + b._up - b._ty + over) / (s.y - b._ty + over), z = b._tx - b._lf - q.x1 + 26; if (s.x - b._lf < q.x1 - 26 && v > 0 && v < 1 && z > 0) e = clamp(Math.log(z / (b._tx - s.x)) / Math.log(Math.sqrt(v)), e, 9); });      /* από κάτω από τη λίστα: πρώτα στο πλάι και μετά ψηλά */
    for (i = 0; i <= n; i++) { u = 1 - i / n; X.push(b._tx + (s.x - b._tx) * Math.pow(u, e)); Y.push(b._ty - over + (s.y - b._ty + over) * u * u); A.push(s.a * Math.pow(Math.max(0, u - .14) / .86, 1.6)); }
    for (i = 1; i <= 26; i++) { X.push(b._tx); Y.push(b._ty - over * (1 - slide(i / 11))); A.push(wob * Math.exp(-i / 6) * Math.sin(i * .5)); } A[A.length - 1] = 0;
    return { b: b, c: [], T: T, n: n, t0: Math.round(T / TICK) - n, X: X, Y: Y, A: A };
  }
  /* πόσο κοντά περνούν δύο γράμματα στον αέρα. beads: το περίγραμμα κάθε γράμματος σαν μια σειρά από μικρούς κύκλους (x, y, ακτίνα) */
  function beads(G) {
    var C = []; G.p.forEach(function (v) {
      var n = v.length, at = 0, wd = 1e9, S = 0, E = v.map(function (a, i) { var b = v[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; S += a[0] * b[1] - b[0] * a[1]; return { a: a, l: l, x: (b[0] - a[0]) / l, y: (b[1] - a[1]) / l }; }); S = S < 0 ? -1 : 1;
      E.forEach(function (e) { if (e.l > 1) wd = Math.min(wd, Math.max.apply(null, v.map(function (c) { return S * ((c[1] - e.a[1]) * e.x - (c[0] - e.a[0]) * e.y); }))); }); var r = Math.min(13, wd / 2);
      E.forEach(function (e) { for (; at < e.l; at += 15) { var x = e.a[0] + e.x * at - e.y * r * S, y = e.a[1] + e.y * at + e.x * r * S; if (!C.some(function (c) { return Math.hypot(c[0] - x, c[1] - y) < 6; })) C.push([x, y, r]); } at -= e.l; });
    }); return C;
  }
  function ring(o, i) { if (o.c[i]) return o.c[i]; var b = o.b, c = Math.cos(o.A[i]), s = Math.sin(o.A[i]), C = []; b._G.beads.forEach(function (q) { var x = q[0] * b._k - b._c.x, y = q[1] * b._k - b._c.y; C.push(o.X[i] + c * x - s * y, o.Y[i] + s * x + c * y, q[2] * b._k); }); return o.c[i] = C; }
  function gap(p, q) { for (var m = 1e9, i = 0, j, d, x, y; i < p.length; i += 3) for (j = 0; j < q.length; j += 3) { x = p[i] - q[j]; y = p[i + 1] - q[j + 1]; d = Math.sqrt(x * x + y * y) - p[i + 2] - q[j + 2]; if (d < m) m = d; } return m; }
  function tangle(o, q, first) {
    var t, i, j, d, bad = 0, far = o.b._r + q.b._r, z = Math.max(o.t0 + o.n, q.t0 + q.n), m = Math.min(LH * (first ? .02 : -.02), gap(ring(o, o.n), ring(q, q.n)) - 1);      /* m: το πιο κοντά που επιτρέπεται. Διπλανά γράμματα της φράσης στέκονται ήδη κοντά, και στο πάτωμα ακουμπούν */
    for (t = Math.min(o.t0, q.t0) + 2; t < z; t += 2) {
      i = clamp(t - o.t0, 0, o.n); j = clamp(t - q.t0, 0, q.n); if (o.Y[i] - o.b._r > floor || q.Y[j] - q.b._r > floor || Math.abs(o.X[i] - q.X[j]) > far || Math.abs(o.Y[i] - q.Y[j]) > far) continue;
      d = m - gap(ring(o, i), ring(q, j)); if (d > 0) bad += d;
    }
    return bad;
  }
  /* first: πρώτη φορά, από κάτω από το πάτωμα και από τυχαίο σημείο. Αλλιώς από εκεί που βρίσκεται το καθένα. Πρώτα ανεβαίνουν τα γράμματα της πάνω γραμμής, για να μην περνούν μέσα από την κάτω */
  function plan(first, max) {
    var seq = all.slice().sort(function (a, b) { return b._row - a._row || a._o - b._o; }), T = 0, S = [], sum = 0, again, near = walls.reduce(function (v, q) { return q.y1 > rows[1].y ? Math.max(v, q.x1) : v; }, 0);
    if (phone) near = 0; do { again = seq.some(function (b, i) { var a = b._after, j = a ? seq.indexOf(a) : -1; if (j > i) { seq.splice(j, 1); seq.splice(i, 0, a); } return j > i; }); } while (again);
    for (var n = 0; n < seq.length; n++) {
      var b = seq[n], best = null, q = 1e12, i, o, z, s, R = LH * .5, mid = rows[0].x + Q.R[0].w * rows[0].k / 2;
      for (i = 0; i < 16 && q > 0; i++) {
        s = first ? { x: clamp(mid + (b._tx - mid) * some(1.1, 1.6) + some(-R, R) * (1 + i * .12), Math.min(b._tx, near + b._r + 8), Math.max(b._tx, w - b._r - 8)), y: floor + b._r + 14, a: side() * some(.5, 2.8) } : { x: b._sx, y: b._sy, a: b._sa };
        o = path(b, s, T + some(16, 50) + i * 5, first ? 2.6 : some(1.5, 3.6)); z = S.reduce(function (v, u) { return v + tangle(o, u, first); }, 0); if (z < q) { q = z; best = o; }
      }
      T = best.T; sum += q; S.push(best); if (sum >= max) return null;
    }
    var t0 = Math.min.apply(null, S.map(function (o) { return o.t0; })); S.forEach(function (o) { o.t0 -= t0; }); S.sum = sum; return S;
  }
  var again = false;
  function toss(first) {
    clearTimeout(hold); clearTimeout(wave); clearTimeout(chat); queue = []; letGo(); owed = false; mode = 'up'; var t = performance.now(), best = null, n = 0, S;
    items.forEach(function (b) { M.Composite.remove(eng.world, b); }); items = []; all.forEach(function (b) { b._in = b._hang = false; b._mv = 0; b._z = 1; b._sx = b.x; b._sy = b.y; b._sa = turn(b.a || 0); });
    if (first ? again : SETS.length > 1) cur = next(); again = true;      /* κάθε φορά άλλη γραμματοσειρά. Κάθε γράμμα γυρίζει μόλις φύγει από το πάτωμα */
    all.forEach(function (b) { if (b._fl && !b._fl.on) b._fl = null; if (b._q === cur) return; dress(b, cur); b._fl = first ? null : { q: cur, t: 0, on: true, hold: true }; }); links(cur);
    do { all.forEach(function (b) { b._o = first ? Math.random() : b.y / LH + Math.random(); }); S = plan(first, best ? best.sum : 1e12); if (S) best = S; n++; } while (best.sum > 0 && n < 90 && performance.now() - t < (first ? 16 : 26));
    film = best; end = Math.max.apply(null, film.map(function (o) { return o.t0 + o.X.length - 1; })) * TICK; shown = first ? -260 : 0; wake();
  }
  function fly() {
    film.forEach(function (o) { if (o.b._fl && shown / TICK >= o.t0) o.b._fl.hold = false; var b = o.b, f = clamp(shown / TICK - o.t0, 0, o.X.length - 1), i = Math.min(f | 0, o.X.length - 2), u = f - i, j = f - o.n; b.x = o.X[i] + (o.X[i + 1] - o.X[i]) * u; b.y = o.Y[i] + (o.Y[i + 1] - o.Y[i]) * u; b.a = o.A[i] + (o.A[i + 1] - o.A[i]) * u; b._z = j > 0 && j < 13 ? 1 + .05 * Math.sin(Math.PI * j / 13) : 1; });
  }

  /* ---- 2. μένει: τα γράμματα «κρέμονται» στη θέση τους. Είναι ήδη στερεά, οπότε αν κάποιος αφήσει ένα πάνω σε άλλο, το ρίχνει ---- */
  function stay() {
    mode = 'on'; wave = setTimeout(change, 1000); hold = setTimeout(fall, low ? 0 : HOLD - 14 * TICK);      /* τα τελευταία 14 καρέ του πετάγματος η φράση ήδη στέκεται */
    all.forEach(function (b) {
      b.x = b._tx; b.y = b._ty; b.a = 0; b._z = 1; b._in = b._hang = true; b._mv = b._over = 0; items.push(b); M.Composite.add(eng.world, b);
      M.Sleeping.set(b, false); M.Body.setPosition(b, { x: b.x, y: b.y }); M.Body.setAngle(b, 0); M.Body.setVelocity(b, { x: 0, y: 0 }); M.Body.setAngularVelocity(b, 0); b.collisionFilter.mask = b._m; M.Sleeping.set(b, true); mark(b);
    });
  }
  /* ---- 3. κατεβαίνουν σαν συννεφάκια: ξεκολλάνε ένα ένα και το καθένα πάει σιγά σιγά προς ένα τυχαίο σημείο, μοιρασμένα σε όλο το πάτωμα ---- */
  function roof(b) { return Math.max(0, b.position.y - b._r - (phone ? walls[0].y1 : 6)) * DRAG * 1.1 + 2.5; }      /* πόσο γρήγορα μπορεί να ανέβει χωρίς να βγει από πάνω: αλλιώς θα αργούσε να ξαναφανεί */
  function pace() { return CLOUD * LH * (low ? 3.4 : 1); }      /* pixel ανά καρέ. low: η λίστα άνοιξε πάνω τους, οπότε κάνουν χώρο πιο γρήγορα */
  function fall() {
    if (mode !== 'on') return; if (D.hidden || !seen) { owed = true; return; } mode = 'down'; clearTimeout(wave); play();
    var L = walls.reduce(function (v, q) { return q.y1 > rows[1].y ? Math.max(v, q.x1 - Math.max(0, floor - q.y1 - LH) * .8) : v; }, 0), V = pace(), late = low ? .3 : 1;      /* L: από πού αρχίζει το πάτωμα που φτάνουν, δίπλα και λίγο κάτω από τη λίστα */
    queue = all.filter(function (b) { return b._hang; }); var n = queue.length, rest = queue.slice(), i, to, b;
    queue.forEach(function (b) {
      b._T = Math.max(20, floor - b._bt - b._ty) / V + 16; b._o = b._tx + some(-2.4, 2.4) * LH; b._t = clock + (b._row ? some(350, 1500) : some(0, 1000)) * late;
      b._vl = walls.reduce(function (v, q) { var d = q.y1 - b._ty + b._up, a = b._tx - b._lf - q.x1; return d > 0 && a > -2 ? Math.max(v, -Math.max(0, a) / (d / V + 20)) : v; }, -99);      /* πόσο γρήγορα μπορεί να πάει αριστερά πριν βρεθεί κάτω από τα λόγια ή τη λίστα */
    });
    for (i = 0; i < n; i++) {      /* κάθε θέση στο πάτωμα, από αριστερά, παίρνει ένα γράμμα που φτάνει ως εκεί */
      to = L + (i + some(-.3, 1.3)) * (w - L) / n; b = rest.reduce(function (m, o) { var a = Math.max(0, m._tx + m._vl * m._T - to - LH * .4), c = Math.max(0, o._tx + o._vl * o._T - to - LH * .4); return c < a || c === a && o._o < m._o ? o : m; }); rest.splice(rest.indexOf(b), 1);
      b._dr = clamp((clamp(to, L + b._lf, w - b._rt) - b._tx) / b._T, b._vl, 99); b._va = (Math.random() < .7 && Math.abs(b._dr) > .2 ? Math.sign(b._dr) : side()) * some(.25, 1.7) / b._T;      /* _dr: πόσο το πάει ο αέρας στο πλάι · _va: πόσο αργά γέρνει, από 15 ως 100 μοίρες σε όλη τη διαδρομή */
    }
    queue.sort(function (a, b) { return a._t - b._t; }); wake();
  }
  /* ένα γράμμα ξεκρεμιέται: ή ήρθε η ώρα του, ή το χτύπησε άλλο. Από την πρώτη στιγμή το κρατά ο αέρας */
  function loose(b) { var i = queue.indexOf(b); if (i >= 0) queue.splice(i, 1); b._hang = false; b._lift = 1; b._tc = -1e9; M.Sleeping.set(b, false); land(b, M.Body.getVelocity(b)); }
  /* όσο δεν ακουμπά πουθενά, ο αέρας σηκώνει σχεδόν όλο το βάρος του: κατεβαίνει με σταθερή μικρή ταχύτητα, λικνίζεται και γέρνει αργά. Μόλις ακουμπήσει, το βάρος του γυρίζει σιγά σιγά, για να κάτσει μαλακά */
  function drift(b) {
    if (b._hang || b.isSleeping || b._mv || drag && drag.b === b) return; var v = M.Body.getVelocity(b), sp = Math.hypot(v.x, v.y), was = b._lift, k = STEP / TICK, V = pace(), G0 = eng.gravity.scale * 277.8, air, r, x;
    b._st = sp < V * .15 ? b._st + STEP : 0; if (b._st > 700) b._tc = clock; air = clock - b._tc > 90;      /* _st: κρέμεται ακίνητο από ένα άλλο, άρα έχει κάτσει */
    if (v.y < 0 && b.position.y < b._r * .7) { v = { x: v.x, y: v.y * (1 - .4 * k) }; M.Body.setVelocity(b, v); }
    if (v.y > V * 1.5 && Math.abs(vy) < .5) { v = { x: v.x, y: v.y - (v.y - V * 1.5) * .22 * k }; M.Body.setVelocity(b, v); }      /* ούτε όταν γλιστρά από τον σωρό πέφτει απότομα */
    b._lift += ((air ? 1 : 0) - b._lift) * (1 - Math.exp(-STEP / (air ? 130 : 290))); if (!air && b._lift < .02) { b._lift = 0; b.frictionAir = AIR; return; }
    b.frictionAir = AIR + (DRAG - AIR) * b._lift; b.force.y -= b.mass * eng.gravity.scale * b._lift * (1 - Math.min(1, V * DRAG / G0)); if (!air) return;
    if (was < .5 && b._lift >= .5) { b._dr = side() * some(0, .35) * V; b._va = side() * some(.0008, .005); }      /* σηκώθηκε από το scroll ή από το χέρι: νέα τυχαία διαδρομή */
    if (sp > V * 5 + 1) return; r = M.Body.getAngularVelocity(b); b._cp += TAU * STEP / b._cw; x = b._dr + LH * .0042 * Math.sin(b._cp);
    M.Body.setVelocity(b, { x: v.x + (x * 1.25 - v.x) * .2 * k, y: v.y }); M.Body.setAngularVelocity(b, r + ((b._va + .0021 * Math.cos(b._cp)) * 1.25 - r) * .2 * k);
  }
  /* ποιο γράμμα πατά κάπου: στο πάτωμα ή πάνω σε άλλο που έχει ήδη κάτσει */
  function seat(b, o, c) { if (!b._G || !c.supports[0] || c.supports[0].y < b.position.y + 1 || !(o.isStatic || o._lift < .7 && !o._hang)) return; if (clock - b._tc > 400 && !b._sq) b._sq = 1; b._tc = clock; }
  function touch() { eng.pairs.list.forEach(function (p) { if (!p.isActive) return; var a = p.bodyA.parent, b = p.bodyB.parent; seat(a, b, p.collision); seat(b, a, p.collision); }); }

  /* ---- βήμα της φυσικής ---- */
  function mark(b) { b._x = b.position.x; b._y = b.position.y; b._a = b.angle; }
  function clear(b, m) { m = 1 - (m || 0); return walls.every(function (r) { return b.bounds.min.y > r.y1 + m || b.bounds.min.x > r.x1 + m; }); }      /* m: ανοχή, για να μη μετράει σαν «πάνω στα λόγια» ένα γράμμα που απλώς τα ακουμπά */
  function meets(b) { return M.Query.collides(b, items.filter(function (o) { return o !== b && !o._mv && !(drag && drag.b === o); })).some(function (c) { return c.depth > 2; }); }
  function step() {
    clock += STEP; while (queue.length && queue[0]._t <= clock) loose(queue[0]);
    items.forEach(mark); if (drag) haul(); items.forEach(move); items.forEach(drift); M.Engine.update(eng, STEP); touch();
    items.forEach(function (b) {
      if (b._hang) { if (b.isSleeping) return; loose(b); } if (drag && drag.b === b || b._mv) return; var ok = clear(b);
      b._over = phone || clear(b, 12) ? 0 : b._over + 1; if (b._over > 70) { b._over = 0; send(b, 'out'); return; }      /* έμεινε πάνω στα λόγια: φεύγει δεξιά */
      if (ok && b.collisionFilter.mask !== b._m) b.collisionFilter.mask = b._m;
      if (b.position.y > floor + 60 || b.position.x < -LH || b.position.x > w + LH) { M.Body.setPosition(b, { x: clamp(b._tx, b._r, w - b._r), y: b._ty }); M.Body.setVelocity(b, { x: 0, y: 0 }); mark(b); }
    });
  }
  /* γράμμα που πάει κάπου μόνο του, χωρίς να ακουμπά τα άλλα. out: δεξιά, γιατί το άφησες πάνω στα λόγια · up: πάνω από τα άλλα, γιατί το άφησες ανάμεσά τους */
  function send(b, how) { b._mv = how; b.collisionFilter.mask = 0; M.Sleeping.set(b, false); }
  function move(b) {
    if (!b._mv || drag && drag.b === b) return; if (b._mv === 'out' ? clear(b) : !meets(b)) { settle(b); return; }
    M.Body.setVelocity(b, b._mv === 'out' ? { x: LH * .09 + 4, y: 0 } : { x: 0, y: -LH * .06 - 3 });
  }
  function settle(b) { if (!phone && !clear(b)) { send(b, 'out'); return; } if (meets(b)) { send(b, 'up'); return; } b._mv = 0; b.collisionFilter.mask = b._m ^ 4; M.Body.setVelocity(b, { x: 0, y: 0 }); }

  /* ---- ζωγραφική ---- */
  function draw(b, t) {
    if (b._in) { b.x = b._x + (b.position.x - b._x) * t; b.y = b._y + (b.position.y - b._y) * t; b.a = b._a + (b.angle - b._a) * t; }
    if (b._sw.on && (!b._in || b._hang)) { b.x += b._sw.x; b.y += b._sw.y; b.a += b._sw.a; }
    if (b.y - b._r * 1.3 > floor || b.y < -b._r * 1.3) return; var o = look(b), f = b._fl, u = f && f.on ? clamp(f.t / FLIP, 0, 1) : 0, x = b.x, y = b.y, e = 1, z = o.k * b._z * (1 + b._h * .035), c = z / o.k;
    if (u) { e = Math.max(.03, Math.abs(Math.cos(Math.PI * u))); y -= Math.sin(Math.PI * u) * LH * .07; if (b._was && b._was.x !== undefined) { x += b._was.x * (1 - slide(u)); y += b._was.y * (1 - slide(u)); } }      /* u: πόσο έχει γυρίσει · e: πόσο φαίνεται το πλάτος του */
    g.save(); g.translate(x, y - b._h * LH * .02); if (b._sq) { var j = 1 - b._sq, q = .075 * Math.sin(Math.PI * Math.sqrt(j)) * (1 - j); g.translate(0, (b.bounds.max.y - b.position.y) * q); g.scale(1 + q * .7, 1 - q); } g.rotate(b.a); g.scale(e, 1); g.translate(-o.c.x * c, -o.c.y * c); g.scale(z, z); g.lineWidth = Math.max(3, 2.6 / z); if (CUT) g.globalCompositeOperation = 'destination-out'; else g.strokeStyle = BG; g.stroke(o.G.path); g.globalCompositeOperation = 'source-over'; g.fillStyle = dye && b._ink ? shade(o, b.a, b._ink) : SHADE.length > 1 ? shade(o, b.a, SHADE) : INK[b._row];
    if (DOT && o.G.dot) { if (o.G.stem) g.fill(o.G.stem); g.fillStyle = DOT; g.fill(o.G.dot); } else g.fill(o.G.path); g.restore();
  }
  function paint(dt, t) {
    var i, k = dt / 16.67; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); g.save(); g.beginPath(); g.rect(0, 0, w, floor); g.clip(); g.lineJoin = 'round'; order.forEach(function (b) { draw(b, t); });
    if (sparks.length) { if (!LIGHT) g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (i = 0; i < sparks.length; i++) { var p = sparks[i]; p.t += dt; if (p.t > p.m) { sparks.splice(i--, 1); continue; } p.v += .22 * k; p.x += p.u * k; p.y += p.v * k; p.u *= .985; if (p.y > floor - 1 && p.v > 0) { p.y = floor - 1; p.v *= -.35; } var l = 1 - p.t / p.m; g.globalAlpha = l; g.strokeStyle = LIGHT ? l > .5 ? '#fff' : '#ffeadb' : l > .7 ? '#fff0c4' : l > .38 ? '#ffb64e' : '#e4551f'; g.lineWidth = p.s; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.u * 1.5, p.y - p.v * 1.5); g.stroke(); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    g.restore();
  }

  /* ---- καρέ ---- */
  function frame(now) {
    raf = 0; if (!seen || D.hidden) { last = 0; return; }
    var dt = last ? Math.min(48, now - last) : 16, busy = roll(dt); busy = slip(dt) || busy; busy = flips(dt) || busy; tint(now); last = now;
    if (mode === 'up') { shown += low ? dt * 2.5 : dt; fly(); busy = true; if (shown >= end) stay(); }
    else if (items.length || queue.length) {
      acc += dt; while (acc >= STEP) { step(); acc -= STEP; } busy = busy || !!drag || queue.length > 0 || items.some(function (b) { return !b.isSleeping || b._mv; });
      if (drag) drag.up += ((drag.touch ? 26 : 0) - drag.up) * (1 - Math.exp(-dt / 75));
    }
    all.forEach(function (b) { if (b._sq) { b._sq = Math.max(0, b._sq - dt / 620); busy = true; } var k = b === hov || drag && drag.b === b ? 1 : 0; if (b._h === k) return; b._h += (k - b._h) * (1 - Math.exp(-dt / 70)); if (Math.abs(b._h - k) < .01) b._h = k; busy = true; });
    paint(dt, busy ? acc / STEP : 1); if (busy || sparks.length) raf = requestAnimationFrame(frame); else { last = 0; if (dye) { clearTimeout(idle); idle = setTimeout(wake, 75); } }      /* ακίνητα, αλλά το χρώμα τους αλλάζει: αρκούν 12 καρέ το δευτερόλεπτο */
  }
  var idle = 0;
  function wake() { if (!raf && !calm && all.length) raf = requestAnimationFrame(frame); }

  /* ---- χέρι: πιάνεις, πας όπου θέλεις, πετάς ---- */
  function at(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  function local(b, p) { var c = Math.cos(b.a), s = Math.sin(b.a), x = p.x - b.x, y = p.y - b.y; return { x: x * c + y * s, y: y * c - x * s }; }
  function inside(q, x, y) { for (var i = 0, j = q.length - 1, c = false; i < q.length; j = i++) if (q[i][1] > y !== q[j][1] > y && x < (q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) c = !c; return c; }
  function under(p, touch) {
    var best = null, bd = touch ? LH * .55 : 0, i, k, b, l, d;
    for (i = order.length - 1; i >= 0; i--) { b = order[i]; l = local(b, p); for (k = 0; k < b._G.p.length; k++) if (inside(b._G.p[k], (l.x + b._c.x) / b._k, (l.y + b._c.y) / b._k)) return b; d = Math.hypot(p.x - b.x, p.y - b.y); if (d < bd) { bd = d; best = b; } }
    return best;
  }
  /* το γράμμα που κρατάς: έρχεται κάτω από το χέρι, στέκεται όρθιο και περνά πάνω από τα άλλα χωρίς να τα σπρώχνει. Μόλις το αφήσεις γίνεται ξανά στερεό */
  function haul() {
    var b = drag.b, c = Math.cos(b.angle), s = Math.sin(b.angle), x = drag.x - (c * drag.qx - s * drag.qy), y = Math.min(drag.y - drag.up - (s * drag.qx + c * drag.qy), floor - b._bt - 1), vx = (x - b.position.x) / 2.6, vy = (y - b.position.y) / 2.6, m = Math.hypot(vx, vy);
    if (m > 80) { vx *= 80 / m; vy *= 80 / m; } M.Sleeping.set(b, false); M.Body.setVelocity(b, { x: vx, y: vy }); M.Body.setAngularVelocity(b, -turn(b.angle) / 5);
  }
  function letGo() { if (!drag) return; drag.b.collisionFilter.mask = drag.b._m ^ 4; drag = null; cv.classList.remove('hold'); }
  function rouse() { items.forEach(function (o) { if (!o._hang) M.Sleeping.set(o, false); }); }
  function free(b) { var i = queue.indexOf(b); if (i >= 0) queue.splice(i, 1); b._hang = false; M.Sleeping.set(b, false); land(b, M.Body.getVelocity(b)); }
  function grab(id, b, p, touch) {
    free(b); hov = null; var l = local(b, p), t = performance.now();
    drag = { b: b, id: id, touch: touch, x: p.x, y: p.y, x0: p.x, y0: p.y, qx: l.x, qy: l.y, up: 0, vx: 0, vy: 0, t: t, t0: t, far: 0 }; b._mv = b._over = 0; b.collisionFilter.mask = 0; rouse();
    order.splice(order.indexOf(b), 1); order.push(b); try { cv.setPointerCapture(id); } catch (x) {} cv.classList.add('hold'); wake();
  }
  function hop(b) { free(b); another(b); rouse(); M.Body.setVelocity(b, { x: some(-1.5, 1.5), y: -Math.min(6 + LH * .035, roof(b)) }); M.Body.setAngularVelocity(b, side() * some(.02, .06)); burst(b.position.x, Math.min(floor - 4, b.position.y + b._bt), 11, 1); }
  /* ποντίκι: πιάνει αμέσως. Δάχτυλο: πιάνει αν μείνει λίγο πάνω στο γράμμα ή αν κινηθεί προς τα πλάγια· ένα γρήγορο σύρσιμο προς τα πάνω τα ξαναπετάει όλα μαζί, ακόμα κι αν ξεκινήσει πάνω σε γράμμα */
  cv.addEventListener('pointerdown', function (e) {
    if (e.button || calm || drag || pend || mode === 'up' || !mode) return; var p = at(e), touch = e.pointerType !== 'mouse', b = under(p, touch); if (!b) return; if (!touch) { grab(e.pointerId, b, p, false); return; }
    pend = { b: b, id: e.pointerId, x: p.x, y: p.y, p: p, t: setTimeout(function () { var o = pend; pend = null; if (o && mode !== 'up') grab(o.id, o.b, o.p, true); }, 170) };
  });
  cv.addEventListener('mousedown', function (e) { e.preventDefault(); });      /* να μη «μαρκάρει» το κείμενο της σελίδας όποιος σέρνει το ποντίκι δίπλα σε γράμμα */
  cv.addEventListener('touchmove', function (e) { if (drag && e.cancelable) e.preventDefault(); }, { passive: false });
  cv.addEventListener('pointermove', function (e) {
    var p = at(e); if (pend && e.pointerId === pend.id) { pend.p = p; var ax = Math.abs(p.x - pend.x), ay = Math.abs(p.y - pend.y), o = pend; if (ax > 9 && ax > ay * 1.3) { clearTimeout(o.t); pend = null; if (mode !== 'up') grab(o.id, o.b, p, true); } else if (ay > 12) { clearTimeout(o.t); pend = null; } return; }
    if (!drag) { if (e.pointerType !== 'mouse') return; var b = !calm && mode !== 'up' ? under(p) : null; if (b !== hov) { hov = b; cv.classList.toggle('over', !!b); wake(); } return; } if (e.pointerId !== drag.id) return;
    var t = performance.now(), dt = Math.max(4, t - drag.t), k = Math.min(1, dt / 40); drag.vx += ((p.x - drag.x) / dt * 16.67 - drag.vx) * k; drag.vy += ((p.y - drag.y) / dt * 16.67 - drag.vy) * k; drag.far = Math.max(drag.far, Math.hypot(p.x - drag.x0, p.y - drag.y0)); drag.x = p.x; drag.y = p.y; drag.t = t; wake();
  });
  cv.addEventListener('pointerleave', function () { if (hov) { hov = null; cv.classList.remove('over'); wake(); } });
  function drop(e) {
    if (pend && e.pointerId === pend.id) { var o = pend; clearTimeout(o.t); pend = null; if (e.type === 'pointerup' && mode !== 'up') { hop(o.b); wake(); } return; }      /* γρήγορο άγγιγμα: πηδάει */
    if (!drag || e.pointerId !== drag.id) return; var d = drag, b = d.b, now = performance.now(), slow = now - d.t > 90; letGo(); wake();
    if (d.far < 7 && now - d.t0 < 300 && e.type === 'pointerup') { hop(b); return; }
    var m = Math.hypot(d.vx, d.vy), X = 24 + LH * .06, f = slow ? 0 : m > X ? X / m : 1; M.Body.setVelocity(b, { x: d.vx * f, y: Math.max(d.vy * f, -roof(b)) }); M.Body.setAngularVelocity(b, slow ? 0 : clamp(d.vx * f * .004, -.12, .12)); if (!phone && !clear(b)) send(b, 'out'); else if (meets(b)) send(b, 'up');
  }
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { cv.addEventListener(n, drop); });

  /* ---- scroll: κουνά τα γράμματα. Ροδέλα, trackpad ή σύρσιμο με το δάχτυλο, προς όλες τις κατευθύνσεις.
     Στο πάτωμα και στον αέρα: πάνε μαζί με την κίνηση, με τη φόρα της. Προς τα κάτω σηκώνονται και στριφογυρίζουν, προς τα πάνω χοροπηδάνε στο πάτωμα, στο πλάι γλιστρούν.
     Στη φράση: κάθε γράμμα κρέμεται από ένα ελατήριο, γέρνει με την κίνηση και ξαναγυρίζει ίσιο. Αν το scroll είναι μακρύ και γρήγορο (SNAP), ξεκολλάνε όλα.
     Μόλις σταματήσεις και ηρεμήσουν, η φράση ξαναβγαίνει ---- */
  var FORCE = 1, SNAP = 1100;      /* FORCE: πόσο δυνατά τα κουνά, 1 κανονικά, 1.5 πιο άγρια, .6 πιο απαλά · SNAP: μετά από πόσα pixel συνεχόμενου scroll σκορπίζει η φράση (στο κινητό τα μισά) */
  var dx = 0, dy = 0, vx = 0, vy = 0, shook = 0, quiet = 0;      /* dx, dy: pixel που δεν έχουν περάσει ακόμα στα γράμματα · vx, vy: η ταχύτητα του scroll, σε pixel ανά καρέ · shook: πόσο κουνήθηκαν από την τελευταία φορά που βγήκε η φράση · quiet: πόση ώρα σταμάτησε */
  function deal(b) { b._g = some(.55, 1.4); b._gx = side() * some(.25, 1); b._ga = side() * some(.35, 1); b._hz = some(1.9, 2.9); }      /* τυχαία, για να μην κουνιούνται όλα ίδια */
  function push(x, y) {
    if (away || calm || !mode || !(x || y)) return; dx += clamp(x, -400, 400); dy += clamp(y, -400, 400); shook += Math.abs(x) + Math.abs(y); quiet = 0;
    if (mode === 'on') { clearTimeout(hold); hold = setTimeout(fall, HOLD * .8); }      /* όσο κουνάς τη φράση, δεν πέφτει */
    wake();
  }
  function roll(dt) {
    var k = 1 - Math.exp(-dt / 42), f = TICK / dt, m, busy = false; vx = dx * k * f; vy = dy * k * f; dx -= dx * k; dy -= dy * k; if (Math.abs(dx) + Math.abs(dy) < .4) dx = dy = 0; m = Math.hypot(vx, vy); quiet += dt;
    if (m > .5) W.dispatchEvent(new CustomEvent('bq:gust', { detail: m }));
    all.forEach(function (b) { if (!b._in || b._hang) busy = sway(b, m, dt) || busy; else if (m > .5 && !b._mv && !(drag && drag.b === b)) { carry(b, m, dt); if (m > 3 && Math.random() < dt / 1500) another(b); } });
    if (mode === 'on' && m > 6 && shook > SNAP * (phone ? .5 : 1)) {
      clearTimeout(hold); clearTimeout(wave); owed = false; mode = 'down'; play(); queue = []; all.forEach(function (b) { if (b._hang) { b._hang = false; M.Sleeping.set(b, false); land(b, M.Body.getVelocity(b)); } }); return true;
    }
    if (mode !== 'down') { if (quiet > 400) shook = 0; return busy || m > .5; }
    if (shook > 70 && quiet > 340 && !queue.length && !drag && !pend && (quiet > 5200 || items.every(function (b) { return b.isSleeping || !b._mv && b._lift < .4 && M.Body.getSpeed(b) < 1.2; }))) { shook = 0; if (!low) toss(false); return true; }      /* low: περιμένει να κλείσει η λίστα */
    if (quiet > 600 && shook <= 70) shook = 0; return m > .5 || shook > 70;
  }
  /* κρέμεται: το scroll μετακινεί το σημείο ισορροπίας, το ελατήριο το ξαναφέρνει στη θέση του με λίγη ταλάντωση */
  function sway(b, m, dt) {
    var q = b._sw; if (m < .5 && !q.on) return false; var L = LH * .72 * FORCE, t = Math.tanh(m * 2.2 / L), X = L * (t * .34 * b._gx - Math.tanh(vx * 2.2 / L) * b._g), Y = -L * Math.tanh(vy * 2.2 / L) * b._g, A = .68 * t * b._ga * FORCE, o = TAU * b._hz / 1000, n = Math.ceil(dt / 4), h1 = dt / n, i;
    for (i = 0; i < n; i++) { q.u += (o * o * (X - q.x) - .28 * o * q.u) * h1; q.v += (o * o * (Y - q.y) - .28 * o * q.v) * h1; q.w += (o * o * (A - q.a) - .28 * o * q.w) * h1; q.x += q.u * h1; q.y += q.v * h1; q.a += q.w * h1; }
    q.on = m >= .5 || Math.abs(q.x) + Math.abs(q.y) > .15 || Math.abs(q.a) > .002 || Math.abs(q.u) + Math.abs(q.v) > .003 || Math.abs(q.w) > 4e-5; if (!q.on) { q.x = q.y = q.a = q.u = q.v = q.w = 0; deal(b); } return true;
  }
  function land(b, v) {      /* από το ελατήριο στη φυσική, χωρίς να πηδήξει */
    var q = b._sw; if (!q.on) return v; v = { x: v.x + q.u * TICK, y: v.y + q.v * TICK }; M.Body.setPosition(b, { x: b.position.x + q.x, y: b.position.y + q.y }); M.Body.setAngle(b, b.angle + q.a); M.Body.setVelocity(b, v); M.Body.setAngularVelocity(b, q.w * TICK); mark(b); q.on = false; q.x = q.y = q.a = q.u = q.v = q.w = 0; return v;
  }
  /* ελεύθερο: το σηκώνει το scroll, με τη φορά και την ταχύτητά του. Στην κορυφή χτυπά και ξαναπέφτει, και όταν το σπρώχνεις προς τα κάτω αναπηδά από το πάτωμα (_kick: ως πότε το αφήνει ήσυχο μετά το χτύπημα) */
  function carry(b, m, dt) {
    var v = M.Body.getVelocity(b), r = M.Body.getAngularVelocity(b), k = (1 - Math.exp(-dt / 60)) * Math.min(1, .3 + m / 9), G0 = eng.gravity.scale * 277.8 * (1 - b._lift) + pace() * DRAG * b._lift, c = .62 * FORCE, x, y, z = clamp(m * .0085 * b._ga * FORCE, -.17, .17);
    var top = b.position.y - b._r - (phone ? walls[0].y1 : 6), lim = roof(b); M.Sleeping.set(b, false); b._ph = (b._ph || some(0, TAU)) + dt * .0042 * b._hz;
    x = v.x + (c * (-vx * b._g + m * .8 * Math.sin(b._ph) * Math.abs(b._gx)) - v.x) * k; y = v.y + (-vy * c * b._g - v.y) * k;
    if (clock < b._kick) y = v.y;
    else if (vy > 0 && top < 16) { b._kick = clock + some(240, 640); y = some(2, 5) + m * some(.04, .16); x += side() * m * some(0, .12); r = -r * 1.3; }
    else if (vy > 0) y -= G0 * dt / TICK * Math.min(1, m / 3);      /* όσο το κρατά το scroll, δεν βαραίνει */
    else if (vy < 0 && Math.hypot(v.x, v.y) < 4 && Math.random() < dt / 90) { b._kick = clock + some(150, 330); y = -(2.5 + Math.min(34, m) * .56 * some(.6, 1.25)) * FORCE; x += side() * m * some(.05, .3); r = z * 1.2; }
    M.Body.setVelocity(b, { x: clamp(x, -26, 26), y: clamp(y, -lim, 26) }); M.Body.setAngularVelocity(b, clamp(r + (z - r) * k * .8, -.2, .2));
  }
  W.addEventListener('wheel', function (e) { if (e.ctrlKey || !hero.contains(e.target)) return; var u = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? h : 1; push(e.deltaX * u, e.deltaY * u); }, { passive: true });
  var tp = null; hero.addEventListener('touchstart', function (e) { tp = e.touches.length === 1 ? e.touches[0] : null; tp = tp && { x: tp.clientX, y: tp.clientY }; }, { passive: true });
  hero.addEventListener('touchmove', function (e) { var q = e.touches[0]; if (!tp || e.touches.length !== 1) return; if (!drag && !pend) push((tp.x - q.clientX) * 1.5, (tp.y - q.clientY) * 1.5); tp = { x: q.clientX, y: q.clientY }; }, { passive: true });

  /* ---- ξεκίνημα, αλλαγή μεγέθους ---- */
  function start() {
    if (W.BQList) W.BQList.shut(); if (!hero.offsetWidth) { stale = true; return; } stale = false;      /* ανοιχτή άλλη σελίδα (assets/bq-pages.js): ετοιμάζεται όταν ανοίξει η αρχική */
    build(); if (calm) { paint(0, 1); return; } toss(true);
  }
  /* η αρχική άνοιξε ξανά: η φράση βγαίνει από την αρχή */
  function home() { if (!on) return; if (stale || Math.abs(hero.offsetWidth - w) > 2 || Math.abs(hero.offsetHeight - h) > 2) { start(); return; } if (calm) return; if (pend) { clearTimeout(pend.t); pend = null; } hov = null; sparks = []; all.forEach(function (b) { b._h = 0; }); if (aim !== base) { aim = base; walls = copy(base); low = owe = false; hero.classList.remove('hl-tight'); solid(); } toss(true); }
  function quit() { clearTimeout(hold); clearTimeout(wave); clearTimeout(chat); owed = false; dx = dy = shook = 0; }
  W.addEventListener('bq:page', function (e) { away = e.detail !== 'home'; if (away) quit(); else fresh = true; });
  W.addEventListener('scroll', function () { if (fresh && !away) { fresh = false; home(); } }, { passive: true });      /* το bq-pages.js στέλνει ένα scroll μόλις η σελίδα πάρει τη θέση της */
  away = !hero.offsetWidth; W.addEventListener('bq:list', function (e) { list(e.detail); });
  /* η μπάρα διευθύνσεων του κινητού αλλάζει το ύψος του παραθύρου, όχι της πρώτης οθόνης (100svh): τότε δεν ξαναγυρίζεται τίποτα */
  var rs = 0; W.addEventListener('resize', function () { clearTimeout(rs); rs = setTimeout(function () { if (!on) return; if (!hero.offsetWidth) { stale = true; return; } if (Math.abs(hero.offsetWidth - w) < 2 && Math.abs(hero.offsetHeight - h) < 2) wake(); else start(); }, 180); });
  /* άλλη γλώσσα, άλλο μήκος στα λόγια: η φράση ξαναβγαίνει στον νέο χώρο της */
  new MutationObserver(function () { if (!on) return; if (hero.offsetWidth) start(); else stale = true; }).observe(H, { attributes: true, attributeFilter: ['lang'] });
  function back() { if (owed && seen && !D.hidden) { owed = false; hold = setTimeout(fall, 700); } wake(); }      /* αν τα 3 δευτερόλεπτα τελείωσαν ενώ έβλεπε άλλη καρτέλα, πέφτουν μόλις γυρίσει */
  new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen) back(); }).observe(hero); D.addEventListener('visibilitychange', function () { if (!D.hidden) back(); });
  function go() { if (on) return; on = true; start(); }
  function begin() { if (D.fonts && D.fonts.ready) { D.fonts.ready.then(go); setTimeout(go, 1600); } else go(); }      /* περιμένει τα γράμματα του κειμένου, για να ξέρει πού τελειώνει */
  first(Q); var alt = +H.getAttribute('data-font'), sc = D.createElement('script'); sc.src = SAY.more; sc.async = true;      /* bardeque.gr/?font=2 ως 9 κρατά μόνο εκείνη τη γραμματοσειρά, για να τη δεις μόνη της */
  sc.onload = function () { var F = W.BQFallFonts || {}, k = Object.keys(F); if (alt) { if (F[alt]) first(F[alt]); begin(); return; } k.forEach(function (n) { SETS.push(F[n]); }); lead = F[k[0]]; if (mode === 'on') { clearTimeout(wave); wave = setTimeout(change, 500); } else play(); };
  sc.onerror = function () { if (alt) begin(); }; if (alt !== 1 && !calm || alt > 1) D.head.appendChild(sc); if (!(alt > 1)) begin();
  W.addEventListener('pageshow', function (e) { if (e.persisted) wake(); });
  W.BQFall = { again: start, _s: function () { return { fonts: all.map(function (b) { return SETS.indexOf(b._q) + 1; }).join(''), sets: SETS.length, mode: mode, shown: Math.round(shown), end: Math.round(end), sum: film.sum || 0, wait: queue.length, inn: items.length, after: all.map(function (b) { return b._after ? b._after._i + '>' + b._i : ''; }).filter(Boolean).join(' '), awake: items.filter(function (b) { return !b.isSleeping || b._mv; }).length, over: items.filter(function (b) { return !phone && !clear(b, 14); }).length, drag: drag ? drag.b._i : -1, raf: !!raf, floor: floor, LH: +LH.toFixed(1), w: w, h: h, walls: walls, low: low, top: rows[1] ? Math.round(rows[0].y - TOP * rows[0].k) : 0, base: rows[0] ? Math.round(rows[0].y) : 0, items: all.map(function (b) { return [Math.round(b.x), Math.round(b.y), +(b.a || 0).toFixed(3)]; }) }; },
    _g: function () { return all.map(function (b) { return { d: b._G.d, k: b._k, c: b._c, x: b.x, y: b.y, a: b.a, up: b._up, out: false }; }); },
    _at: function (t) { shown = t; fly(); paint(0, 1); }, _run: function (ms) { while (ms > 0) { step(); ms -= STEP; } paint(0, 1); }, _on: function (i) { if (mode === 'up') stay(); clearTimeout(hold); clearTimeout(wave); if (SETS[i]) all.forEach(function (b) { b._fl = null; dress(b, SETS[i]); }); inked = 0; tint(1e9); inked = 0; all.forEach(function (b) { b._fl = null; }); paint(0, 1); }, _mute: function () { SETS = [Q]; clearTimeout(wave); clearTimeout(chat); }, _fall: function () { clearTimeout(hold); fall(); } };
})();
