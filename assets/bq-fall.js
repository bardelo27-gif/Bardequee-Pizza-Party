/* Bardeque · bq-fall.js: τα γράμματα της πρώτης οθόνης
   Πρώτη φάση: μόλις ανοίξει η αρχική πέφτουν μόνα τους, σε τυχαία σειρά, από τυχαία σημεία και γυρισμένα όπως να 'ναι. Όσο πέφτουν βρίσκουν τη θέση τους και σχηματίζουν «Your Place. Our Fire.», στο κέντρο της οθόνης, με ένα μικρό κενό ανάμεσα στις λέξεις. Κάθε άνοιγμα είναι διαφορετικό.
   Δεύτερη φάση: τα ελέγχει ο επισκέπτης. Πιάνει όποιο θέλει με το ποντίκι ή το δάχτυλο, το πάει όπου θέλει, το πετάει, ή το ακουμπά ξανά στη θέση του. Ένα απλό πάτημα το κάνει να πηδήξει.
   Η αρχική είναι μία οθόνη, δεν έχει τι να κυλήσει. Η ροδέλα ή ένα σύρσιμο με το δάχτυλο σηκώνει τα γράμματα και τα σκορπίζει· μόλις σταματήσεις, ξαναπέφτουν και γράφουν τη φράση.
   Η πτώση είναι μια «ταινία» (μία θέση κάθε γράμματος ανά καρέ): παίζει μόνη της, και η ροδέλα τη γυρίζει προς τα πίσω. Μόλις πιάσεις γράμμα αναλαμβάνει η φυσική: Matter.js (MIT, assets/vendor/matter.min.js).
   Εκεί μια δύναμη κρατά κάθε γράμμα στη στήλη του και όρθιο, γι' αυτό η φράση στέκεται. Όσα πιάσει ή χτυπήσει δυνατά ο επισκέπτης φεύγουν από τη φράση και μένουν ελεύθερα.
   Ζωγραφίζεται σε ένα canvas: δεν είναι βίντεο, οπότε παίζει παντού, και σε εξοικονόμηση ενέργειας. Σταματά μόνη της όταν δεν αλλάζει κάτι.
   Με «μείωση κίνησης» δείχνει κατευθείαν την τελική εικόνα, ακίνητη. */
