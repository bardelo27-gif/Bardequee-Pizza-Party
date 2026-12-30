/* Bardeque · bq-fall.js: τα γράμματα της πρώτης οθόνης
   1. Μόλις ανοίξει η αρχική, περνούν με τη σειρά οι φράσεις του SAY: «Good Pizza Travels», «Pizza That Moves You», «You Invite We Ignite». Μόλις ανοίξει η σελίδα, τα γράμματα της πρώτης πετάγονται από κάτω, το καθένα από τυχαίο σημείο και γυρισμένο όπως να 'ναι, και γράφουν τη φράση: στον υπολογιστή δεξιά από το «Δες το βίντεο», στη μέση του ύψους, στο κινητό στη μέση.
      Η καθεμία μένει 2 δευτερόλεπτα (PASS), σβήνει εκεί που στέκεται, χωρίς να κουνηθεί (leave), και ανάβει στη θέση της η επόμενη (light). Ζητήθηκε 30/12/2026· ως τότε έπεφταν κάτω από τη σελίδα.
   2. Στο τέλος ανάβει η τελευταία, «Slow Dough Fast Fire», και μένει 3 δευτερόλεπτα (HOLD). Μόνο αυτή πέφτει.
   3. Μετά τα δικά της γράμματα κατεβαίνουν σαν συννεφάκια: αργά, με μικρή σταθερή ταχύτητα (CLOUD), λικνίζονται, ακουμπούν μαλακά και μένουν σκορπισμένα στο πάτωμα. Κάθε φορά αλλιώς.
   Όλες βγαίνουν όταν μπαίνεις στο site ή κάνεις ανανέωση. Όποιος γυρίζει στην αρχική από άλλη σελίδα του site, βλέπει κατευθείαν την τελευταία.
   Από τη στιγμή που βγαίνει η τελευταία φράση, ο επισκέπτης πιάνει όποιο γράμμα θέλει με το ποντίκι ή το δάχτυλο, το πάει όπου θέλει ή το πετάει. Ένα απλό πάτημα το κάνει να πηδήξει.
   Το scroll (ροδέλα, trackpad ή σύρσιμο με το δάχτυλο) τα κουνά: πάνε μαζί με την κίνηση, όσο πιο γρήγορα τόσο πιο δυνατά. Όσο στέκεται η φράση, ταλαντεύονται στη θέση τους, και με δυνατό scroll η φράση σκορπίζει (αν είναι από τις πρώτες, σβήνει και ανάβει η επόμενη).
   Μόλις σταματήσει το scroll, κατεβαίνουν πάλι σιγά σιγά, και όταν κάτσουν η φράση ξαναβγαίνει, μένει 3 δευτερόλεπτα και ξαναπέφτουν.
   Γραμματοσειρά: μόνο μία, η TASA Orbiter, η πιο κοντινή ελεύθερη στη φωτογραφία που έστειλε ο ιδιοκτήτης (26/12/2026). Οι προηγούμενες, που άλλαζαν συνέχεια, είναι στο assets/bq-fall-fonts.js. Δες MANY.
   Χρώμα: ένα για όλα, λίγο διάφανο. Το λέει το assets/fall.css (--h-a, --h-b, --h-see). Με --h-dye:1 γίνονται ξανά παστέλ που ακολουθούν τον ουρανό (assets/bq-sky.js). Δες INKS.
   Το πέταγμα είναι σχεδιασμένη κίνηση (μία διαδρομή για κάθε γράμμα). Η πτώση και το χέρι είναι φυσική: Matter.js (MIT, assets/vendor/matter.min.js).
   Ζωγραφίζεται σε ένα canvas: δεν είναι βίντεο, οπότε παίζει παντού, και σε εξοικονόμηση ενέργειας. Σταματά μόνη της όταν δεν αλλάζει κάτι.
   Με «μείωση κίνησης» δείχνει κατευθείαν την τελευταία φράση, ακίνητη. */