(function () {
  'use strict';
  var W = window, D = document, H = D.documentElement, M = W.Matter, cv = D.getElementById('fall'), hero = cv && cv.parentNode;
  if (!cv || !M || !W.Path2D || H.classList.contains('pz-run')) return;      /* pz-run: η δοκιμή με το παζλ (assets/bq-puzzle.js) */
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, g = cv.getContext('2d'), STEP = 1000 / 240, U = STEP / 16.667, TICK = 1000 / 60;      /* βήμα της φυσικής · η ταινία κρατά μία θέση κάθε TICK ms */
  /* G: γράμματα, 100 μονάδες ύψος, y = 0 στη γραμμή βάσης. d: σχήμα, t: πού είναι η κορυφή, p: τα στερεά που συγκρούονται (στο i μαζί με την τελεία)
     R: οι δύο γραμμές, πρώτα η κάτω. w: πλάτος, t: ύψος, g: κάθε γράμμα και πού αρχίζει · Γραμματοσειρά: Bagel Fat One, SIL Open Font License */
  var Q = {G:{".":{"d":"M20.7 2.2Q12.5 2.2 8 -2.1Q3.4 -6.5 3.4 -13.6Q3.4 -20.9 8.1 -25.5Q12.8 -30 20.7 -30Q28.4 -30 33 -25.6Q37.6 -21.1 37.6 -13.8Q37.6 -6.6 33.2 -2.2Q28.8 2.2 20.7 2.2Z","t":-30.0,"p":[[[19.1,-30.0],[10.1,-27.1],[5.7,-22.5],[3.5,-15.1],[3.9,-9.6],[5.7,-5.0],[11.0,0.1],[16.1,1.8],[27.9,1.1],[33.2,-2.2],[37.2,-9.7],[37.6,-15.2],[35.3,-22.6],[29.9,-27.8]]]},"F":{"d":"M19 0Q12.3 0 8.3 -3.7Q4.4 -7.4 4.4 -14.6L4.4 -34Q4.4 -48.6 8.8 -56.2Q13.2 -63.8 20 -67.1L19.3 -69.7L16.9 -69.7Q10.6 -69.7 7 -73.8Q3.3 -77.8 3.2 -84.8Q3 -91.7 6.8 -95.9Q10.6 -100 16.9 -100L65.2 -100Q79.9 -100 79.9 -86.2Q79.9 -80 76.3 -76.3Q72.7 -72.6 65.2 -72.6L38.3 -72.6Q33.2 -72.6 33.2 -66.7L33.2 -56.7Q39.7 -58.5 46.7 -60.9Q53.7 -63.2 60.2 -63.2Q67.1 -63.2 70.9 -59.8Q74.7 -56.5 74.7 -49.6Q74.7 -42.8 70.9 -39.5Q67.1 -36.1 60.2 -36Q53.7 -35.8 46.6 -38.1Q39.5 -40.4 33.1 -42.1L32.9 -14.6Q32.9 -7.4 29.1 -3.7Q25.3 0 19 0Z","t":-100.0,"p":[[[15.7,-100.0],[9.3,-98.0],[6.1,-95.0],[3.2,-86.2],[4.4,-13.2],[7.6,-4.5],[15.2,-0.3],[24.7,-0.9],[71.6,-40.2],[74.3,-45.8],[79.7,-83.8],[78.6,-93.3],[76.2,-96.6],[68.0,-99.9]]]},"O":{"d":"M48.9 0.4Q34.2 0.4 24 -6.1Q13.8 -12.5 8.5 -24Q3.3 -35.4 3.3 -50.3Q3.3 -65 8.5 -76.5Q13.8 -88 24 -94.6Q34.2 -101.1 48.9 -101.1Q63.6 -101.1 73.8 -94.6Q83.9 -88 89.1 -76.5Q94.4 -65 94.4 -50.3Q94.4 -35.4 89.1 -24Q83.9 -12.5 73.8 -6.1Q63.6 0.4 48.9 0.4ZM20.7 -52.5Q20.7 -48.2 22.7 -44.4Q24.8 -40.6 30.9 -38.4Q36.9 -36.1 48.9 -36.1Q60.9 -36.1 66.9 -38.4Q72.9 -40.6 74.9 -44.4Q77 -48.2 77 -52.5Q77 -56.9 74.9 -60.4Q72.9 -63.9 66.9 -66Q60.9 -68.2 48.9 -68.2Q36.9 -68.2 30.9 -66Q24.8 -63.9 22.7 -60.4Q20.7 -56.9 20.7 -52.5Z","t":-101.1,"p":[[[40.5,-100.5],[30.5,-97.9],[20.1,-91.7],[12.1,-83.0],[7.5,-74.2],[4.6,-64.2],[3.4,-53.2],[3.8,-41.7],[5.9,-31.1],[9.6,-21.7],[16.6,-12.0],[26.1,-4.8],[40.5,-0.2],[51.8,0.3],[62.5,-1.2],[71.7,-4.8],[81.1,-12.0],[88.0,-21.7],[91.8,-31.1],[93.9,-41.7],[94.3,-53.2],[93.0,-64.2],[90.1,-74.2],[85.5,-83.0],[77.6,-91.7],[71.7,-95.8],[62.5,-99.5],[51.8,-101.0]]]},"P":{"d":"M32.9 -31.8L32.9 -14.6Q32.9 -7.4 29.1 -3.7Q25.3 0 19.1 0L19 0Q12.3 0 8.3 -3.7Q4.4 -7.4 4.4 -14.6L4.4 -34Q4.4 -48.6 8.8 -56.2Q13.2 -63.8 20 -67.1L19.3 -69.7L16.9 -69.7Q10.6 -69.7 7 -73.8Q3.3 -77.8 3.2 -84.8Q3 -91.7 6.8 -96Q10.6 -100.3 16.9 -100.3L53.2 -100.3Q67.1 -100.3 75.8 -91.9Q84.6 -83.6 84.6 -65.7Q84.6 -52.8 80 -45.3Q75.5 -37.9 68 -34.8Q60.6 -31.8 51.9 -31.8ZM31.1 -58.4Q31.1 -55.4 32.3 -54.4Q33.5 -53.4 36.5 -53.4L49.3 -53.4Q55.1 -53.4 57.7 -56.1Q60.3 -58.8 60.3 -63.8Q60.3 -68.7 57.7 -71.3Q55.1 -74 49.3 -74L36.5 -74Q33.5 -74 32.3 -73.1Q31.1 -72.3 31.1 -69.1Z","t":-100.3,"p":[[[15.7,-100.2],[9.3,-98.2],[6.1,-95.1],[3.2,-86.2],[4.4,-13.2],[7.6,-4.5],[10.9,-1.8],[20.4,-0.0],[27.5,-2.4],[74.8,-39.0],[81.7,-48.5],[83.8,-56.2],[84.6,-65.7],[83.2,-78.5],[79.0,-88.2],[75.8,-91.9],[65.8,-98.2],[55.9,-100.2]]]},"Y":{"d":"M5.6 -73.7Q1.7 -82.2 3.9 -89Q6.1 -95.9 12.3 -98.6Q18.6 -101.4 25.1 -98.7Q31.7 -96 34.7 -87.5Q36.2 -83.2 36.9 -77.6Q37.6 -72 38.5 -66.9Q39.4 -61.7 41.5 -58.3Q43.7 -55 48.2 -55Q52.8 -55 55 -58.3Q57.2 -61.7 58.1 -66.9Q59 -72 59.6 -77.6Q60.2 -83.2 61.7 -87.5Q64.9 -96 71.3 -98.7Q77.8 -101.4 84.2 -98.6Q90.4 -95.9 92.6 -89Q94.8 -82.2 90.8 -73.7Q88.7 -69.3 85.3 -65.4Q82 -61.4 78 -57.3Q74 -53.2 70 -48.1Q66 -43.1 62.7 -36.6L62.7 -13.1Q62.7 -7.4 58.5 -3.7Q54.4 0 48.2 0Q42.1 0 37.9 -3.7Q33.7 -7.4 33.7 -13.1L33.7 -36.6Q30.6 -43.1 26.6 -48.1Q22.6 -53.2 18.6 -57.3Q14.6 -61.4 11.2 -65.4Q7.7 -69.3 5.6 -73.7Z","t":-100.0,"p":[[[17.4,-100.0],[12.3,-98.6],[7.9,-95.8],[3.5,-87.7],[3.2,-81.8],[7.0,-71.1],[33.7,-35.0],[62.7,-35.0],[89.4,-71.1],[93.2,-81.8],[92.9,-87.7],[88.5,-95.8],[84.2,-98.6],[79.1,-100.0]],[[31.4,-41.0],[33.9,-10.9],[37.9,-3.7],[42.6,-0.9],[51.7,-0.3],[59.3,-4.5],[62.5,-10.9],[65.1,-41.0]]]},"a":{"d":"M24.1 0Q13.9 0 8.2 -5.5Q2.5 -11 2.5 -20.9Q2.5 -30.9 9.1 -35.3Q15.7 -39.8 26 -39.8Q32.1 -39.8 37.1 -39Q42 -38.2 46 -36.6L46.4 -36.6L46.4 -38.7Q46.4 -41.9 44.1 -43.7Q41.7 -45.6 38.2 -45.5Q34.7 -45.5 32.3 -45Q29.9 -44.6 26.3 -43.7Q19.7 -42 14.9 -43.9Q10.1 -45.9 8.3 -51.5Q6.6 -57.4 9 -61.4Q11.4 -65.4 16.4 -67.6Q20.7 -69.7 26 -71.1Q31.3 -72.5 37.5 -72.5Q55.5 -72.5 64 -63.7Q72.5 -55 72.5 -34.4L72.5 -13.1Q72.5 -7.4 69 -3.7Q65.6 0 59.5 0Q52.9 0 49.7 -3.7Q46.4 -7.4 46.4 -12.8L46.4 -16L43.7 -16Q43.7 -12.4 42.4 -8.7Q41 -5 37 -2.5Q32.9 0 24.1 0ZM25.5 -30.2Q25.5 -27.8 27.2 -26.9Q28.9 -25.9 34.7 -25.9Q39.9 -25.9 42 -26.9Q44.1 -27.8 44.1 -30.2Q44.1 -32.4 42 -33.3Q39.9 -34.2 34.7 -34.2Q28.9 -34.2 27.2 -33.3Q25.5 -32.4 25.5 -30.2Z","t":-72.5,"p":[[[37.5,-72.5],[28.1,-71.6],[13.6,-66.1],[8.2,-59.8],[2.7,-24.7],[2.7,-17.1],[4.5,-10.6],[9.4,-4.5],[15.0,-1.4],[22.1,-0.1],[60.7,-0.0],[64.9,-0.9],[69.0,-3.7],[71.6,-7.9],[72.4,-38.4],[70.3,-52.0],[65.6,-61.8],[60.2,-66.9],[50.4,-71.1]]]},"c":{"d":"M39.1 0.4Q28.4 0.4 20.1 -4.1Q11.8 -8.5 7.2 -16.8Q2.5 -25.1 2.5 -36.2Q2.5 -47.4 7.2 -55.6Q11.8 -63.9 20.2 -68.5Q28.5 -73 39.4 -73Q47.9 -73 54.5 -71.2Q61 -69.4 64.8 -65.8Q68.6 -62.3 68.6 -56.9Q68.6 -50.4 65.3 -46.8Q62 -43.1 55.8 -43.1Q51.7 -43.1 47.6 -44.4Q43.5 -45.6 37.2 -45.6Q32 -45.6 28.4 -43.9Q24.8 -42.3 24.8 -37.9Q24.8 -33.3 28.4 -31.3Q32 -29.3 37.2 -29.3Q41.5 -29.3 44.4 -30.2Q47.2 -31 49.9 -31.8Q52.5 -32.6 55.8 -32.6Q62.8 -32.6 66.2 -28.6Q69.6 -24.5 69.6 -18.2Q69.6 -12.8 65.6 -8.6Q61.6 -4.4 54.7 -2Q47.8 0.4 39.1 0.4Z","t":-73.0,"p":[[[39.4,-73.0],[23.6,-70.1],[14.1,-64.2],[6.3,-54.0],[3.7,-46.7],[2.9,-29.8],[4.8,-22.0],[9.2,-13.7],[15.5,-7.1],[21.8,-3.2],[30.9,-0.3],[39.1,0.4],[51.9,-1.1],[61.9,-5.5],[65.6,-8.6],[68.9,-14.1],[68.6,-57.9],[67.6,-61.8],[61.3,-68.4],[51.8,-71.9]]]},"e":{"d":"M3.2 -35.8Q3.2 -46.7 7.5 -55Q11.8 -63.2 19.9 -67.9Q28 -72.6 39.1 -72.6Q47.8 -72.6 54.8 -69.4Q61.7 -66.3 65.7 -61Q69.7 -55.6 69.7 -49.3Q69.7 -42.7 65.8 -39.9Q62 -37.2 54.4 -37.2L25.5 -37.2Q25.5 -33.6 28.3 -31.3Q31.1 -28.9 37.9 -28.9Q41.3 -28.9 44.3 -29.6Q47.2 -30.3 50.3 -30.9Q53.4 -31.5 57.3 -31.5Q62.8 -31.5 66.4 -27.6Q70 -23.7 70 -16.8Q70 -8.7 61.6 -4.1Q53.3 0.4 39.8 0.4Q30.3 0.4 22 -3.3Q13.6 -7 8.4 -15.1Q3.2 -23.1 3.2 -35.8ZM47.8 -41.7Q49.9 -41.7 49.2 -43.7Q48.6 -45.6 45.9 -47.7Q43.1 -49.7 37.9 -49.7Q31.8 -49.7 28.9 -47.1Q25.9 -44.5 25.9 -41.7Z","t":-72.6,"p":[[[39.1,-72.6],[30.7,-71.8],[23.3,-69.6],[16.8,-65.9],[10.4,-59.6],[6.7,-53.3],[3.9,-44.1],[4.0,-26.4],[6.5,-18.5],[13.1,-9.3],[18.8,-5.0],[25.3,-2.0],[39.8,0.4],[49.8,-0.3],[58.1,-2.5],[64.6,-6.1],[69.6,-13.7],[69.7,-50.6],[67.1,-58.8],[59.8,-66.5],[51.9,-70.6]]]},"i":{"d":"M16.9 0Q10.5 0 7.3 -3.6Q4.1 -7.2 4.1 -12.5L4.1 -59.6Q4.1 -65.6 7.3 -69Q10.5 -72.5 16.9 -72.5Q23.4 -72.5 26.7 -69Q29.9 -65.6 29.9 -59.9L29.9 -12.5Q29.9 -7.2 26.5 -3.6Q23.1 0 16.9 0ZM3.2 -88Q3.2 -93.9 6.8 -97.6Q10.5 -101.2 16.9 -101.2Q23.8 -101.2 27.2 -97.7Q30.6 -94.1 30.6 -88.2Q30.6 -82.4 27.2 -78.9Q23.8 -75.3 16.9 -75.3Q10.2 -75.3 6.7 -78.9Q3.2 -82.4 3.2 -88Z","t":-101.2,"p":[[[11.2,-100.3],[7.6,-98.3],[3.8,-92.4],[4.9,-7.6],[7.3,-3.6],[13.4,-0.3],[22.4,-0.9],[26.5,-3.6],[29.9,-11.5],[30.0,-92.5],[28.4,-96.1],[24.9,-99.5],[20.8,-100.9]]]},"l":{"d":"M16.7 0Q9.9 0 6.5 -3.6Q3.2 -7.2 3.2 -12.5L3.2 -92.4Q3.2 -98.3 6.5 -102.3Q9.9 -106.2 16.7 -106.2Q22.7 -106.2 26 -102.3Q29.3 -98.3 29.3 -92.7L29.3 -12.5Q29.3 -7.2 26 -3.6Q22.7 0 16.7 0Z","t":-106.2,"p":[[[12.9,-105.8],[8.0,-103.7],[5.3,-100.6],[3.2,-93.6],[3.2,-11.5],[6.5,-3.6],[12.9,-0.3],[22.0,-0.9],[26.0,-3.6],[29.3,-11.5],[29.3,-93.8],[26.0,-102.3],[22.0,-105.2]]]},"o":{"d":"M38.4 0.3Q22.3 0.3 12.7 -9.3Q3.2 -18.9 3.2 -36.4Q3.2 -47.1 7.6 -55.2Q12 -63.4 19.9 -68Q27.8 -72.6 38.4 -72.6Q50.3 -72.6 58.1 -68Q66 -63.4 69.9 -55.2Q73.8 -47.1 73.8 -36.4Q73.8 -18.9 65.1 -9.3Q56.3 0.3 38.4 0.3ZM19.6 -38.7Q19.6 -34.4 23.8 -32.7Q28.1 -31 38.4 -31Q48.8 -31 53 -32.7Q57.3 -34.4 57.3 -38.7Q57.3 -42.8 53 -44.5Q48.8 -46.1 38.4 -46.1Q28.1 -46.1 23.8 -44.5Q19.6 -42.8 19.6 -38.7Z","t":-72.6,"p":[[[28.5,-71.4],[21.5,-68.9],[11.7,-61.2],[6.0,-51.9],[3.2,-36.4],[4.7,-23.6],[9.3,-13.4],[16.8,-5.9],[23.9,-2.1],[35.3,0.2],[48.3,-0.6],[59.0,-4.4],[68.2,-13.4],[72.4,-23.6],[73.8,-36.4],[71.3,-51.9],[66.1,-61.2],[61.1,-66.0],[53.1,-70.3],[45.2,-72.2]]]},"r":{"d":"M17.4 0Q10.9 0 7.3 -3.7Q3.7 -7.4 3.7 -13.1L3.7 -58.3Q3.7 -64.2 7.3 -68.1Q10.9 -72 17.4 -72Q23.8 -72 27.3 -68.1Q30.7 -64.2 30.7 -58.5L30.7 -55.6L33.3 -55.6Q33.9 -62.9 38.8 -67.6Q43.8 -72.3 50.6 -72.3Q57.3 -72.3 61.2 -68.2Q65.2 -64 65.2 -57.2Q65.2 -50.7 61.4 -46.4Q57.7 -42.1 51.9 -42.1Q47.1 -42.1 43.9 -44.4Q40.6 -46.7 39.1 -49.7Q34.7 -50.3 32.7 -48.8Q30.7 -47.4 30.7 -43.1L30.7 -13.1Q30.7 -7.4 27.3 -3.7Q23.8 0 17.4 0Z","t":-72.3,"p":[[[16.1,-72.0],[11.6,-71.1],[7.3,-68.1],[4.6,-63.7],[3.7,-35.3],[30.7,-35.3],[56.2,-42.8],[62.8,-48.2],[64.8,-53.5],[65.1,-58.5],[62.6,-66.4],[59.5,-69.7],[53.1,-72.1]],[[3.7,-41.3],[4.6,-7.9],[8.8,-2.4],[13.7,-0.3],[23.1,-0.9],[27.3,-3.7],[29.9,-7.9],[30.7,-41.3]]]},"u":{"d":"M25.8 0Q16.1 0 10.1 -7.3Q4 -14.6 3.9 -27.8L3.7 -59.6Q3.7 -65.6 7.4 -68.9Q11 -72.3 17.4 -72.3Q23.4 -72.3 27.1 -68.9Q30.9 -65.6 30.9 -59.6L30.9 -30.9Q30.9 -20.5 39 -20.5Q43 -20.5 44.4 -23.5Q45.7 -26.4 45.7 -31.1L45.7 -59.6Q45.7 -65 49.4 -68.7Q53.2 -72.3 59.1 -72.3Q65.3 -72.3 68.7 -68.7Q72 -65 72 -59.6L72 -14.5Q72 -7.9 69.1 -3.9Q66.1 0 59.5 0Q53 0 49.4 -3.9Q45.7 -7.9 45.7 -14.5L45.7 -16.8L43.3 -16.8Q43.3 -8.8 38.5 -4.4Q33.7 0 25.8 0Z","t":-72.3,"p":[[[16.1,-72.3],[8.1,-69.6],[5.0,-65.8],[3.9,-61.9],[4.1,-22.8],[7.9,-10.5],[12.6,-4.7],[17.0,-1.8],[23.9,-0.1],[60.8,-0.0],[67.0,-1.9],[69.6,-4.7],[72.0,-13.2],[72.0,-60.7],[68.7,-68.7],[64.6,-71.4]]]}},R:[{"w":548.5,"t":101.2,"g":[["O",-3.4],["u",93.2],["r",168.7],["F",260.1],["i",341.8],["r",375.6],["e",438.5],[".",511.0]]},{"w":692.8,"t":106.2,"g":[["Y",-3.2],["o",76.7],["u",152.2],["r",227.7],["P",319.1],["l",405.7],["a",438.3],["c",512.8],["e",582.7],[".",655.2]]}]}, UP = 1, LINE = 0, TOP = 0;
  var AIR = .02, SOFT = [.0045, .1, .012, .11], FIRM = [.16, .75, .34, 1];      /* αντίσταση του αέρα · πόσο δυνατά γυρίζει κάθε γράμμα στη στήλη του και στα όρθια (δύναμη, φρένο), όσο πέφτει και αφού καθίσει */
  var INK = [], BG = '', DOT = '', LIGHT = false, TAU = Math.PI * 2;      /* τα χρώματα τα λέει το assets/fall.css (--h-…): INK κάτω και πάνω γραμμή, BG φόντο, DOT οι τελείες */
  var w = 0, h = 0, dpr = 1, floor = 0, LH = 0, phone = false, rows = [], text = null, list = null, walls = [];
  var eng = null, all = [], items = [], order = [], sparks = [], clock = 0, ready = 0, tries = 0, lastHit = 0;
  var film = [], hits = [], map = null, played = false, shown = 0, goal = 0, vel = 0, lag = 360, auto = false, live = false, back = 200;
  var lift = 0, rate = 1, rain = 0;      /* lift: πόσο τα έχει σηκώσει η ροδέλα ή το δάχτυλο (px) · rate: με τι ταχύτητα παίζει μόνη της η ταινία· αρνητική όσο τα γράμματα έχουν ακόμα φόρα προς τα πάνω */
  var raf = 0, last = 0, acc = 0, now0 = 0, amp = 0, seen = true, on = false, away = false, fresh = false, stale = false, drag = null, pend = null, hov = null, idle = 0, shelf = [];
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function slide(t) { t = clamp(t, 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); }
  function turn(a) { return a - Math.round(a / TAU) * TAU; }      /* η γωνία από −180 έως 180 μοίρες */
  /* ετοιμάζει τη γραμματοσειρά. UP: η πάνω γραμμή παίρνει το ίδιο πλάτος με την κάτω · LINE: πού πατάει, λίγο πιο ψηλά από τα κάτω γράμματα, για να φαίνεται το κενό · TOP: η κορυφή της φράσης */
  function type(q) {
    Q = q; UP = Q.R[0].w / Q.R[1].w; LINE = Q.R[0].t + 22; TOP = LINE + Q.R[1].t * UP; Object.keys(Q.G).forEach(function (k) { Q.G[k].path = new Path2D(Q.G[k].d); });
    var i = Q.G.i, j = i.d.lastIndexOf('M'); i.stem = new Path2D(i.d.slice(0, j)); i.dot = new Path2D(i.d.slice(j)); Q.G['.'].dot = Q.G['.'].path;
  }
  function paints() {
    var c = getComputedStyle(H), v = function (n) { return c.getPropertyValue(n).trim(); }, m; INK = [v('--h-b') || '#f6ecd6', v('--h-a') || '#f6ecd6']; BG = v('--h-bg') || '#0b0a08'; DOT = v('--h-dot');
    m = /^#(..)(..)(..)$/.exec(BG); LIGHT = !!m && parseInt(m[1], 16) * .3 + parseInt(m[2], 16) * .59 + parseInt(m[3], 16) * .11 > 150;
  }

  /* ---- μεγέθη: το πάτωμα είναι το κάτω μέρος της οθόνης (στο κινητό, πάνω από το κουμπί). Η φράση γίνεται όσο μεγάλη χωράει χωρίς να ακουμπά τα λόγια ή τη λίστα ---- */
  function topOf(e) { var y = 0; while (e && e !== hero) { y += e.offsetTop; e = e.offsetParent; } return y; }      /* χωρίς τις κινήσεις του ανοίγματος */
  function botOf(e) { return topOf(e) + e.offsetHeight; }
  function rightOf(what) { var m = 0; what.forEach(function (q) { var e = hero.querySelector(q); if (!e || !e.offsetHeight) return; var a = D.createRange(); a.selectNodeContents(e); m = Math.max(m, a.getBoundingClientRect().right); }); return m - hero.getBoundingClientRect().left; }
  function measure() {
    var r = hero.getBoundingClientRect(), cta = hero.querySelector('.hero-cta'), tx = hero.querySelector('.hero-in > p'), ls = hero.querySelector('.hf-links'), k, L;
    if (!tx.offsetHeight) tx = hero.querySelector('h1'); if (ls && !ls.offsetHeight) ls = null;
    w = r.width; h = r.height; phone = w <= 760; floor = phone ? topOf(cta) : h; dpr = Math.min(2, W.devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    if (phone) { var top = botOf(ls || tx) + 6; k = Math.min((w - 30) / Q.R[0].w, (floor - top) * .92 / TOP); text = { x1: w + 400, y1: top }; list = null; }
    else {
      var left = w > 1440 ? 120 : hero.querySelector('.hero-in').offsetLeft;
      text = { x1: rightOf(['.hero-in > p', '.hero-cta']) + 28, y1: botOf(cta) + 14 }; list = ls ? { x1: rightOf(['.hf-links']) + 34, y1: botOf(ls) + 6 } : null;
      var free = function (x, y) { return x >= left && !(y < text.y1 && x < text.x1) && !(list && y < list.y1 && x < list.x1); };
      for (k = 3.4; k > .5; k -= .01) { L = (w - Q.R[0].w * k) / 2; if (floor - TOP * k > (h < 480 ? 66 : 80) && free(L, floor - Q.R[0].t * k) && free(L, floor - TOP * k)) break; }
    }
    L = (w - Q.R[0].w * k) / 2; rows = [{ k: k, x: L }, { k: k * UP, x: L }];      /* στο κέντρο της οθόνης */
    LH = rows[0].k * 100;
  }

  /* ---- σκηνή ---- */
  function body(G, k) {
    var parts = G.p.map(function (q) { var v = q.map(function (a) { return { x: a[0] * k, y: Math.min(0, a[1]) * k }; });      /* τα στρογγυλά κατεβαίνουν μια ιδέα κάτω από τη γραμμή, όπως σε κάθε γραμματοσειρά· το στερεό τους σταματά πάνω της */
      M.Vertices.clockwiseSort(v); return M.Body.create({ position: M.Vertices.centre(v), vertices: v }); });
    var b = M.Body.create({ parts: parts, restitution: .16, friction: .5, frictionStatic: .8, frictionAir: AIR, slop: .3, sleepThreshold: 60 });
    b._c = { x: b.position.x, y: b.position.y }; b._k = k; b._G = G; b._up = b._c.y - G.t * k; b._dn = -b._c.y; b._w = b.bounds.max.x - b.bounds.min.x; b._lf = b._c.x - b.bounds.min.x; b._rt = b.bounds.max.x - b._c.x;      /* _up, _dn, _lf, _rt: από το κέντρο βάρους ως την κορυφή, τη βάση, την αριστερή και τη δεξιά άκρη */
    b._ox = b._oy = b._oa = b._sx = b._sy = b._sa = b._h = 0; b._i = all.length; b._f = ((b._i * .618) % 1) * TAU; b._g = true; b._st = b._over = b._outs = b._hopT = 0; b._hit = false; return b;
  }
  function build() {
    measure(); paints(); clearTimeout(idle); live = auto = false; all = []; items = []; order = []; sparks = []; drag = hov = null; clock = acc = lastHit = 0;
    eng = M.Engine.create({ enableSleeping: true, positionIterations: 10, velocityIterations: 8 }); eng.gravity.scale = .00092 + LH * 3.3e-6;
    var st = { isStatic: true, friction: .7, frictionStatic: 1, restitution: .1 }, hh = h + 9000;
    M.Composite.add(eng.world, [M.Bodies.rectangle(w / 2, floor + 400, w + 6000, 800, st), M.Bodies.rectangle(-400, h - hh / 2, 800, hh, st), M.Bodies.rectangle(w + 400, h - hh / 2, 800, hh, st)]);
    walls = [text, list].filter(Boolean);
    Q.R.forEach(function (R, n) {
      R.g.forEach(function (a) {
        var b = body(Q.G[a[0]], rows[n].k); b._row = n; b._tx = rows[n].x + a[1] * rows[n].k + b._c.x; b._ty = floor - (n ? LINE * rows[0].k : 0) - b._dn;      /* _tx, _ty: η θέση του στη φράση */
        /* από πού έρχεται, ώστε να μην περνά ποτέ πίσω από τα λόγια ή τη λίστα. _v: τι έχει πάνω από τη θέση του· από εκεί και κάτω το γράμμα βγαίνει από το σκοτάδι, κι αν δεν έχει χώρο να πέσει (_slot) ξεπροβάλλει από την άκρη τους
           _by: είναι στην άκρη των λόγων· πέφτει δίπλα τους και μπαίνει από κάτω τους */
        b._r = Math.max(b._w, b._up + b._dn) * .55; b._v = walls.reduce(function (v, q) { return b._tx - b._lf < q.x1 - 1 ? Math.max(v, q.y1) : v; }, 0);
        var room = b._ty - b._up - b._v; b._by = !phone && b._v === text.y1 && w - text.x1 > LH * 2.6 && text.x1 + b._r - b._tx < Math.min((room + 60) * .65, LH * 1.3); if (b._by) b._v = 0; b._slot = !!b._v && room < LH * .6;
        b._x0 = b._by ? text.x1 + b._r : b._tx; b._y0 = b._slot ? b._v - b._dn - 16 - b._w * .14 : b._v ? b._v + b._up - rows[n].k * 75 : -b._dn - LH * .8; M.Body.setPosition(b, { x: b._tx, y: b._ty }); b._m = n ? -1 : -1 ^ 8; b.collisionFilter.mask = b._m ^ 4; all.push(b); order.push(b);
      });
    });
    /* ράφι: εδώ πατάει η πάνω γραμμή, με το μικρό κενό από την κάτω. Ένα κομμάτι για κάθε κάτω γράμμα, και υπάρχει μόνο όσο αυτό είναι στη θέση του */
    shelf = all.filter(function (b) { return !b._row; }).map(function (b, i, A) { var x0 = i ? (A[i - 1]._tx + A[i - 1]._rt + b._tx - b._lf) / 2 : b._tx - b._lf, x1 = i < A.length - 1 ? (b._tx + b._rt + A[i + 1]._tx - A[i + 1]._lf) / 2 : b._tx + b._rt, q = M.Bodies.rectangle((x0 + x1) / 2, floor - LINE * rows[0].k + LH * .04, x1 - x0, LH * .08, { isStatic: true, friction: .6, restitution: .1, collisionFilter: { category: 8, mask: -1 } }); q._of = b; M.Composite.add(eng.world, q); return q; });
    if (!phone) walls.forEach(function (r) { M.Composite.add(eng.world, M.Bodies.rectangle(r.x1 / 2 - 200, r.y1 - 3000, r.x1 + 400, 6000, { isStatic: true, friction: .05, restitution: .25, collisionFilter: { category: 4, mask: -1 } })); });
    M.Events.on(eng, 'collisionStart', hit); M.Events.on(eng, 'beforeUpdate', guide);
  }
  /* η δύναμη που οδηγεί: προς τη στήλη του και προς τα όρθια. Ποτέ προς τα πάνω ή κάτω, αυτό το κάνει η βαρύτητα */
  function guide() {
    items.forEach(function (b) {
      if (b.isSleeping || drag && drag.b === b) return;
      if (b._hang) { b.force.y -= b.mass * eng.gravity.scale; return; }      /* έπιασες ένα ενώ τα είχε σηκώσει το scroll: τα άλλα μένουν στον αέρα */
      if (!b._g || b._mv) return; if (b._hit) b._st = Math.min(1, b._st + U / 26); var v = M.Body.getVelocity(b), a = M.Body.getAngularVelocity(b), q = ease(b._st), K = SOFT.map(function (x, i) { return x + (FIRM[i] - x) * q; });
      M.Body.setVelocity(b, { x: v.x - ((b.position.x - b._tx) * K[0] + v.x * K[1]) * U, y: v.y }); M.Body.setAngularVelocity(b, a - (turn(b.angle) * K[2] + a * K[3]) * U);
    });
  }
  function hit(ev) {
    ev.pairs.forEach(function (p) {
      var A = p.bodyA.parent, B = p.bodyB.parent, a = M.Body.getVelocity(A), b = M.Body.getVelocity(B), n = p.collision.normal, v = Math.abs((a.x - b.x) * n.x + (a.y - b.y) * n.y), s = p.collision.supports[0];
      [A, B].forEach(function (o) { if (o.isStatic) return; o._hit = true; if (!o._g || v < 9 || drag && drag.b === o) return; o._st = 0; if (v > 17) o._g = false; });      /* χτύπημα από άλλο γράμμα: τραντάζεται, κι αν είναι δυνατό φεύγει από τη φράση */
      if (v < 6.5 || !s || clock - lastHit < 40 || s.y < 0) return; lastHit = clock; burst(s.x, s.y, Math.min(11, 2 + v * .5), Math.min(1.2, .45 + v * .04));
    });
  }
  function burst(x, y, n, k) { for (var i = 0; i < n && sparks.length < 140; i++) { var a = -Math.PI * (.08 + Math.random() * .84), v = (2 + Math.random() * 6.5) * k; sparks.push({ x: x, y: y, u: Math.cos(a) * v * 1.25, v: Math.sin(a) * v, t: 0, m: 380 + Math.random() * 620, s: .8 + Math.random() * 1.5 }); } }

  /* ---- βήμα της φυσικής ---- */
  function mark(b) { b._x = b.position.x; b._y = b.position.y; b._a = b.angle; }
  function meets(b) { return M.Query.collides(b, items.filter(function (o) { return o !== b && !o._mv && !(drag && drag.b === o); })).some(function (c) { return c.depth > 2; }); }
  function step() {
    clock += STEP; items.forEach(mark);
    if (drag) haul(); items.forEach(move);
    M.Engine.update(eng, STEP);
    items.forEach(function (b) {
      if (drag && drag.b === b) return;
      if (b._g && (Math.abs(b.position.x - b._tx) > b._w * .7 || Math.abs(turn(b.angle)) > .75) && !b._mv) b._g = false;      /* το χτύπησε δυνατά κάποιο άλλο: ελεύθερο */
      if (b._mv) return; b._over = phone || b._g || clear(b) ? 0 : b._over + 1; if (b._over > 70) { b._over = 0; if (++b._outs > 2) rejoin(b); else send(b, 'out'); return; }      /* κάθισε πάνω στα λόγια: φεύγει δεξιά· αν δεν βρίσκει πού να σταθεί, γυρίζει στη φράση */
      if (b.collisionFilter.mask !== b._m && b.bounds.min.y > 0 && clear(b)) b.collisionFilter.mask = b._m;      /* τα λόγια και η λίστα είναι «στερεά» για όποιο είναι έξω από αυτά */
      if (b.position.y > floor + 60 || b.position.x < -LH || b.position.x > w + LH) { M.Sleeping.set(b, false); M.Body.setPosition(b, { x: b._x0, y: b._y0 }); M.Body.setVelocity(b, { x: 0, y: 4 }); M.Body.setAngle(b, 0); b._g = true; b._st = 0; b._hit = false; mark(b); }
    });
  }
  /* γράμμα που πάει κάπου μόνο του, χωρίς να ακουμπά τα άλλα. home: στη θέση του στη φράση · out: δεξιά, γιατί το άφησες πάνω στα λόγια · up: πάνω από τα άλλα, γιατί το άφησες ανάμεσά τους */
  function send(b, how) { b._mv = how; b.collisionFilter.mask = 0; M.Sleeping.set(b, false); if (how !== 'home') b._g = false; }
  function move(b) {
    if (!b._mv || drag && drag.b === b) return; var x = 0, y = 0, m;
    if (b._mv === 'home') { x = (b._tx - b.position.x) / 5; y = (b._ty - b.position.y) / 5; m = Math.hypot(x, y); if (m > 60) { x *= 60 / m; y *= 60 / m; } M.Body.setAngularVelocity(b, -turn(b.angle) / 5); if (m < .2 && Math.abs(turn(b.angle)) < .01) { arrive(b); return; } }
    else if (b._mv === 'out') { if (clear(b)) { settle(b); return; } x = LH * .09 + 4; }
    else { if (!meets(b)) { settle(b); return; } y = -LH * .06 - 3; }
    M.Body.setVelocity(b, { x: x, y: y });
  }
  function settle(b) { if (!phone && !clear(b)) { send(b, 'out'); return; } if (meets(b)) { send(b, 'up'); return; } b._mv = 0; b.collisionFilter.mask = b._m ^ 4; M.Body.setVelocity(b, { x: 0, y: 0 }); }
  function arrive(b) {
    b._mv = 0; b._g = b._hit = true; b._st = 1; b.collisionFilter.mask = b._m; M.Body.setPosition(b, { x: b._tx, y: b._ty }); M.Body.setAngle(b, 0); M.Body.setVelocity(b, { x: 0, y: 0 }); M.Body.setAngularVelocity(b, 0);
    items.forEach(function (o) { if (o !== b && !o._g && !o._mv && !(drag && drag.b === o) && M.Query.collides(b, [o]).some(function (c) { return c.depth > 2; })) send(o, 'up'); });      /* ξένο γράμμα στη θέση του: βγαίνει από πάνω */
  }
  /* μπαίνει ξανά στη φράση· όσα από πάνω είχαν πέσει στο κενό του ανεβαίνουν κι αυτά στη θέση τους */
  function rejoin(b) { b._g = true; send(b, 'home'); if (!b._row) items.forEach(function (o) { if (o._row && o._g && !o._mv && o.position.y > o._ty + 5 && Math.abs(o._tx - b._tx) < (o._w + b._w) / 2 + LH * .1) send(o, 'home'); }); }
  function clear(b) { return walls.every(function (r) { return b.bounds.min.y > r.y1 + 2 || b.bounds.min.x > r.x1 + 2; }); }

  /* ---- η πτώση: τυχαία κάθε φορά ----
     Κάθε γράμμα φεύγει από τυχαίο σημείο, με τυχαία σειρά και κλίση. Όσο πέφτει πλησιάζει τη στήλη του και ισιώνει, και μπαίνει ίσιο στη θέση του.
     Για κάθε γράμμα δοκιμάζονται μερικές τυχαίες διαδρομές και κρατάμε εκείνη που δεν ακουμπά κανένα άλλο στον αέρα */
  function path(b, T) {
    var r = b._r, G0 = eng.gravity.scale * 277.8, mid = w / 2, half = Q.R[0].w * rows[0].k * .575, lo = Math.max(r + 8, text.x1 + r, mid - half), hi = Math.min(w - r - 8, mid + half), a0 = (Math.random() < .5 ? -1 : 1) * (.5 + Math.random() * 2.6), top = floor - TOP * rows[0].k, D0 = b._ty - b._y0, ps = 0, pa = clamp((top + (b._ty + b._dn - top) * .4 - b._dn - b._y0) / D0, .3, .96);      /* ps, pa: σε ποιο μέρος της πτώσης πλησιάζει τη στήλη του */
    if (b._by) { lo = b._x0; hi = lo + LH * .8; ps = clamp((text.y1 - 60 + b._up - b._y0) / D0, 0, .8); pa = .97; }
    else if (b._slot) { lo = b._tx - LH * .2; hi = b._tx + LH * .2; a0 *= .08; pa = .9; }
    else if (b._v) { lo = Math.min(b._tx, Math.max(r + 8, b._tx - LH * 1.7, mid - half, list && b._v < list.y1 ? list.x1 + r : 0)); hi = Math.min(w - r - 8, b._tx + LH * 1.7, mid + half); if (list && b._v < list.y1 && b._tx - r < list.x1) a0 *= .2; }      /* δίπλα στη λίστα πέφτει σχεδόν όρθιο, για να μην την ακουμπά */
    var x0 = lo + Math.random() * Math.max(0, hi - lo), y = b._y0, v = 4, X = [], Y = [], A = [], n = 0, land = 0, wob = (Math.random() < .5 ? -1 : 1) * (.02 + Math.random() * .03), al = 0;
    while (n < 400) {
      var p = (y - b._y0) / D0, ex = land ? 0 : 1 - slide((p - ps) / (pa - ps)), ea = land ? 0 : 1 - slide(p / pa); if (!al && ex < .02 && ea < .04) al = n; X.push(b._tx + (x0 - b._tx) * ex); Y.push(y); A.push(a0 * ea + (land ? wob * Math.exp(-(n - land) / 7) * Math.sin((n - land) * .5) : 0));
      n++; if (land && v === 0) { if (n - land > 40) break; continue; } v = v * (1 - AIR) + G0; y += v; if (y >= b._ty) { if (!land) land = n; y = b._ty; v = v > 2.4 ? -v * (b._slot ? .12 : .2) : 0; }
    }
    return { b: b, T: T, land: land, t0: Math.round(T / TICK) - land, X: X, Y: Y, A: A, al: al };
  }
  /* πόσο κοντά περνούν δύο γράμματα όσο πέφτουν. Το καθένα μετράει σαν χοντρή γραμμή: ο άξονάς του και το μισό του πλάτος */
  var E = [0, 0, 0, 0], F2 = [0, 0, 0, 0];
  function axis(o, i, e) { var b = o.b, H2 = b._up + b._dn, l = Math.abs(H2 - b._w) / 2, a = o.A[i] + (H2 < b._w ? TAU / 4 : 0), c = Math.cos(a) * l, s = Math.sin(a) * l, m = (b._up - b._dn) / 2, x = o.X[i] + Math.sin(o.A[i]) * m, y = o.Y[i] - Math.cos(o.A[i]) * m; e[0] = x + s; e[1] = y - c; e[2] = x - s; e[3] = y + c; }
  function off(x, y, e) { var u = e[2] - e[0], v = e[3] - e[1], d = u * u + v * v, t = d ? clamp(((x - e[0]) * u + (y - e[1]) * v) / d, 0, 1) : 0; return Math.hypot(x - e[0] - u * t, y - e[1] - v * t); }
  function hid(b, y) { return b._v && (b._slot ? y + b._dn < b._v : y - b._up < b._v); }
  function tangle(o, q) {
    var t, i, j, bad = 0, A = o.b, B = q.b, ra = Math.min(A._w, A._up + A._dn) / 2, rb = Math.min(B._w, B._up + B._dn) / 2, R = ra + rb + LH * .07, far = R + Math.abs(A._up + A._dn - A._w) / 2 + Math.abs(B._up + B._dn - B._w) / 2 + LH * .1, end = Math.max(o.t0 + o.land, q.t0 + q.land);
    for (t = Math.max(o.t0, q.t0); t < end; t += 2) {
      i = Math.min(t - o.t0, o.Y.length - 1); j = Math.min(t - q.t0, q.Y.length - 1); if (i >= o.al && j >= q.al) break;      /* και τα δύο στις στήλες τους */
      if (o.Y[i] + A._dn < 0 || q.Y[j] + B._dn < 0 || hid(A, o.Y[i]) || hid(B, q.Y[j])) continue;      /* δεν φαίνεται ακόμα */
      if (Math.hypot(o.X[i] - q.X[j], o.Y[i] - q.Y[j]) > far) continue; axis(o, i, E); axis(q, j, F2);
      var d = R - Math.min(off(E[0], E[1], F2), off(E[2], E[3], F2), off(F2[0], F2[1], E), off(F2[2], F2[3], E), off((E[0] + E[2]) / 2, (E[1] + E[3]) / 2, F2)); if (d > 0) bad += d;
    }
    return bad;
  }
  /* ποιο πρέπει να έχει μπει πρώτο: όσα είναι από κάτω του, όσα έρχονται από δίπλα από τα λόγια και περνούν πάνω από τη θέση του, και το διπλανό που χώνεται κάτω από την άκρη του (το o κάτω από το χέρι του Y) */
  function waits(b, o) {
    var over = o._tx - o._lf < b._tx + b._rt && o._tx + o._rt > b._tx - b._lf;
    return b._row > o._row && over || b._row === o._row && over && !b._by && b._up + b._dn > o._up + o._dn + LH * .04 || b._row >= o._row && o._by && b._tx > o._tx && b._tx - b._lf < o._x0 + LH * .8 + o._r;
  }
  function plan(max) {
    var left = all.slice(), T = 0, S = [], sum = 0;
    while (left.length) {
      var can = left.filter(function (b) { return left.every(function (o) { return o === b || !waits(b, o); }); }), b = (can.length ? can : left)[(Math.random() * (can.length || left.length)) | 0], best = null, q = 1e12, i, o, z; left.splice(left.indexOf(b), 1);
      for (i = 0; i < 18 && q > 0; i++) { o = path(b, T + (92 + Math.random() * 74) * 15 / all.length + i * 7); z = S.reduce(function (n, u) { return n + tangle(o, u); }, 0); if (z < q) { q = z; best = o; } }
      T = best.T; sum += q; S.push(best); if (sum >= max) return null;      /* δεν θα βγει καλύτερη από αυτήν που έχουμε */
    }
    var first = Math.min.apply(null, S.map(function (o) { return o.t0; })); S.forEach(function (o) { o.t0 -= first; }); S.sum = sum; return S;
  }
  function compose() {
    var t = performance.now(), best = null, n = 0, S, i, k; do { S = plan(best ? best.sum : 1e12); if (S) best = S; n++; } while (best.sum > 0 && n < 60 && performance.now() - t < (calm ? 0 : 20)); tries = n;
    var N = Math.max.apply(null, best.map(function (o) { return o.t0 + o.land; })) + 34; film = []; hits = []; ready = 0; played = false;
    for (i = 0; i < N; i++) { var F = new Float32Array(all.length * 3); best.forEach(function (o) { k = clamp(i - o.t0, 0, o.X.length - 1); var j = o.b._i * 3; F[j] = o.X[k]; F[j + 1] = o.Y[k]; F[j + 2] = o.A[k]; }); film.push(F); }
    best.forEach(function (o) { var b = o.b; b._land = (o.t0 + o.land) * TICK; ready = Math.max(ready, (o.t0 + o.al) * TICK); hits.push({ t: b._land, x: b._tx, y: b._ty + b._dn, n: b._row ? 5 : 9, k: b._row ? .7 : 1 }); b._clr = 0; for (k = 0; b._v && k < o.Y.length; k++) if (o.Y[k] - b._up > b._v - 3) { b._clr = (o.t0 + k) * TICK; break; } });
    soft(6); cut();
  }
  /* λείανση: κάθε θέση γίνεται ο μέσος όρος των γειτονικών της, ώστε να κάθονται μαλακά */
  function soft(r) {
    var K = [], sum = 0, n = film.length, m = film[0].length, out = [], i, j, k, q, F; for (i = -r; i <= r; i++) { K.push(q = Math.exp(-4.5 * i * i / (r * r))); sum += q; }
    for (i = 0; i < n; i++) { F = new Float32Array(m); for (k = -r; k <= r; k++) { var A = film[clamp(i + k, 0, n - 1)]; q = K[k + r] / sum; for (j = 0; j < m; j++) F[j] += A[j] * q; } out.push(F); }
    film = out;
  }
  /* το μοντάζ: κάθε πόντος scroll κουνάει περίπου το ίδιο, χωρίς νεκρά σημεία εκεί που τα γράμματα απλώς ηρεμούν */
  function cut() {
    var n = film.length, c = [0], u = [], i, j, s, A, B, z;
    for (i = 1; i < n; i++) { A = film[i - 1]; B = film[i]; s = 0; for (j = 0; j < B.length; j += 3) s += Math.hypot(B[j] - A[j], B[j + 1] - A[j + 1]) + Math.abs(B[j + 2] - A[j + 2]) * LH * .3; c.push(s); }
    for (i = 1, B = c.slice(); i < n; i++) { for (j = -14, A = 0; j <= 14; j++) A += B[clamp(i + j, 1, n - 1)]; c[i] = c[i - 1] + A / 29; }      /* και ο ρυθμός αλλάζει μαλακά */
    while (n > 9 && c[film.length - 1] - c[n - 2] < 2) n--;      /* το τέλος: από εδώ και κάτω κουνιούνται λιγότερο από 2px όλα μαζί */
    film.length = n; for (z = n - 1; z > 1 && c[n - 1] - c[z - 1] < c[n - 1] * .01;) z--;
    for (i = 0; i < n; i++) u.push(.2 * Math.min(1, i / z) + .8 * c[i] / c[n - 1]); u[n - 1] = 1;
    map = function (s) { var lo = 0, hi = n - 1, m; if (s <= 0) return 0; if (s >= 1) return (n - 1) * TICK; while (hi - lo > 1) { m = (lo + hi) >> 1; if (u[m] <= s) lo = m; else hi = m; } return (lo + (s - u[lo]) / Math.max(1e-6, u[hi] - u[lo])) * TICK; };
  }
  var P = { x: 0, y: 0, a: 0, v: 0, dx: 0, dy: 0, da: 0 };
  function pose(i, t) { var n = film.length - 1, f = clamp(t / TICK, 0, n), k = clamp(f | 0, 0, n - 1), u = f - k, A = film[k], B = film[Math.min(n, k + 1)], j = i * 3; P.x = A[j] + (B[j] - A[j]) * u; P.y = A[j + 1] + (B[j + 1] - A[j + 1]) * u; P.a = A[j + 2] + (B[j + 2] - A[j + 2]) * u; P.dx = B[j] - A[j]; P.dy = B[j + 1] - A[j + 1]; P.da = B[j + 2] - A[j + 2]; P.v = Math.hypot(P.dx, P.dy) / TICK; return P; }
  /* πού πρέπει να πάει η ταινία: στο τέλος της (η φράση γραμμένη)· όσο τα σηκώνει η ροδέλα ή το δάχτυλο, γυρίζει προς τα πίσω */
  function aim() { return map(1 - lift / (h * .74)); }

  /* ---- ζωγραφική ---- */
  function draw(b, t) {
    var still = 1; if (live) { if (b._out) return; b.x = b._x + (b.position.x - b._x) * t; b.y = b._y + (b.position.y - b._y) * t; b.a = b._a + (b.angle - b._a) * t; }
    else { pose(b._i, shown); still = 1 - P.v / .05; var f = Math.min(1, P.v / .4) * amp * LH; b.x = P.x + b._ox; b.y = P.y + b._oy + Math.sin(now0 / 900 + b._f) * f * .02; b.a = P.a + b._oa + Math.sin(now0 / 1300 + b._f * 2) * f / LH * .02; }
    if (b.y < -LH * 1.6) return;
    if (b._v && !b._slot) { var o = Math.max((b.y - b._up - b._v) / (LH * .4), (live ? b._free : shown >= b._clr) ? still : 0); if (o <= .02) return; g.globalAlpha = ease(o); }      /* κάτω από τα λόγια βγαίνει από το σκοτάδι */
    var z = b._k * (1 + b._h * .035); g.save(); g.translate(b.x, b.y - b._h * LH * .02); g.rotate(b.a); g.translate(-b._c.x * z / b._k, -b._c.y * z / b._k); g.scale(z, z); g.lineWidth = Math.max(3, 2.6 / z); g.strokeStyle = BG; g.stroke(b._G.path); g.fillStyle = INK[b._row]; if (DOT && b._G.dot) { if (b._G.stem) g.fill(b._G.stem); g.fillStyle = DOT; g.fill(b._G.dot); } else g.fill(b._G.path); g.restore(); g.globalAlpha = 1;
  }
  function paint(dt, t) {
    var i, b, k = dt / 16.67; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); g.save(); g.beginPath(); g.rect(0, 0, w, floor); g.clip(); g.lineJoin = 'round';
    var late = order.filter(function (b) { return b._slot && (live ? !b._free : shown < b._land); });
    late.sort(function (a, b) { return b._v - a._v; }).forEach(function (b, i) {
      draw(b, t); if (i < late.length - 1 && late[i + 1]._v === b._v) return; var s = g.createLinearGradient(0, b._v - 13, 0, b._v); s.addColorStop(0, '#000'); s.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = s; g.fillRect(0, 0, w, b._v); g.globalCompositeOperation = 'source-over';
    });
    order.forEach(function (b) { if (late.indexOf(b) < 0) draw(b, t); });
    if (sparks.length) { if (!LIGHT) g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (i = 0; i < sparks.length; i++) { var p = sparks[i]; p.t += dt; if (p.t > p.m) { sparks.splice(i--, 1); continue; } p.v += .22 * k; p.x += p.u * k; p.y += p.v * k; p.u *= .985; if (p.y > floor - 1 && p.v > 0) { p.y = floor - 1; p.v *= -.35; } var l = 1 - p.t / p.m; g.globalAlpha = l; g.strokeStyle = l > .7 ? '#fff0c4' : l > .38 ? '#ffb64e' : '#e4551f'; g.lineWidth = p.s; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.u * 1.5, p.y - p.v * 1.5); g.stroke(); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    g.restore();
  }

  /* ---- καρέ ---- */
  /* ελατήριο χωρίς ταλάντωση: ξεκινά μαλακά, φρενάρει μαλακά. T: σε πόσα ms περίπου φτάνει */
  var V = 0; function damp(x, v, to, T, dt) { var o = 2 / T, k = o * dt, e = 1 / (1 + k + .48 * k * k + .235 * k * k * k), d = x - to, t = (v + o * d) * dt; V = (v - o * t) * e; return to + (d + t) * e; }
  function frame(now) {
    raf = 0; if (!seen || D.hidden) { last = 0; return; }
    var dt = last ? Math.min(48, now - last) : 16, busy = false, was = shown, i, b, k, end; last = now; now0 += dt;
    if (live) {
      acc += dt; while (acc >= STEP) { step(); acc -= STEP; } busy = !!drag || !items.every(function (b) { return b.isSleeping; });
      if (drag) drag.up += ((drag.touch ? 26 : 0) - drag.up) * (1 - Math.exp(-dt / 75)); items.forEach(function (b) { if (!b._free && (!b._v || b.position.y - b._up > b._v - 3)) b._free = 1; if (b._mv) busy = true; }); shelves();
    } else {
      goal = aim(); end = (film.length - 1) * TICK; b = Math.min(goal, end);
      if (auto) {      /* παίζει μόνη της. Αν τα σηκώσει ο επισκέπτης στο μεταξύ, από το σημείο που συναντιούνται κάνει κουμάντο εκείνος */
        if (rate < 1) rate += (1 - rate) * Math.min(1, dt / 240); shown = Math.min(shown + dt * rate, Math.max(shown, b)); busy = true;
        if (rate < 0 && shown <= 0) again(); else if (shown >= goal) { auto = false; vel = lift ? rate : 0; }
      }
      else { shown = damp(shown, vel, b, lag, dt); vel = V; if (Math.abs(shown - was) > 2.6 * dt) { vel = shown < was ? -2.6 : 2.6; shown = was + vel * dt; } if (Math.abs(goal - shown) < .6 && Math.abs(vel) < .02) { shown = goal; vel = 0; } else busy = true; }
      if (shown > was) for (i = 0; i < hits.length; i++) if (hits[i].t > was && hits[i].t <= shown) burst(hits[i].x, hits[i].y, hits[i].n, hits[i].k);      /* σπίθες εκεί που ακουμπάνε, μόνο όταν πέφτουν */
      for (i = 0; i < all.length; i++) { b = all[i]; if (!b._ox && !b._oy && !b._oa && !b._sx && !b._sy && !b._sa) continue; b._ox = damp(b._ox, b._sx, 0, back, dt); b._sx = V; b._oy = damp(b._oy, b._sy, 0, back, dt); b._sy = V; b._oa = damp(b._oa, b._sa, 0, back, dt); b._sa = V; if (Math.abs(b._ox) + Math.abs(b._oy) + Math.abs(b._oa) * LH < .3 && Math.abs(b._sx) + Math.abs(b._sy) < .02) b._ox = b._oy = b._oa = b._sx = b._sy = b._sa = 0; busy = true; }
      /* όσα είναι σηκωμένα αιωρούνται λίγο */
      k = !auto && shown < end ? 1 : 0; amp += (k - amp) * Math.min(1, dt / (k ? 900 : 260)); if (!k && amp < .01) amp = 0; if (amp) busy = true;
    }
    for (i = 0; i < all.length; i++) { b = all[i]; k = b === hov || drag && drag.b === b ? 1 : 0; if (b._h === k) continue; b._h += (k - b._h) * (1 - Math.exp(-dt / 70)); if (Math.abs(b._h - k) < .01) b._h = k; busy = true; }
    paint(dt, acc / STEP); if (busy || sparks.length) raf = requestAnimationFrame(frame); else last = 0;
  }
  function wake() { if (!raf && !calm && film.length) raf = requestAnimationFrame(frame); }

  /* ---- χέρι: πιάνεις, πας όπου θέλεις, πετάς. ---- */
  function goLive() {
    live = true; acc = 0; items = []; clearTimeout(idle);
    all.forEach(function (b) {
      var p = pose(b._i, shown), v = p.v, inn = b.y > b._y0 + 6; b._out = !inn; if (inn !== b._in) { M.Composite[inn ? 'add' : 'remove'](eng.world, b); b._in = inn; } if (!inn) return;
      /* αν ακόμα πέφτουν, τα υπόλοιπα συνεχίζουν με τη φόρα τους· αν τα έχει σηκώσει το scroll, μένουν στον αέρα */
      M.Sleeping.set(b, false); M.Body.setPosition(b, { x: b.x, y: b.y }); M.Body.setAngle(b, b.a); M.Body.setVelocity(b, auto ? { x: p.dx, y: p.dy } : { x: 0, y: 0 }); M.Body.setAngularVelocity(b, auto ? p.da : 0);
      b._free = !b._v || shown >= b._clr ? 1 : 0; b._hang = !auto && v > .06; b._g = true; b._mv = 0; b.frictionAir = b._hang ? .05 : AIR; b.collisionFilter.mask = clear(b) ? b._m : b._m ^ 4; b._st = auto && shown < b._land ? 0 : 1; b._hit = b._st === 1; b._ox = b._oy = b._oa = b._sx = b._sy = b._sa = 0; mark(b); items.push(b);
    });
    auto = false;
  }
  /* πίσω στην ταινία: από όπου κι αν είναι, κάθε γράμμα γυρίζει μαλακά στη θέση του */
  function goFilm(T) {
    if (drag) letGo(); live = false; back = T; auto = false;
    all.forEach(function (b) { if (b._out) return; var p = pose(b._i, shown); b._ox = b.position.x - p.x; b._oy = b.position.y - p.y; b._oa = turn(b.angle - p.a); b._sx = b._sy = b._sa = 0; });
  }
  function rest() { clearTimeout(idle); idle = setTimeout(function () { if (!live || drag) return; if (D.hidden || !seen) { rest(); return; } goFilm(420); wake(); }, 20000); }      /* αν τα αφήσεις όπως τα έκανες, μετά από 20 δευτερόλεπτα ξαναγράφουν τη φράση */
  function at(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  function local(b, p) { var c = Math.cos(b.a), s = Math.sin(b.a), x = p.x - b.x, y = p.y - b.y; return { x: x * c + y * s, y: y * c - x * s }; }
  function inside(q, x, y) { for (var i = 0, j = q.length - 1, c = false; i < q.length; j = i++) if (q[i][1] > y !== q[j][1] > y && x < (q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) c = !c; return c; }
  function under(p, touch) {
    var best = null, bd = touch ? LH * .55 : 0, i, k, b, l;
    for (i = order.length - 1; i >= 0; i--) {
      b = order[i]; if (b.x === undefined || live && b._out || b._v && !(live && b._free) && b.y - b._up < b._v - LH * .2) continue; l = local(b, p); for (k = 0; k < b._G.p.length; k++) if (inside(b._G.p[k], (l.x + b._c.x) / b._k, (l.y + b._c.y) / b._k)) return b;
      var d = Math.hypot(p.x - b.x, p.y - b.y); if (d < bd) { bd = d; best = b; }
    }
    return best;
  }
  /* το γράμμα που κρατάς: έρχεται κάτω από το χέρι, στέκεται όρθιο και περνά πάνω από τα άλλα χωρίς να τα σπρώχνει. Μόλις το αφήσεις γίνεται ξανά στερεό */
  function haul() {
    var b = drag.b, c = Math.cos(b.angle), s = Math.sin(b.angle), x = drag.x - (c * drag.qx - s * drag.qy), y = Math.min(drag.y - drag.up - (s * drag.qx + c * drag.qy), floor - b._dn - 1), vx = (x - b.position.x) / 2.6, vy = (y - b.position.y) / 2.6, m = Math.hypot(vx, vy);
    if (m > 80) { vx *= 80 / m; vy *= 80 / m; } M.Sleeping.set(b, false); M.Body.setVelocity(b, { x: vx, y: vy }); M.Body.setAngularVelocity(b, -turn(b.angle) / 5);
  }
  function near(b) { return b._ty !== undefined && Math.abs(b.position.x - b._tx) < Math.max(b._w * .55, LH * .26) && Math.abs(b.position.y - b._ty) < b._k * 60; }
  function shelves() {
    shelf.forEach(function (q) {
      var b = q._of, on = !b._out && b._g && !b._hang && !b._mv && !(drag && drag.b === b) && Math.abs(b.position.x - b._tx) < LH * .06 && (Math.abs(b.position.y - b._ty) < LH * .06 || clock < b._hopT); if (on === !!q.collisionFilter.mask) return;
      if (on) { var up = items.filter(function (o) { return o._row && !o._mv && M.Query.collides(q, [o]).some(function (c) { return c.depth > LH * .03; }); }); if (up.length) { if (up.every(function (o) { return o._g && !(drag && drag.b === o); })) up.forEach(function (o) { send(o, 'home'); }); return; } }      /* όσα έπεσαν πιο χαμηλά όσο έλειπε, ανεβαίνουν στη θέση τους */
      q.collisionFilter.mask = on ? -1 : 0; if (!on) items.forEach(function (o) { M.Sleeping.set(o, false); });
    });
  }
  function letGo() { if (!drag) return; drag.b.collisionFilter.mask = drag.b._m ^ 4; drag = null; cv.classList.remove('hold'); }
  function grab(id, b, p, touch) {
    if (!live) goLive(); if (b._out) return; hov = null; clearTimeout(idle); var l = local(b, p), t = performance.now();
    drag = { b: b, id: id, touch: touch, x: p.x, y: p.y, x0: p.x, y0: p.y, qx: l.x, qy: l.y, up: 0, vx: 0, vy: 0, t: t, t0: t, far: 0, g: b._g }; b._hang = b._hit = false; b._mv = b._st = b._over = b._outs = 0; b.frictionAir = AIR; b.collisionFilter.mask = 0; items.forEach(function (o) { M.Sleeping.set(o, false); });
    order.splice(order.indexOf(b), 1); order.push(b); try { cv.setPointerCapture(id); } catch (x) {} cv.classList.add('hold'); wake();
  }
  function hop(b, was) { b._g = was; b._hopT = clock + 1500; b._st = .4; b._hit = false; M.Body.setVelocity(b, { x: 0, y: -(6 + LH * .03) }); M.Body.setAngularVelocity(b, (Math.random() < .5 ? -1 : 1) * (.02 + Math.random() * .03)); burst(b.position.x, Math.min(floor - 4, b.position.y + b._dn), 11, 1); }
  /* ποντίκι: πιάνει αμέσως. Δάχτυλο: πιάνει αν μείνει λίγο πάνω στο γράμμα ή αν κινηθεί προς τα πλάγια· ένα γρήγορο σύρσιμο πάνω κάτω τα σηκώνει όλα μαζί, ακόμα κι αν ξεκινήσει πάνω σε γράμμα */
  cv.addEventListener('pointerdown', function (e) {
    if (e.button || calm || drag || pend || lift || auto && shown < ready + 60) return; var p = at(e), touch = e.pointerType !== 'mouse', b = under(p, touch); if (!b) return; if (!touch) { grab(e.pointerId, b, p, false); return; }
    pend = { b: b, id: e.pointerId, x: p.x, y: p.y, p: p, t: setTimeout(function () { var o = pend; pend = null; if (o) grab(o.id, o.b, o.p, true); }, 170) };
  });
  cv.addEventListener('mousedown', function (e) { e.preventDefault(); });      /* να μη «μαρκάρει» το κείμενο της σελίδας όποιος σέρνει το ποντίκι δίπλα σε γράμμα */
  cv.addEventListener('touchmove', function (e) { if (drag && e.cancelable) e.preventDefault(); }, { passive: false });
  cv.addEventListener('pointermove', function (e) {
    var p = at(e); if (pend && e.pointerId === pend.id) { pend.p = p; var ax = Math.abs(p.x - pend.x), ay = Math.abs(p.y - pend.y), o = pend; if (ax > 9 && ax > ay * 1.3) { clearTimeout(o.t); pend = null; grab(o.id, o.b, p, true); } else if (ay > 12) { clearTimeout(o.t); pend = null; } return; }
    if (!drag) { if (e.pointerType !== 'mouse') return; var b = !calm && !auto ? under(p) : null; if (b !== hov) { hov = b; cv.classList.toggle('over', !!b); wake(); } return; } if (e.pointerId !== drag.id) return;
    var t = performance.now(), dt = Math.max(4, t - drag.t), k = Math.min(1, dt / 40); drag.vx += ((p.x - drag.x) / dt * 16.67 - drag.vx) * k; drag.vy += ((p.y - drag.y) / dt * 16.67 - drag.vy) * k; drag.far = Math.max(drag.far, Math.hypot(p.x - drag.x0, p.y - drag.y0)); drag.x = p.x; drag.y = p.y; drag.t = t; wake();
  });
  cv.addEventListener('pointerleave', function () { if (hov) { hov = null; cv.classList.remove('over'); wake(); } });
  function drop(e) {
    if (pend && e.pointerId === pend.id) { var o = pend; clearTimeout(o.t); pend = null; if (e.type === 'pointerup') { if (!live) goLive(); if (!o.b._out) { items.forEach(function (q) { M.Sleeping.set(q, false); }); o.b._hang = false; hop(o.b, o.b._g); } rest(); wake(); } return; }      /* γρήγορο άγγιγμα: πηδάει */
    if (!drag || e.pointerId !== drag.id) return; var d = drag, b = d.b, now = performance.now(), tap = d.far < 7 && now - d.t0 < 300 && e.type === 'pointerup', slow = now - d.t > 90; letGo(); rest(); wake();
    if (tap) { hop(b, d.g); return; }
    if (near(b)) { rejoin(b); return; }
    b._g = false; var m = Math.hypot(d.vx, d.vy), X = 24 + LH * .06, f = slow ? 0 : m > X ? X / m : 1; M.Body.setVelocity(b, { x: d.vx * f, y: d.vy * f }); M.Body.setAngularVelocity(b, slow ? 0 : clamp(d.vx * f * .004, -.12, .12)); if (!phone && !clear(b)) send(b, 'out'); else if (meets(b)) send(b, 'up');
  }
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { cv.addEventListener(n, drop); });

  /* ---- ροδέλα και σύρσιμο: σηκώνουν τα γράμματα. Μόλις σταματήσει η κίνηση, χάνουν τη φόρα τους και ξαναπέφτουν ---- */
  function push(d) {
    if (away || calm || !film.length || drag || pend || !d || (d < 0 ? !lift : W.innerHeight + W.pageYOffset < H.scrollHeight - 2)) return;      /* σε πολύ χαμηλό παράθυρο κυλά πρώτα η σελίδα, για να φανεί όλη η φράση */
    lift = clamp(lift + d, 0, h * .74); if (live) goFilm(200); goal = aim(); if (!rain || Math.abs(d) > 5) { clearTimeout(rain); rain = setTimeout(fall, 170); } wake();
  }
  function fall() { rain = 0; if (!lift || !film.length) return; lift = 0; if (!auto) { auto = true; rate = Math.min(vel, 0); vel = 0; } goal = aim(); if (shown < 40) again(); wake(); }
  function again() { compose(); shown = 0; rate = .4; played = true; goal = aim(); }      /* έφυγαν όλα από την οθόνη: την επόμενη φορά πέφτουν αλλιώς */
  W.addEventListener('wheel', function (e) { if (!e.ctrlKey && Math.abs(e.deltaY) > Math.abs(e.deltaX) && hero.contains(e.target)) push(e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? h : 1)); }, { passive: true });
  var ty = null; hero.addEventListener('touchstart', function (e) { ty = e.touches.length === 1 ? e.touches[0].clientY : null; }, { passive: true });
  hero.addEventListener('touchmove', function (e) { if (ty === null || e.touches.length !== 1) return; var y = e.touches[0].clientY; push((ty - y) * 1.6); ty = y; }, { passive: true });

  /* ---- ξεκίνημα, αλλαγή μεγέθους ---- */
  function start() {
    if (!hero.offsetWidth) { stale = true; return; } stale = false;      /* ανοιχτή άλλη σελίδα (assets/bq-pages.js): ετοιμάζεται όταν ανοίξει η αρχική */
    build(); compose(); if (calm) { shown = (film.length - 1) * TICK; paint(0, 0); return; }
    enter();
  }
  /* κάθε φορά που ανοίγει η αρχική πέφτουν, κάθε φορά αλλιώς */
  function enter() { clearTimeout(rain); rain = lift = 0; if (played) compose(); played = auto = true; rate = 1; goal = aim(); shown = -320; vel = amp = 0; wake(); }
  /* η αρχική άνοιξε ξανά */
  function home() { if (!on) return; if (stale || Math.abs(hero.offsetWidth - w) > 2 || Math.abs(hero.offsetHeight - h) > 2) { start(); return; } if (calm) return; letGo(); if (pend) { clearTimeout(pend.t); pend = null; } live = false; hov = null; clearTimeout(idle); all.forEach(function (b) { b._ox = b._oy = b._oa = b._sx = b._sy = b._sa = b._h = 0; }); enter(); }
  W.addEventListener('bq:page', function (e) { away = e.detail !== 'home'; if (!away) fresh = true; });
  W.addEventListener('scroll', function () { if (fresh && !away) { fresh = false; home(); } }, { passive: true });      /* το bq-pages.js στέλνει ένα scroll μόλις η σελίδα πάρει τη θέση της */
  away = !hero.offsetWidth;
  /* η μπάρα διευθύνσεων του κινητού αλλάζει το ύψος του παραθύρου, όχι της πρώτης οθόνης (100svh): τότε δεν ξαναγυρίζεται τίποτα */
  var rs = 0; W.addEventListener('resize', function () { clearTimeout(rs); rs = setTimeout(function () { if (!on) return; if (!hero.offsetWidth) { stale = true; return; } if (Math.abs(hero.offsetWidth - w) < 2 && Math.abs(hero.offsetHeight - h) < 2) wake(); else start(); }, 180); });
  /* άλλη γλώσσα, άλλο μήκος στα λόγια: η φράση ξαναπέφτει στον νέο χώρο της */
  new MutationObserver(function () { if (!on) return; if (hero.offsetWidth) start(); else stale = true; }).observe(H, { attributes: true, attributeFilter: ['lang'] });
  new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen) wake(); }).observe(hero); D.addEventListener('visibilitychange', function () { if (!D.hidden) wake(); });
  function go() { if (on) return; on = true; start(); }
  function begin() { if (D.fonts && D.fonts.ready) { D.fonts.ready.then(go); setTimeout(go, 1600); } else go(); }      /* περιμένει τα γράμματα του κειμένου, για να ξέρει πού τελειώνει */
  type(Q); var alt = H.getAttribute('data-font'), sc;      /* άλλες γραμματοσειρές, μόνο με bardeque.gr/?font=2, 3 ή 4 (assets/bq-fall-fonts.js) */
  if (alt) { sc = D.createElement('script'); sc.src = 'assets/bq-fall-fonts.js?v=1'; sc.onload = function () { var q = (W.BQFallFonts || {})[alt]; if (q) type(q); begin(); }; sc.onerror = begin; D.head.appendChild(sc); } else begin();
  W.addEventListener('pageshow', function (e) { if (e.persisted) wake(); });
  W.BQFall = { again: start, _s: function () { return { shown: Math.round(shown), goal: Math.round(goal), auto: auto, lift: Math.round(lift), end: Math.round((film.length - 1) * TICK), ready: Math.round(ready), tries: tries, live: live, drag: drag ? drag.b._i : -1, raf: !!raf, amp: +amp.toFixed(2), floor: floor, LH: +LH.toFixed(1), w: w, h: h, items: all.map(function (b) { return [Math.round(b.x), Math.round(b.y), +(b.a || 0).toFixed(3)]; }), free: all.filter(function (b) { return live && !b._g; }).length }; },
    _g: function () { return all.map(function (b) { return { d: b._G.d, k: b._k, c: b._c, x: b.x, y: b.y, a: b.a, out: !!b._out, from: b._slot ? 'slot' : b._by ? 'by' : b._v ? 'veil' : 'sky', land: b._land, up: b._up, v: b._v }; }); },
    _at: function (t) { shown = t; amp = 0; paint(0, 0); return { ready: Math.round(ready), end: (film.length - 1) * TICK, LH: Math.round(LH), floor: floor }; } };
})();