(function () {
  'use strict';
  var W = window, D = document, H = D.documentElement, M = W.Matter, cv = D.getElementById('fall'), hero = cv && cv.parentNode;
  if (!cv || !M || !W.Path2D || H.classList.contains('pz-run')) return;      /* pz-run: η δοκιμή με το παζλ (assets/bq-puzzle.js) */
  var PASS = 2000, HOLD = 3000;      /* πόσο μένει στη μέση καθεμία από τις πρώτες φράσεις, και πόσο η τελευταία, σε χιλιοστά του δευτερολέπτου */
  var OUT = 550, DARK = 250, LIT = 700, SWEEP = 250, QUICK = 1.8;      /* πώς αλλάζουν οι φράσεις: σε πόση ώρα σβήνει κάθε γράμμα, πόσο μένει μόνο το λογότυπο, σε πόση ώρα ανάβει κάθε γράμμα της επόμενης, και πόσο πιο αργά από το πρώτο αριστερά αρχίζει το τελευταίο δεξιά · QUICK: πόσο πιο γρήγορα ανεβαίνουν τα γράμματα της πρώτης, όταν ανοίγει η σελίδα, από της τελευταίας */
  var MANY = false;      /* true: φορτώνουν και οι προηγούμενες γραμματοσειρές, και τα γράμματα αλλάζουν συνέχεια ανάμεσά τους: όσο στέκεται η φράση, κάθε φορά που ξαναβγαίνει, και κάτω στο πάτωμα ένα ένα */
  var CLOUD = .01;      /* πόσο αργά κατεβαίνουν: πόσα ύψη γράμματος σε κάθε καρέ. Με .01 ένα γράμμα θέλει 1,7 δευτερόλεπτα για να κατέβει όσο το ύψος του, περίπου σαν χιόνι. Μικρότερο: πιο αργά */
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, g = cv.getContext('2d'), STEP = 1000 / 240, TICK = 1000 / 60, AIR = .028, DRAG = .05, TAU = Math.PI * 2;      /* STEP: βήμα της φυσικής · TICK: ένα καρέ · AIR, DRAG: πόσο τα φρενάρει ο αέρας, κάτω και όσο αιωρούνται */
  /* GLYPHS: τα γράμματα, 100 μονάδες ύψος, y = 0 στη γραμμή βάσης. d: σχήμα, t: πού είναι η κορυφή, p: τα στερεά που συγκρούονται (στο i μαζί με την τελεία) · Γραμματοσειρά: TASA Orbiter, SIL Open Font License
     SAY: οι φράσεις με τη σειρά που βγαίνουν, η τελευταία μένει. R: οι δύο γραμμές, πρώτα η κάτω. w: πλάτος, t: ύψος, g: κάθε γράμμα και πού αρχίζει. l: πόσο πιο ψηλά πατάει η πάνω
     Και τα δύο τα γράφει το tools/make-letters.py: εκεί αλλάζουν οι φράσεις (PHRASES) */
  var GLYPHS = {"T":{d:"M34.2 0v-82.1h-32.3v-17.9h86.2v17.9h-32.3v82.1h-21.6Z",t:-100.0,p:[[[1.9,-100.0],[1.9,-82.1],[34.2,-75.0],[55.8,-75.0],[88.1,-82.1],[88.1,-100.0]],[[34.2,-80.0],[34.2,0.0],[55.8,0.0],[55.8,-80.0]]]},"r":{d:"M7.7 0v-74.6h20v19.2h-1.6q2-9.5 7.2-14.8 5.1-5.3 16-5.3h5v18.4h-6.1q-10.4 0-14.9 4.7-4.6 4.7-4.6 14v38.4h-21Z",t:-75.5,p:[[[7.7,-74.6],[7.7,0.0],[28.7,0.0],[31.0,-49.2],[31.0,-67.4],[27.7,-74.6]],[[54.3,-75.5],[44.2,-75.2],[28.7,-72.6],[26.0,-69.1],[26.0,-42.2],[30.7,-43.8],[54.3,-57.1]]]},"a":{d:"M30.5 1.8q-12.1 0-18.6-6.1-6.4-6-6.4-15.6 0-6.9 3.2-11.2 3.1-4.4 8.3-7 5.2-2.5 11.2-3.7l30.3-6.3v12.2l-23.5 5.7q-3.8 .9-6 3-2.3 2.1-2.3 5.8 0 4.5 3.1 6.8 3.1 2.3 8 2.3 6.4 0 10.5-3.8 4.1-3.7 4.1-9.8v-23.4q0-5.7-3.1-8.7-3-3-9.1-3-5.7 0-9 2.6-3.4 2.6-3.8 7.8h-20.8q.7-12.2 10-19 9.3-6.8 24.7-6.8 15.8 0 24 7.3 8.1 7.3 8.1 20.5v48.6h-19.5v-17.6l2.4 .9q-1.9 8.8-8.5 13.6-6.6 4.9-17.3 4.9Z",t:-76.4,p:[[[41.3,-76.4],[29.5,-75.2],[21.7,-72.6],[13.8,-67.2],[9.5,-61.4],[7.5,-56.3],[6.6,-50.6],[5.5,-19.9],[7.1,-11.2],[9.9,-6.4],[13.0,-3.3],[16.8,-0.9],[23.0,1.1],[32.2,1.7],[73.4,0.0],[73.4,-50.8],[71.4,-60.3],[66.6,-67.8],[60.7,-72.3],[51.0,-75.6]]]},"v":{d:"M22.5 0l-22-74.6h22l19.8 71.7h-2.3l19.7-71.7h21.4l-21.9 74.6h-36.7Z",t:-74.6,p:[[[0.5,-74.6],[22.5,0.0],[40.8,0.0],[40.8,-8.3],[22.5,-74.6]],[[59.7,-74.6],[38.3,-17.6],[35.8,-9.0],[35.8,0.0],[59.2,0.0],[81.1,-74.6]]]},"e":{d:"M3.9-38.7q0-12 4.9-20.4 5-8.4 13.6-12.9 8.6-4.4 19.4-4.4 10.8 0 19.1 4.3 8.2 4.2 12.8 12.6 4.6 8.4 4.6 20.9v5.8h-61.5v-13.4h43l-2.3 1.8q0-8.4-4.5-12.6-4.5-4.2-11.7-4.2-7.5 0-12 4.4-4.5 4.4-4.5 12.5v11.4q0 9.4 4.9 14.3 4.8 4.9 12.6 4.9 6 0 9.9-2.6 3.8-2.5 5.1-6.7h19.8q-2 11.6-11.2 18.2-9.2 6.6-23.7 6.6-11.7 0-20.3-4.4-8.6-4.3-13.3-12.6-4.7-8.3-4.7-20v-3.5Z",t:-76.4,p:[[[41.8,-76.4],[25.3,-73.3],[18.3,-69.5],[12.5,-64.3],[5.6,-51.5],[4.0,-33.2],[7.2,-18.0],[15.4,-6.9],[28.0,-0.2],[44.6,1.7],[59.2,-1.2],[65.9,-4.8],[71.2,-9.7],[76.7,-21.1],[78.3,-40.6],[75.7,-55.0],[68.2,-66.8],[56.6,-74.0]]]},"l":{d:"M7.7 0v-101.8h21v101.8h-21Z",t:-101.8,p:[[[7.7,-101.8],[7.7,0.0],[28.7,0.0],[28.7,-101.8]]]},"s":{d:"M37 1.8q-11.6 0-18.8-3.6-7.2-3.7-10.5-9.4-3.3-5.8-3.7-12.1h20.5q.5 4.4 3.7 7.6 3.3 3.1 10 3.1 5.3 0 8.3-2.3 3-2.3 3-5.7 0-3.8-2.5-5.5-2.4-1.7-6-2.4l-16-3.1q-8.1-1.6-13.8-6.2-5.7-4.7-5.7-13.9 0-7.6 4.1-13.1 4.1-5.6 11.5-8.6 7.4-3 17.2-3 11.4 0 18.3 3.5 7 3.6 10.2 9.1 3.3 5.5 3.6 11.3h-20.3q-.4-4-3.4-6.8-3.1-2.8-9.4-2.8-5.2 0-8.1 2.3-3 2.2-3 5.3 0 3.5 2.6 5 2.5 1.4 6 2.2l16 3q8.4 1.6 14 6.6 5.7 4.9 5.7 14.3 0 7.9-4.2 13.5-4.2 5.6-11.7 8.6-7.5 3.1-17.6 3.1Z",t:-76.4,p:[[[38.3,-76.4],[26.3,-75.1],[15.5,-70.4],[8.3,-62.9],[5.6,-54.1],[4.0,-23.3],[6.7,-13.1],[10.3,-7.6],[15.9,-3.1],[23.5,0.2],[31.5,1.5],[46.5,1.0],[58.1,-3.0],[67.0,-10.9],[70.4,-20.9],[70.3,-53.5],[66.8,-63.8],[61.8,-69.6],[55.5,-73.4],[47.0,-75.8]]]},G:{d:"M50.4 2.4q-14 0-24.2-5.9-10.2-5.9-15.8-16.7-5.5-10.9-5.5-25.8v-5.3q0-16.6 6.5-28 6.6-11.3 18.1-17.2 11.5-5.9 26.3-5.9 12.8 0 22.1 4 9.2 4 14.8 11.2 5.6 7.2 6.9 17.1h-22.1q-1.3-7-7.6-10.9-6.3-3.9-15.3-3.9-12.7 0-20 8.2-7.3 8.3-7.3 24.1v5.2q0 15.6 7 23.9 6.9 8.4 19.9 8.4 8.2 0 13.7-3 5.5-3 8.2-8.4 2.8-5.4 2.8-12.2v-8.5l12.5 7.9h-38.7v-16.5h47.5v55.8h-18.2v-40.2h5.2q0 13.2-3.7 22.8-3.8 9.5-11.9 14.6-8.1 5.2-21.2 5.2Z",t:-102.4,p:[[[55.8,-102.4],[41.8,-100.9],[29.5,-96.5],[19.2,-89.3],[11.4,-79.3],[6.5,-66.6],[4.9,-54.1],[5.5,-36.5],[9.5,-22.1],[14.6,-13.6],[21.3,-6.8],[29.7,-1.7],[37.3,0.9],[50.4,2.4],[100.2,0.0],[99.6,-70.1],[96.6,-80.7],[90.7,-89.5],[80.8,-96.9],[69.5,-101.0]]]},"o":{d:"M80.7-35.3q0 12-4.9 20.3-4.9 8.3-13.5 12.5-8.7 4.3-20 4.3-11.2 0-19.9-4.3-8.6-4.2-13.5-12.4-5-8.2-5-19.8v-4.1q0-12 5-20.4 4.9-8.4 13.6-12.8 8.7-4.4 19.8-4.4 11.3 0 20 4.4 8.6 4.3 13.5 12.6 4.9 8.2 4.9 20v4.1ZM25.3-35.3q0 10.8 4.8 15.5 4.8 4.7 12.2 4.7 7.4 0 12.3-4.7 4.8-4.7 4.8-14.9v-4.1q0-10.7-4.9-15.8-4.9-5-12.2-5-7.4 0-12.2 5-4.8 4.9-4.8 15.2v4.1Z",t:-76.4,p:[[[42.3,-76.4],[27.0,-73.9],[14.8,-66.6],[6.7,-54.8],[3.9,-38.8],[5.6,-22.3],[8.9,-14.9],[13.6,-8.8],[25.4,-1.2],[42.3,1.8],[57.8,-0.6],[70.0,-7.7],[78.0,-19.4],[80.7,-35.3],[79.0,-51.9],[75.8,-59.4],[71.1,-65.6],[65.1,-70.5],[57.8,-74.0]]]},d:{d:"M3.9-39.7q0-11.8 4.5-20 4.5-8.1 12-12.4 7.4-4.3 16.4-4.3 7.5 0 13.4 2.8 5.9 2.7 9.6 8 3.6 5.3 4 12.7l-3.7-3.5v-45.4h21v101.8h-20v-18.2l2.7-3.5q-1.2 11-8.8 17.2-7.7 6.3-18.8 6.3-9 0-16.3-4.3-7.3-4.2-11.6-12.4-4.4-8.3-4.4-20.1v-4.7ZM42.3-59.6q-7.5 0-12.3 5.1-4.7 5.1-4.7 14.8v4.7q0 9.8 4.8 14.8 4.8 5.1 12.3 5.1 7.7 0 12.7-5.1 5-5 5-14.4v-5.4q0-6.3-2.4-10.6-2.4-4.4-6.4-6.7-4-2.3-9-2.3Z",t:-101.8,p:[[[60.1,-101.8],[15.7,-68.8],[10.0,-62.3],[6.4,-55.3],[4.4,-47.1],[3.9,-39.7],[4.4,-27.5],[6.4,-19.3],[9.0,-13.6],[13.3,-7.7],[18.7,-3.2],[25.0,-0.1],[30.4,1.3],[36.2,1.8],[81.1,0.0],[81.1,-101.8]]]},"P":{d:"M8.6 0v-100h44.7q17.2 0 26.9 8.6 9.6 8.5 9.6 22.6v1.5q0 9.7-4.5 16.8-4.4 7.2-12.7 11.2-8.3 3.9-19.9 3.9h-22.5v35.4h-21.6ZM30.2-52.4h21.5q7.8 0 12-3.6 4.2-3.6 4.2-10.7v-1.5q0-7.1-4.6-11-4.5-3.8-13.4-3.8h-19.7v30.6Z",t:-100.0,p:[[[8.6,-100.0],[8.6,0.0],[30.2,0.0],[79.9,-44.1],[83.7,-48.2],[87.3,-54.2],[89.0,-59.7],[89.8,-67.3],[89.2,-75.5],[86.5,-83.4],[81.7,-90.0],[74.9,-95.2],[68.6,-97.9],[64.0,-99.0],[56.1,-99.9]]]},"i":{d:"M7.7 0v-74.6h21v74.6h-21ZM6.9-85v-19.3h22.6v19.3h-22.6Z",t:-104.3,p:[[[6.9,-104.3],[7.7,0.0],[28.7,0.0],[29.5,-104.3]]]},"z":{d:"M5.3-16.6l51.2-55.4l5.3 13.7h-56.5v-16.3h62.4v16.5l-51.2 55.5l-5.6-13.7h57.7v16.3h-63.3v-16.6Z",t:-74.6,p:[[[5.3,-74.6],[5.3,-58.3],[25.2,-38.2],[45.3,-26.5],[48.6,-29.9],[67.7,-58.1],[67.7,-74.6]],[[28.6,-41.9],[5.3,-16.6],[5.3,0.0],[68.6,0.0],[68.6,-16.3],[44.4,-32.8]]]},"M":{d:"M8.6 0v-100h36.5l27.3 93.5h-8.7l27.3-93.5h35.6v100h-21.2l.7-97.1h2.1l-28.4 97.1h-25.3l-28.3-97.1h2.1l.7 97.1h-20.4Z",t:-100.0,p:[[[8.6,-100.0],[8.6,0.0],[126.6,0.0],[126.6,-100.0]]]},"Y":{d:"M37.4 0v-50.2l5.4 18.2l-43-68h24.8l29.5 50.6h-11.4l29.6-50.6h24l-42.7 68l5.4-18.2v50.2h-21.6Z",t:-100.0,p:[[[72.3,-100.0],[46.2,-65.2],[43.4,-60.5],[59.7,-32.3],[96.3,-100.0]],[[-0.2,-100.0],[37.4,0.0],[59.0,0.0],[59.9,-42.0],[49.2,-60.4],[24.6,-100.0]]]},"u":{d:"M76.4-74.6v74.6h-20v-15.8h1.6q-2.6 8.3-8.9 12.9-6.2 4.7-15.8 4.7-7.2 0-13.2-2.9-6-2.9-9.5-9-3.5-6.2-3.5-16v-48.5h21v45q0 7.6 3.7 11 3.6 3.5 9.4 3.5 6.7 0 10.4-4.4 3.8-4.4 3.8-13.2v-41.9h21Z",t:-74.6,p:[[[55.4,-74.6],[42.7,-26.7],[41.0,-15.5],[45.0,-0.5],[76.4,0.0],[76.4,-74.6]],[[7.1,-74.6],[7.2,-22.9],[8.3,-15.9],[10.6,-10.1],[13.2,-6.4],[16.4,-3.4],[20.1,-1.1],[25.3,0.8],[31.0,1.7],[36.4,1.6],[42.1,0.6],[47.0,-1.5],[49.5,-3.1],[46.1,-15.8],[28.1,-74.6]]]},"h":{d:"M7.7 0v-101.8h21v43h-1.7q2.6-8.2 8.8-12.9 6.2-4.7 15.4-4.7 7.2 0 13.2 3.1 6 3.1 9.6 9.4 3.6 6.2 3.6 15.8v48.1h-21.1v-44.8q0-7.2-3.6-11-3.7-3.8-9.5-3.8-7 0-10.8 4.8-3.9 4.7-3.9 13.1v41.7h-21Z",t:-101.8,p:[[[7.7,-101.8],[7.7,0.0],[28.7,0.0],[36.5,-44.5],[37.1,-54.1],[36.8,-72.4],[28.7,-101.8]],[[51.2,-76.4],[45.4,-75.9],[40.3,-74.3],[35.8,-71.7],[32.1,-68.2],[32.1,-54.2],[56.5,0.0],[77.6,0.0],[77.6,-49.7],[76.0,-59.4],[74.6,-62.9],[72.0,-66.8],[66.3,-72.2],[59.2,-75.3]]]},t:{d:"M39 0q-9.6 0-14.7-2.4-5.2-2.3-7.2-6.8-2-4.5-2-10.8v-72.5l21.1-3.5v72.1q0 5.2 1.7 6.8 1.8 1.5 7.3 1.5h7.5v15.6h-13.7ZM1.7-59.1v-15.5h51.9v15.5h-51.9Z",t:-96.0,p:[[[36.2,-96.0],[15.1,-92.5],[1.7,-74.6],[1.7,-59.1],[15.1,-52.6],[38.1,-52.7],[53.6,-59.1],[53.6,-74.6]],[[15.1,-57.6],[15.2,-18.0],[16.0,-12.4],[17.9,-7.8],[21.9,-3.7],[28.2,-1.0],[36.0,-0.1],[52.7,0.0],[52.7,-15.6],[36.2,-57.6]]]},"W":{d:"M87.9-100l21.6 97.1h-2.2l19.2-97.1h21l-21.8 100h-34.9l-18.4-82.9h2.9l-18.3 82.9h-34.6l-21.9-100h21.6l19.9 97.1h-2.3l21.6-97.1h26.6Z",t:-100.0,p:[[[0.5,-100.0],[22.4,0.0],[125.7,0.0],[147.5,-100.0]]]},"I":{d:"M8.6 0v-100h21.6v100h-21.6Z",t:-100.0,p:[[[8.6,-100.0],[8.6,0.0],[30.2,0.0],[30.2,-100.0]]]},g:{d:"M40.7 26.4q-33.3 0-35.6-23h21.3q.6 3.9 4.2 6.1 3.5 2.2 10.6 2.2h2.7q8.6 0 12.4-3.5 3.8-3.5 3.8-10.9v-18l3.5-4.5q-1.2 10.1-8.3 16-7.1 5.8-18.8 5.8-9.1 0-16.5-4-7.4-3.9-11.7-11.5-4.4-7.6-4.4-18.6v-3.5q0-11.4 4.5-19.3 4.5-7.9 12-12 7.4-4.1 16.6-4.1 11.2 0 18.7 5.9 7.5 6 8.1 16.4l-2.7-3.7v-16.8h20v71.5q0 15.5-9.7 22.5-9.7 7-27.9 7h-2.8ZM42.5-18.4q7.7 0 12.6-4.9 5-4.9 5-13.9v-4.1q0-6-2.4-10.2-2.3-4.2-6.3-6.4-4-2.1-9-2.1-7.5 0-12.3 4.8-4.8 4.9-4.8 14.2v3.5q0 9.4 4.8 14.2 4.9 4.9 12.4 4.9Z",t:-76.4,p:[[[37.0,-76.4],[26.9,-75.0],[17.9,-70.8],[10.8,-64.0],[6.4,-56.1],[4.4,-48.2],[3.9,-41.0],[5.7,7.1],[10.1,16.2],[15.1,20.6],[21.9,23.8],[35.4,26.2],[46.5,26.3],[57.2,25.2],[66.0,22.4],[73.0,18.1],[76.8,13.8],[80.0,6.3],[81.1,-3.1],[81.1,-74.6]]]},"n":{d:"M7.7 0v-74.6h20v15.8h-1.6q3-8.2 9.3-12.9 6.4-4.7 15.6-4.7 7.3 0 13.3 3.1 6.1 3.1 9.7 9.4 3.6 6.2 3.6 15.8v48.1h-21.1v-44.8q0-7.2-3.6-11-3.7-3.8-9.5-3.8-7 0-10.8 4.8-3.9 4.7-3.9 13.1v41.7h-21Z",t:-76.4,p:[[[51.0,-76.4],[42.5,-75.2],[38.8,-73.8],[34.9,-71.3],[38.3,-58.8],[56.5,0.0],[77.6,0.0],[77.6,-49.7],[76.0,-59.4],[74.6,-62.9],[72.0,-66.8],[66.3,-72.2],[59.1,-75.3]],[[7.7,-74.6],[7.7,0.0],[28.7,0.0],[41.6,-48.1],[43.4,-59.0],[39.4,-74.0],[27.7,-74.6]]]},"F":{d:"M8.6 0v-100h69.1v17.9h-47.5v23.4h46.2v17.6h-46.2v41.1h-21.6Z",t:-100.0,p:[[[15.4,-100.0],[31.2,-41.1],[76.4,-41.1],[77.7,-82.1],[77.7,-100.0]],[[8.6,-100.0],[8.6,0.0],[30.2,0.0],[36.2,-41.7],[20.6,-100.0]]]},"S":{d:"M47.3 2.4q-14.8 0-24.1-4.6-9.3-4.6-13.8-12.1-4.4-7.5-4.9-16.2h22.3q.5 4.3 3 8.1 2.4 3.7 7.1 6 4.7 2.3 11.9 2.3 8.8 0 13.8-3.8 5-3.8 5-9.5 0-5.6-3.7-8.3-3.8-2.6-9.4-3.9l-21.9-4.6q-7.5-1.6-13.3-4.8-5.9-3.2-9.2-8.5-3.4-5.3-3.4-13.2 0-9.6 5.2-16.7 5.2-7.1 14.6-11 9.4-4 22.1-4 14.3 0 23.2 4.5 8.9 4.5 13.2 11.7 4.4 7.1 4.8 15h-21.9q-.3-3.9-2.6-7.2-2.2-3.3-6.6-5.4-4.5-2.1-11.5-2.1-8.7 0-13.4 3.5-4.8 3.5-4.8 8.9 0 4.9 3.5 7.2 3.5 2.3 9.2 3.6l22 4.6q7.5 1.6 13.5 5 6 3.4 9.4 9.1 3.5 5.6 3.5 14 0 10-5.3 17.2-5.3 7.3-14.9 11.2-9.6 4-22.6 4Z",t:-102.4,p:[[[48.6,-102.4],[33.1,-100.6],[19.4,-94.6],[10.3,-85.0],[6.7,-72.3],[4.5,-30.5],[8.1,-16.9],[14.0,-8.6],[21.7,-3.0],[31.9,0.8],[42.5,2.2],[61.3,1.0],[75.8,-4.6],[86.4,-15.3],[90.0,-28.4],[89.8,-71.2],[85.7,-85.0],[79.6,-92.7],[70.3,-98.6],[61.6,-101.2]]]},w:{d:"M75.7-74.6l17.2 71.7h-2.3l14.6-71.7h20.8l-16.9 74.6h-33l-16-65.8h7l-16 65.8h-33l-16.8-74.6h21.5l14.6 71.7h-2.3l17.2-71.7h23.4Z",t:-74.6,p:[[[1.3,-74.6],[18.1,0.0],[109.1,0.0],[126.0,-74.6]]]},"D":{d:"M97.5-48.4q0 16.2-6.9 26.9-6.9 10.8-18.7 16.1-11.8 5.4-26.4 5.4h-36.9v-100h36.9q14.7 0 26.5 5.3 11.8 5.3 18.6 15.9 6.9 10.6 6.9 26.6v3.8ZM30-17.4h14.7q9.4 0 16.3-3.5 6.9-3.5 10.6-10.3 3.7-6.8 3.7-16.6v-3.8q0-10.2-3.8-17-3.8-6.9-10.7-10.4-6.8-3.6-16.1-3.6h-14.7v65.2Z",t:-100.0,p:[[[8.6,-100.0],[8.6,0.0],[47.9,-0.0],[57.2,-0.9],[63.7,-2.4],[71.9,-5.4],[82.5,-12.1],[88.2,-18.0],[92.7,-25.2],[95.8,-33.6],[97.3,-43.1],[97.3,-57.4],[95.8,-66.9],[92.7,-75.1],[86.9,-83.8],[82.5,-88.1],[75.8,-92.8],[68.0,-96.3],[59.5,-98.7],[47.9,-100.0]]]}};
  var SAY = [
      {R:[{w:479.1,t:101.8,g:[["T",-1.9],["r",76.6],["a",130.1],["v",209.0],["e",289.8],["l",371.8],["s",408.6]]},{w:710.4,t:104.3,g:[["G",-4.9],["o",98.2],["o",180.4],["d",262.6],["P",377.1],["i",467.0],["z",499.2],["z",568.5],["a",637.0]]}],"l":117.8},
      {R:[{w:714.1,t:100.0,g:[["M",-8.6],["o",123.7],["v",204.7],["e",282.7],["s",363.0],["Y",475.7],["o",555.3],["u",637.7]]},{w:659.2,t:104.3,g:[["P",-8.6],["i",81.4],["z",113.6],["z",182.8],["a",251.3],["T",364.9],["h",450.6],["a",531.0],["t",605.6]]}],"l":116.0},
      {R:[{w:621.8,t:104.3,g:[["W",-0.5],["e",141.1],["I",252.8],["g",288.8],["n",374.9],["i",457.0],["t",490.8],["e",543.5]]},{w:640.5,t:104.3,g:[["Y",0.2],["o",81.0],["u",164.7],["I",274.5],["n",311.6],["v",393.0],["i",473.2],["t",508.2],["e",562.2]]}],"l":120.3},
      {R:[{w:556.5,t:104.3,g:[["F",-8.6],["a",68.8],["s",148.0],["t",221.2],["F",308.2],["i",390.6],["r",425.7],["e",478.2]]},{w:768.9,t:102.4,g:[["S",-4.5],["l",84.2],["o",115.0],["w",193.9],["D",353.3],["o",450.3],["u",529.7],["g",608.2],["h",691.3]]}],"l":121.3}
  ];
  SAY.forEach(function (q) { q.G = GLYPHS; });
  var Q = null, UP = 1, LINE = 0, TOP = 0, nth = 0;      /* Q: η φράση που βγαίνει τώρα · nth: ποια είναι στη σειρά */
  function last() { return nth === SAY.length - 1; }
  var INK = [], BG = '', DOT = '', LIGHT = false, SHADE = [[], []], CUT = false, DYE = false;      /* τα χρώματα τα λέει το assets/fall.css (--h-…): INK κάτω και πάνω γραμμή, BG φόντο, DOT οι τελείες, SHADE αποχρώσεις μέσα σε κάθε γράμμα (--h-shade, και --h-shade-b αν η κάτω γραμμή έχει δικές της), CUT γύρω του φαίνεται το φόντο, DYE αλλάζουν χρώμα μαζί με τον ουρανό */
  var w = 0, h = 0, dpr = 1, floor = 0, LH = 0, phone = false, rows = [], walls = [], base = [], aim = [], solids = [], E = {}, low = false, owe = false;      /* walls: ως πού φτάνουν τα λόγια τώρα · base: με κλειστή λίστα · aim: εκεί που πάνε όσο ανοίγει ή κλείνει · low: η λίστα άνοιξε πάνω στη θέση της φράσης */
  var eng = null, all = [], items = [], order = [], sparks = [], queue = [], clock = 0, lastHit = 0;      /* all: όλα τα γράμματα · items: όσα έχουν αφεθεί στη φυσική · queue: όσα περιμένουν να πέσουν */
  var mode = '', lit = false, film = [], shown = 0, end = 0, hold = 0, owed = false;      /* mode: up βγαίνει η φράση (lit: ανάβει στη θέση της, αλλιώς πετάγεται από κάτω) · on μένει · off σβήνει · down πέφτουν και μένουν κάτω */
  var raf = 0, then = 0, acc = 0, seen = true, on = false, away = false, fresh = false, stale = false, drag = null, pend = null, hov = null;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function slide(t) { t = clamp(t, 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); }
  function turn(a) { return a - Math.round(a / TAU) * TAU; }      /* η γωνία από −180 έως 180 μοίρες */
  function some(a, b) { return a + Math.random() * (b - a); }
  function side() { return Math.random() < .5 ? -1 : 1; }
  /* ---- γραμματοσειρές. SETS: όσες έχουν φορτώσει, πρώτη η Q · cur: με ποια βγαίνει η φράση · DECK: η σειρά, ανακατεμένη, για να μην ξαναβγαίνει η ίδια πριν περάσουν όλες ---- */
  var SETS = [], MORE = [], cur = null, DECK = [], lead = null, FLIP = 400;      /* FLIP: πόσο κρατάει το γύρισμα ενός γράμματος */
  /* up: η πάνω γραμμή παίρνει το ίδιο πλάτος με την κάτω · line: πόσο πιο ψηλά πατάει · top: το ύψος όλης της φράσης */
  function type(q) {
    if (q.top) return q; q.up = q.R[0].w / q.R[1].w; q.line = q.l || q.R[0].t + 22; q.top = q.line + q.R[1].t * q.up; Object.keys(q.G).forEach(function (k) { var o = q.G[k]; if (o.path) return; o.path = new Path2D(o.d); o.beads = beads(o); });
    var i = q.G.i, j = i.d.lastIndexOf('M'); if (j > 0) { i.stem = new Path2D(i.d.slice(0, j)); i.dot = new Path2D(i.d.slice(j)); } if (q.G['.']) q.G['.'].dot = q.G['.'].path; return q;
  }
  function first(q) { Q = type(q); UP = q.up; LINE = q.line; TOP = q.top; SETS = last() ? [q].concat(MORE) : [q]; cur = q; }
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
    var c = getComputedStyle(H), v = function (n) { return c.getPropertyValue(n).trim(); }, m; INK = [v('--h-b') || '#f6ecd6', v('--h-a') || '#f6ecd6']; BG = v('--h-bg') || '#0b0a08'; DOT = v('--h-dot'); CUT = v('--h-cut') === '1'; DYE = v('--h-dye') === '1'; SHADE = [v('--h-shade-b') || v('--h-shade'), v('--h-shade')].map(function (s) { return s.split(',').map(function (q) { return q.trim(); }).filter(Boolean); });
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
    var r = hero.getBoundingClientRect(), cta = hero.querySelector('.hero-cta'), tx = hero.querySelector('.hero-in > p'), ls = hero.querySelector('.hf-links');
    if (!tx.offsetHeight) tx = hero.querySelector('h1'); if (ls && !ls.offsetHeight) ls = null; E = { cta: cta, tx: tx, ls: ls };
    w = r.width; h = r.height; phone = w <= 760; floor = phone ? topOf(cta) : h; dpr = Math.min(2, W.devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);      /* το πάτωμα: το κάτω μέρος της οθόνης, στο κινητό πάνω από το κουμπί */
    walls = edges(); base = copy(walls); aim = base; low = owe = false; hero.classList.remove('hl-tight');
    if (ls && !phone) ls.style.setProperty('--hl-w', Math.round(walls[0].x1 - 24 - ls.getBoundingClientRect().left + r.left) + 'px');      /* ό,τι ανοίγει δεν βγαίνει πιο δεξιά από τα κουμπιά */
    place();
  }
  function place() {      /* κάθε φράση έχει άλλο μήκος, άρα και άλλο μέγεθος. Μετρά με κλειστή λίστα */
    var best = null, k, edge = Math.min(120, hero.querySelector('.hero-in').offsetLeft), left = phone ? 10 : edge, drop = Math.max(40, Math.min(h * .12, (floor - base[0].y1) * .34)), aside = !phone && (h > w * 1.15 || h < 480);      /* drop: το λιγότερο που αφήνει από κάτω · aside: σε όρθιο tablet και πλαγιαστό κινητό μπορεί να πάει και λίγο δεξιά */
    /* κινητό με ανοιχτή την ειδοποίηση για τα cookies (track.js): η φράση χωράει ολόκληρη από πάνω της. Αν δεν μένει αρκετός χώρος, περνά από πίσω όπως πριν */
    var lim = floor - drop, nt = phone && D.getElementById('bqc'); if (nt && nt.offsetHeight && nt.offsetTop - 8 - base[0].y1 >= 100) lim = Math.min(lim, nt.offsetTop - 8);
    for (k = 3.4; k > .3; k -= .01) {
      var pw = Q.R[0].w * k, ph = TOP * k, x = (w - pw) / 2, y = (h - ph) / 2; if (x < left) continue;
      var lo = base.reduce(function (v, q) { return x < q.x1 ? Math.max(v, q.y1) : v; }, y), far = base.reduce(function (v, q) { return y < q.y1 ? Math.max(v, q.x1) : v; }, x);
      [[x, lo], [far, y]].forEach(function (p, i) { if (i && !aside || p[1] + ph > lim || p[0] + pw > w - left + 1) return; var s = Math.pow(k, .7) * Math.max(.05, 1 - 2.9 * Math.max(0, (p[1] + ph / 2) / h - .5) - 1.7 * (p[0] - x) / w); if (!best || s > best.s) best = { s: s, k: k, x: p[0], y: p[1] }; });
    }
    if (!best) { k = Math.min((w - 2 * left) / Q.R[0].w, Math.max(30, floor - base[0].y1) * .7 / TOP); best = { k: k, x: (w - Q.R[0].w * k) / 2, y: floor - TOP * k * 1.3 }; }
    if (!phone && h >= 480) {
      var x0 = base[0].x1 + 8, x1 = w - edge * .72, kr = Math.min((x1 - x0) / Q.R[0].w, h * .5 / TOP);      /* στα στενά παράθυρα δεξιά θα έβγαινε πολύ μικρή: μένει η άλλη θέση */
      if (kr > best.k * .7) best = { k: kr, x: x0 + (x1 - x0 - Q.R[0].w * kr) / 2, y: (h - TOP * kr) / 2 };
    }
    k = best.k; LH = k * 100; rows = [{ k: k, x: best.x, y: best.y + TOP * k }, { k: k * UP, x: best.x, y: best.y + (TOP - LINE) * k }];      /* y: πού πατάει κάθε γραμμή */
  }

  /* αποχρώσεις μέσα στο γράμμα: το φως μένει από πάνω όσο κι αν γυρίσει. o: το σχήμα του, a: η γωνία του, C: τα χρώματα από πάνω προς τα κάτω */
  function shade(o, a, C) {
    var x = o.c.x / o.k, y = o.c.y / o.k, r = o.r / o.k * .92, s = Math.sin(a) * r, c = Math.cos(a) * r, q = g.createLinearGradient(x - s, y - c, x + s, y + c), n = C.length - 1;
    C.forEach(function (k, i) { q.addColorStop(i / n, k); }); return q;
  }
  /* ---- χρώματα των γραμμάτων που ακολουθούν τον ουρανό: μόνο με --h-dye:1 στο assets/fall.css, όπως ήταν ως τις 26/12/2026 με --h-see:.4. Μία σειρά για κάθε ουρανό του assets/bq-sky.js, με την ίδια σειρά: απόχρωση στην αρχή της φράσης, στο τέλος της, και ένταση.
     Απόχρωση σε μοίρες: 178 μέντα, 204 πετρόλ, 250 γαλάζιο, 290 λεβάντα, 330 μωβ, 368 ροζ, 390 κοραλί. Από το ένα στο άλλο περνούν μόνο από γαλάζιο, λεβάντα και ροζ, ποτέ από λαδί ή καφέ.
     Πόσο ανοιχτά βγαίνουν το λέει το TONE: στη φράση, και κάτω στο πάτωμα. Πιο ψηλά γίνονται πιο απαλά, αλλά ξεχωρίζουν λιγότερο από τον ουρανό.
     Στην οθόνη φαίνονται πολύ πιο απαλά από όσο λένε οι αριθμοί, γιατί είναι διάφανα (--h-see στο assets/fall.css). Με μικρότερη ένταση, από πίσω ο ουρανός τα κάνει γκρίζα ---- */
  var INKS = [
    [368, 390, .125],      /* γαλάζιο */
    [178, 204, .098],      /* λεβάντα */
    [250, 282, .115],      /* ροζ */
    [290, 330, .115],      /* ροδακινί */
    [238, 196, .103],      /* βανίλια */
    [382, 356, .125]       /* μέντα */
  ], TONE = [.685, .660], inked = 0, dye = false;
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
    var lf = 1e9, rt = -1e9, bt = -1e9, P = G.p.map(function (q) { var v = q.map(function (a) { lf = Math.min(lf, a[0] * k); rt = Math.max(rt, a[0] * k); bt = Math.max(bt, a[1] * k); return { x: a[0] * k, y: a[1] * k }; }); M.Vertices.clockwiseSort(v); return M.Body.create({ position: M.Vertices.centre(v), vertices: v }); });
    if (b) { M.Body.setAngle(b, 0); M.Body.setVelocity(b, { x: 0, y: 0 }); M.Body.setAngularVelocity(b, 0); M.Body.setPosition(b, { x: 0, y: 0 }); M.Body.setParts(b, P); } else b = M.Body.create({ parts: P, restitution: .15, friction: .3, frictionStatic: .5, frictionAir: AIR, slop: .3, sleepThreshold: 38 });
    b._c = { x: b.position.x, y: b.position.y }; b._k = k; b._G = G; b._up = b._c.y - G.t * k; b._dn = -b._c.y; b._bt = bt - b._c.y; b._lf = b._c.x - lf; b._rt = rt - b._c.x; b._w = b._lf + b._rt; b._r = Math.max(b._w, b._up + b._dn) * .55; return b;      /* _up, _dn, _lf, _rt: από το κέντρο βάρους ως την κορυφή, τη βάση, την αριστερή και τη δεξιά άκρη · _bt: ως εκεί που φτάνει κάτω, και η ουρά του g */
  }
  function body(G, k) {
    var b = mould(null, G, k); b._h = b._over = b._kick = 0; b._z = b._al = 1; b._mv = 0; b._in = b._hang = false; b._i = all.length; b._m = b.collisionFilter.mask; b._sw = { x: 0, y: 0, a: 0, u: 0, v: 0, w: 0 }; b._q = Q; b._fl = b._was = null; b._late = some(-.6, .6); b._lift = 0; b._tc = b._dr = b._va = b._st = 0; b._cw = some(2500, 4200); b._cp = some(0, TAU); b._sq = 0; deal(b); return b;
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
    measure(); paints(); dye = DYE && CUT && !!W.BQSky; scene();
  }
  function scene() {
    clearTimeout(hold); clearTimeout(wave); clearTimeout(chat); all = []; items = []; order = []; sparks = []; queue = []; drag = hov = null; clock = acc = lastHit = 0; owed = false; mode = '';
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
     Αν στέκεται η τελευταία φράση εκεί που ανοίγει, πέφτει αμέσως, και ξαναβγαίνει μόλις κλείσει. Από τις πρώτες, σβήνει, και η επόμενη ανάβει μόλις κλείσει ---- */
  function covered() { var top = rows[0].y - TOP * rows[0].k; return aim !== base && aim.some(function (q) { return q.x1 > rows[0].x - 6 && q.y1 > top + 6; }); }
  function list(p) {
    if (!on || stale || !rows.length || !eng) return; var was = low, foot = botOf(E.ls); aim = p ? edges(p) : base; low = covered();
    if (phone && p) { aim[0].y1 = Math.max(base[0].y1, Math.min(aim[0].y1, floor - LH * 1.9)); }
    hero.classList.toggle('hl-tight', low && (calm || phone && foot + 10 > aim[0].y1));
    if (calm) { walls = copy(aim); return; }
    if (low && !was) owe = mode === 'on' || mode === 'up' || mode === 'off'; if (low && mode === 'on') { clearTimeout(hold); done(); } if (!low && was && owe) { owe = false; shook = 71; quiet = 4700; }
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
    clearTimeout(hold); clearTimeout(wave); clearTimeout(chat); queue = []; letGo(); owed = lit = false; mode = 'up'; rest(false); hero.classList.remove('hf-fall'); if (last() && !hero.hasAttribute('data-pass')) pass(SAY.length - 1); var t = performance.now(), best = null, n = 0, S;
    items.forEach(function (b) { M.Composite.remove(eng.world, b); }); items = []; all.forEach(function (b) { b._in = b._hang = false; b._mv = 0; b._z = b._al = 1; b._sx = b.x; b._sy = b.y; b._sa = turn(b.a || 0); });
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
    mode = 'on'; wave = setTimeout(change, 1000); hold = setTimeout(done, low ? 0 : (last() ? HOLD : PASS) - (lit ? 200 : 14 * TICK / (last() ? 1 : QUICK)));      /* στα τελευταία 14 καρέ του πετάγματος, και λίγο πριν ανάψει τελείως, η φράση ήδη διαβάζεται */
    all.forEach(function (b) {
      b.x = b._tx; b.y = b._ty; b.a = 0; b._z = b._al = 1; b._in = b._hang = true; b._mv = b._over = 0; items.push(b); M.Composite.add(eng.world, b);
      M.Sleeping.set(b, false); M.Body.setPosition(b, { x: b.x, y: b.y }); M.Body.setAngle(b, 0); M.Body.setVelocity(b, { x: 0, y: 0 }); M.Body.setAngularVelocity(b, 0); b.collisionFilter.mask = b._m; M.Sleeping.set(b, true); mark(b);
    });
  }
  function done() { if (last()) fall(); else leave(); }
  /* ---- οι πρώτες φράσεις: η καθεμία σβήνει εκεί που στέκεται, χωρίς να κουνηθεί, λάμπει για μια στιγμή μόνο του το λογότυπο μέσα στον κύκλο (assets/fall.css, seal-1), και ανάβει στη θέση της η επόμενη. Και τα δύο από αριστερά προς τα δεξιά, σαν να περνά ένα φως.
     Αν η λίστα ανοίξει πάνω τους (low), σβήνουν πιο γρήγορα, και η επόμενη περιμένει στο σκοτάδι ώσπου να κλείσει ---- */
  function say(i) { nth = Math.min(i, SAY.length - 1); first(SAY[nth]); place(); scene(); }
  function leave() { if (mode !== 'on' || last()) return; if (D.hidden || !seen) { owed = true; return; } clearTimeout(hold); clearTimeout(wave); mode = 'off'; shown = 0; end = OUT + SWEEP; pass(nth + 1, 400); wake(); }
  function light() { low = covered(); lit = true; mode = 'up'; film = []; shown = -DARK; end = LIT + SWEEP; glow(); wake(); }
  /* πόσο φαίνεται κάθε γράμμα αυτή τη στιγμή (_al, από 0 ως 1) */
  function glow() {
    var x = rows[0].x, wd = Q.R[0].w * rows[0].k, off = mode === 'off';
    all.forEach(function (b) { var u = clamp((shown - SWEEP * (b._tx - x) / wd) / (off ? OUT : LIT), 0, 1); u *= u * (3 - 2 * u); b._al = off ? 1 - u : u; if (!off) { b.x = b._tx; b.y = b._ty; b.a = 0; b._z = 1; } });
  }
  /* ---- 3. κατεβαίνουν σαν συννεφάκια: ξεκολλάνε ένα ένα και το καθένα πάει σιγά σιγά προς ένα τυχαίο σημείο, μοιρασμένα σε όλο το πάτωμα ---- */
  function roof(b) { return Math.max(0, b.position.y - b._r - (phone ? walls[0].y1 : 6)) * DRAG * 1.1 + 2.5; }      /* πόσο γρήγορα μπορεί να ανέβει χωρίς να βγει από πάνω: αλλιώς θα αργούσε να ξαναφανεί */
  function pace() { return CLOUD * LH * (low ? 3.4 : 1); }      /* pixel ανά καρέ. low: η λίστα άνοιξε πάνω τους, οπότε κάνουν χώρο πιο γρήγορα */
  function fall() {
    if (mode !== 'on') return; if (D.hidden || !seen) { owed = true; return; } mode = 'down'; hero.classList.add('hf-fall'); clearTimeout(wave); play();
    var L = walls.reduce(function (v, q) { return q.y1 > rows[1].y ? Math.max(v, q.x1 - Math.max(0, floor - q.y1 - LH) * .8) : v; }, 0), V = pace(), late = low ? .3 : 1;      /* L: από πού αρχίζει το πάτωμα που φτάνουν, δίπλα και λίγο κάτω από τη λίστα */
    queue = all.filter(function (b) { return b._hang; }); var n = queue.length, rest = queue.slice(), i, to, b;
    queue.forEach(function (b) {
      b._T = Math.max(20, floor - b._dn - b._ty) / V + 16; b._o = b._tx + some(-2.4, 2.4) * LH; b._t = clock + (b._row ? some(350, 1500) : some(0, 1000)) * late;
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
    if (b._al <= 0 || b.y - b._r * 1.3 > floor || b.y < -b._r * 1.3) return; var o = look(b), f = b._fl, u = f && f.on ? clamp(f.t / FLIP, 0, 1) : 0, x = b.x, y = b.y, e = 1, z = o.k * b._z * (1 + b._h * .035), c = z / o.k;
    if (u) { e = Math.max(.03, Math.abs(Math.cos(Math.PI * u))); y -= Math.sin(Math.PI * u) * LH * .07; if (b._was && b._was.x !== undefined) { x += b._was.x * (1 - slide(u)); y += b._was.y * (1 - slide(u)); } }      /* u: πόσο έχει γυρίσει · e: πόσο φαίνεται το πλάτος του */
    g.save(); g.globalAlpha = b._al; g.translate(x, y - b._h * LH * .02); if (b._sq) { var j = 1 - b._sq, q = .075 * Math.sin(Math.PI * Math.sqrt(j)) * (1 - j); g.translate(0, (b.bounds.max.y - b.position.y) * q); g.scale(1 + q * .7, 1 - q); } g.rotate(b.a); g.scale(e, 1); g.translate(-o.c.x * c, -o.c.y * c); g.scale(z, z); g.lineWidth = Math.max(3, 2.6 / z); if (CUT) g.globalCompositeOperation = 'destination-out'; else g.strokeStyle = BG; g.stroke(o.G.path); g.globalCompositeOperation = 'source-over'; g.fillStyle = dye && b._ink ? shade(o, b.a, b._ink) : SHADE[b._row].length > 1 ? shade(o, b.a, SHADE[b._row]) : INK[b._row];
    if (DOT && o.G.dot) { if (o.G.stem) g.fill(o.G.stem); g.fillStyle = DOT; g.fill(o.G.dot); } else g.fill(o.G.path); g.restore();
  }
  function paint(dt, t) {
    var i, k = dt / 16.67; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); g.save(); g.lineJoin = 'round'; g.beginPath(); g.rect(0, 0, w, floor); g.clip(); order.forEach(function (b) { draw(b, t); });
    if (sparks.length) { if (!LIGHT) g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (i = 0; i < sparks.length; i++) { var p = sparks[i]; p.t += dt; if (p.t > p.m) { sparks.splice(i--, 1); continue; } p.v += .22 * k; p.x += p.u * k; p.y += p.v * k; p.u *= .985; if (p.y > floor - 1 && p.v > 0) { p.y = floor - 1; p.v *= -.35; } var l = 1 - p.t / p.m; g.globalAlpha = l; g.strokeStyle = LIGHT ? l > .5 ? '#fff' : '#ffeadb' : l > .7 ? '#fff0c4' : l > .38 ? '#ffb64e' : '#e4551f'; g.lineWidth = p.s; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.u * 1.5, p.y - p.v * 1.5); g.stroke(); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    g.restore();
  }

  /* ---- το λογότυπο μέσα στον κύκλο ασπρίζει σταδιακά (assets/fall.css, .hf-seal). data-pass: πόσες φράσεις πέρασαν και έσβησαν · hf-fall: πέφτει η τελευταία · hf-rest: έπεσαν όλα, κάτασπρο. Όταν ξαναβγαίνει η φράση, γυρίζει στο τρίτο βήμα.
     Σε κάθε βήμα φουντώνει και η φωτιά του κύκλου (event «bq:pass», assets/bq-light.js). ms: σε πόση ώρα, για να πέσει μαζί με τη λάμψη του λογότυπου.
     Δεν περιμένει να ακινητοποιηθούν τελείως, που θέλει πολλά δευτερόλεπτα: ξεκινά όσο προσγειώνονται τα δύο τελευταία, και μέχρι να ασπρίσει έχουν ακουμπήσει κι αυτά. still: πόση ώρα ισχύει αυτό ---- */
  var still = 0, rested = false;
  function pass(n, ms) { hero.setAttribute('data-pass', n); W.dispatchEvent(new CustomEvent('bq:pass', { detail: ms })); }
  function rest(yes) { still = 0; if (rested !== yes) { rested = yes; hero.classList.toggle('hf-rest', yes); if (yes) W.dispatchEvent(new CustomEvent('bq:pass')); } }
  function landed(dt) {
    if (rested || mode !== 'down' || queue.length || drag || shook > 70) return;      /* shook: μετά από scroll η φράση ξαναβγαίνει, οπότε δεν ανάβει */
    var air = all.length - items.length; items.forEach(function (b) { if (b._hang || b._mv || !b.isSleeping && M.Body.getSpeed(b) > LH * .003) air++; }); still = air < 3 ? still + dt : 0; if (still > 160) rest(true);
  }

  /* ---- καρέ ---- */
  function frame(now) {
    raf = 0; if (!seen || D.hidden) { then = 0; return; }
    var gone = then ? Math.min(120, now - then) : 16, dt = Math.min(48, gone), busy = roll(dt);      /* dt: για τη φυσική, ποτέ πολύ μεγάλο βήμα · gone: όσο πέρασε στ' αλήθεια, για να σβήνουν και να ανάβουν οι φράσεις στην ώρα τους και σε αργό κινητό */
    busy = slip(dt) || busy; busy = flips(dt) || busy; tint(now); then = now;
    if (mode === 'off') { shown += gone * (low ? 2.5 : 1); glow(); busy = true; if (shown >= end) { say(nth + 1); light(); } }
    else if (mode === 'up' && lit) { shown = Math.max(-DARK, shown + gone * (low ? -2.5 : 1)); glow(); if (!low || shown > -DARK) busy = true; if (shown >= end) stay(); }
    else if (mode === 'up') { shown += dt * (low ? 2.5 : last() ? 1 : QUICK); fly(); busy = true; if (shown >= end) stay(); }
    else if (items.length || queue.length) {
      acc += dt; while (acc >= STEP) { step(); acc -= STEP; } busy = busy || !!drag || queue.length > 0 || items.some(function (b) { return !b.isSleeping || b._mv; });
      if (drag) drag.up += ((drag.touch ? 26 : 0) - drag.up) * (1 - Math.exp(-dt / 75));
    }
    landed(dt);
    all.forEach(function (b) { if (b._sq) { b._sq = Math.max(0, b._sq - dt / 620); busy = true; } var k = b === hov || drag && drag.b === b ? 1 : 0; if (b._h === k) return; b._h += (k - b._h) * (1 - Math.exp(-dt / 70)); if (Math.abs(b._h - k) < .01) b._h = k; busy = true; });
    paint(dt, busy ? acc / STEP : 1); if (busy || sparks.length) { if (!raf) raf = requestAnimationFrame(frame); } else { then = 0; if (mode === 'down' && shook <= 70) rest(true); if (dye) { clearTimeout(idle); idle = setTimeout(wake, 75); } }      /* ακίνητα, αλλά το χρώμα τους αλλάζει: αρκούν 12 καρέ το δευτερόλεπτο */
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
  function hop(b) { free(b); another(b); rouse(); M.Body.setVelocity(b, { x: some(-1.5, 1.5), y: -Math.min(6 + LH * .035, roof(b)) }); M.Body.setAngularVelocity(b, side() * some(.02, .06)); burst(b.position.x, Math.min(floor - 4, b.position.y + b._dn), 11, 1); }
  /* ποντίκι: πιάνει αμέσως. Δάχτυλο: πιάνει αν μείνει λίγο πάνω στο γράμμα ή αν κινηθεί προς τα πλάγια· ένα γρήγορο σύρσιμο προς τα πάνω τα ξαναπετάει όλα μαζί, ακόμα κι αν ξεκινήσει πάνω σε γράμμα */
  cv.addEventListener('pointerdown', function (e) {
    if (e.button || calm || drag || pend || mode === 'up' || !mode || !last()) return; var p = at(e), touch = e.pointerType !== 'mouse', b = under(p, touch); if (!b) return; if (!touch) { grab(e.pointerId, b, p, false); return; }
    pend = { b: b, id: e.pointerId, x: p.x, y: p.y, p: p, t: setTimeout(function () { var o = pend; pend = null; if (o && mode !== 'up') grab(o.id, o.b, o.p, true); }, 170) };
  });
  cv.addEventListener('mousedown', function (e) { e.preventDefault(); });      /* να μη «μαρκάρει» το κείμενο της σελίδας όποιος σέρνει το ποντίκι δίπλα σε γράμμα */
  cv.addEventListener('touchmove', function (e) { if (drag && e.cancelable) e.preventDefault(); }, { passive: false });
  cv.addEventListener('pointermove', function (e) {
    var p = at(e); if (pend && e.pointerId === pend.id) { pend.p = p; var ax = Math.abs(p.x - pend.x), ay = Math.abs(p.y - pend.y), o = pend; if (ax > 9 && ax > ay * 1.3) { clearTimeout(o.t); pend = null; if (mode !== 'up') grab(o.id, o.b, p, true); } else if (ay > 12) { clearTimeout(o.t); pend = null; } return; }
    if (!drag) { if (e.pointerType !== 'mouse') return; var b = !calm && mode !== 'up' && last() ? under(p) : null; if (b !== hov) { hov = b; cv.classList.toggle('over', !!b); wake(); } return; } if (e.pointerId !== drag.id) return;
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
    if (mode === 'on' && last()) { clearTimeout(hold); hold = setTimeout(fall, HOLD * .8); }      /* όσο κουνάς τη φράση, δεν πέφτει */
    wake();
  }
  function roll(dt) {
    var k = 1 - Math.exp(-dt / 42), f = TICK / dt, m, busy = false; vx = dx * k * f; vy = dy * k * f; dx -= dx * k; dy -= dy * k; if (Math.abs(dx) + Math.abs(dy) < .4) dx = dy = 0; m = Math.hypot(vx, vy); quiet += dt;
    if (m > .5) W.dispatchEvent(new CustomEvent('bq:gust', { detail: m }));
    all.forEach(function (b) { if (!b._in || b._hang) busy = sway(b, m, dt) || busy; else if (m > .5 && !b._mv && !(drag && drag.b === b)) { carry(b, m, dt); if (m > 3 && Math.random() < dt / 1500) another(b); } });
    if (mode === 'on' && m > 6 && shook > SNAP * (phone ? .5 : 1)) {
      if (!last()) { leave(); return true; }
      clearTimeout(hold); clearTimeout(wave); owed = false; mode = 'down'; hero.classList.add('hf-fall'); play(); queue = []; all.forEach(function (b) { if (b._hang) { b._hang = false; M.Sleeping.set(b, false); land(b, M.Body.getVelocity(b)); } }); return true;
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
    first(SAY[nth]); build(); if (calm) { paint(0, 1); return; } toss(true);
  }
  /* η αρχική άνοιξε ξανά: βγαίνει κατευθείαν η τελευταία φράση */
  function home() { if (!on) return; if (stale || Math.abs(hero.offsetWidth - w) > 2 || Math.abs(hero.offsetHeight - h) > 2) { start(); return; } if (calm) return; if (pend) { clearTimeout(pend.t); pend = null; } hov = null; sparks = []; all.forEach(function (b) { b._h = 0; }); if (aim !== base) { aim = base; walls = copy(base); low = owe = false; hero.classList.remove('hl-tight'); solid(); } if (Q !== SAY[nth]) say(nth); toss(true); }
  function quit() { clearTimeout(hold); clearTimeout(wave); clearTimeout(chat); owed = false; dx = dy = shook = 0; if (mode) nth = SAY.length - 1; }
  W.addEventListener('bq:page', function (e) { away = e.detail !== 'home'; if (away) quit(); else fresh = true; });
  W.addEventListener('bq:list', function (e) { hero.classList.toggle('hl-open', !!e.detail); });      /* ανοιχτή λίστα: στο κινητό το λευκό λογότυπο χαμηλώνει, γιατί τα λόγια φτάνουν ως εκεί */
  W.addEventListener('scroll', function () { if (fresh && !away) { fresh = false; home(); } }, { passive: true });      /* το bq-pages.js στέλνει ένα scroll μόλις η σελίδα πάρει τη θέση της */
  away = !hero.offsetWidth; W.addEventListener('bq:list', function (e) { list(e.detail); });
  /* η μπάρα διευθύνσεων του κινητού αλλάζει το ύψος του παραθύρου, όχι της πρώτης οθόνης (100svh): τότε δεν ξαναγυρίζεται τίποτα */
  var rs = 0; W.addEventListener('resize', function () { clearTimeout(rs); rs = setTimeout(function () { if (!on) return; if (!hero.offsetWidth) { stale = true; return; } if (Math.abs(hero.offsetWidth - w) < 2 && Math.abs(hero.offsetHeight - h) < 2) wake(); else start(); }, 180); });
  /* άλλη γλώσσα, άλλο μήκος στα λόγια: η φράση ξαναβγαίνει στον νέο χώρο της */
  new MutationObserver(function () { if (!on) return; if (hero.offsetWidth) start(); else stale = true; }).observe(H, { attributes: true, attributeFilter: ['lang'] });
  function back() { if (owed && seen && !D.hidden) { owed = false; hold = setTimeout(done, 700); } wake(); }      /* αν τα 3 δευτερόλεπτα τελείωσαν ενώ έβλεπε άλλη καρτέλα, πέφτουν μόλις γυρίσει */
  new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen) back(); }).observe(hero); D.addEventListener('visibilitychange', function () { if (!D.hidden) back(); });
  function go() { if (on) return; on = true; start(); }
  function begin() { if (D.fonts && D.fonts.ready) { D.fonts.ready.then(go); setTimeout(go, 1600); } else go(); }      /* περιμένει τα γράμματα του κειμένου, για να ξέρει πού τελειώνει */
  /* όλες οι φράσεις βγαίνουν όταν μπαίνεις στο site ή κάνεις ανανέωση, όχι κάθε φορά που γυρίζεις από το μενού ή τις φωτογραφίες */
  var came = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0] || {}).type, fresher = false;      /* fresher: μόλις μπήκε και η σελίδα τον πήγε μόνη της στη γλώσσα του (index.html, στην αρχή) */
  try { fresher = !!sessionStorage.getItem('bq-all'); sessionStorage.removeItem('bq-all'); } catch (e) {}
  if (calm || !fresher && (came === 'back_forward' || came !== 'reload' && D.referrer.indexOf(location.origin + '/') === 0)) nth = SAY.length - 1;
  first(SAY[nth]); var alt = +H.getAttribute('data-font'), sc = D.createElement('script'); sc.src = 'assets/bq-fall-fonts.js?v=5'; sc.async = true;      /* bardeque.gr/?font=1 ως 9 δείχνει μία από τις προηγούμενες γραμματοσειρές */
  sc.onload = function () { var F = W.BQFallFonts || {}, k = Object.keys(F); if (alt) { if (F[alt]) { SAY = [F[alt]]; nth = 0; first(SAY[0]); } begin(); return; } MORE = k.map(function (n) { return F[n]; }); if (last()) SETS = SETS.concat(MORE); lead = MORE[0]; if (mode === 'on') { clearTimeout(wave); wave = setTimeout(change, 500); } else play(); };
  sc.onerror = function () { if (alt) begin(); }; if (alt || MANY && !calm) D.head.appendChild(sc); if (!alt) begin();
  W.addEventListener('pageshow', function (e) { if (e.persisted) wake(); });
  W.BQFall = { again: start, _s: function () { return { fonts: all.map(function (b) { return SETS.indexOf(b._q) + 1; }).join(''), sets: SETS.length, mode: mode, lit: lit, at: nth, al: all.map(function (b) { return +b._al.toFixed(2); }), shown: Math.round(shown), end: Math.round(end), sum: film.sum || 0, wait: queue.length, inn: items.length, after: all.map(function (b) { return b._after ? b._after._i + '>' + b._i : ''; }).filter(Boolean).join(' '), awake: items.filter(function (b) { return !b.isSleeping || b._mv; }).length, over: items.filter(function (b) { return !phone && !clear(b, 14); }).length, drag: drag ? drag.b._i : -1, raf: !!raf, floor: floor, LH: +LH.toFixed(1), w: w, h: h, walls: walls, low: low, top: rows[1] ? Math.round(rows[0].y - TOP * rows[0].k) : 0, base: rows[0] ? Math.round(rows[0].y) : 0, items: all.map(function (b) { return [Math.round(b.x), Math.round(b.y), +(b.a || 0).toFixed(3)]; }) }; },
    _g: function () { return all.map(function (b) { return { d: b._G.d, k: b._k, c: b._c, x: b.x, y: b.y, a: b.a, up: b._up, out: false }; }); },
    _at: function (t) { shown = t; if (mode === 'off' || lit) glow(); else fly(); paint(0, 1); }, _run: function (ms) { while (ms > 0) { step(); ms -= STEP; } paint(0, 1); }, _on: function (i) { if (mode === 'up') stay(); clearTimeout(hold); clearTimeout(wave); if (SETS[i]) all.forEach(function (b) { b._fl = null; dress(b, SETS[i]); }); inked = 0; tint(1e9); inked = 0; all.forEach(function (b) { b._fl = null; }); paint(0, 1); }, _mute: function () { SETS = [Q]; clearTimeout(wave); clearTimeout(chat); }, _fall: function () { clearTimeout(hold); done(); }, _say: function (i) { say(i); toss(true); }, _light: function (i) { say(i); light(); } };
})();
