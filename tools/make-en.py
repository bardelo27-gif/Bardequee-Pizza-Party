#!/usr/bin/env python3
"""Φτιάχνει την αγγλική σελίδα en/index.html από την index.html, για να τη βρίσκει το Google στα αγγλικά.
   Τρέξ' το ξανά όποτε αλλάζουν κείμενα ή ενότητες στην αρχική:  python3 tools/make-en.py
   Η σελίδα δεν έχει φόρμα κράτησης: τα κουμπιά οδηγούν στην κανονική φόρμα, στα αγγλικά (/?lang=en#book).
   Χρειάζεται: node και pip install beautifulsoup4"""
import json, os, re, subprocess
from bs4 import BeautifulSoup
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()

# 1. οι μεταφράσεις, όπως ακριβώς είναι στην index.html
js = r'''
const s=require('fs').readFileSync(0,'utf8');let I18N_EN={},DESC_EN={};
function obj(i){let d=0,q=null;for(let k=i;k<s.length;k++){const c=s[k];if(q){if(c==='\\')k++;else if(c===q)q=null;continue}if(c==='"'||c==="'"||c==='`')q=c;else if(c==='{')d++;else if(c==='}'&&!--d)return s.slice(i,k+1)}}
const g=(m,t)=>{let i=-1;while((i=s.indexOf(m,i+1))>-1)Object.assign(t,eval('('+obj(s.indexOf('{',i+m.length-1))+')'))};
g('const I18N_EN = {',I18N_EN);g('Object.assign(I18N_EN,',I18N_EN);g('Object.assign(I18N_EN, ',I18N_EN);g('const DESC_EN = {',DESC_EN);
process.stdout.write(JSON.stringify({t:I18N_EN,d:DESC_EN}));'''
R = json.loads(subprocess.run(['node', '-e', js], input=src, capture_output=True, text=True, check=True).stdout)
T = R['t']

# 2. ποιες ενότητες
soup = BeautifulSoup(src, 'html.parser')
K = {q: soup.select_one(q) for q in ('#nav', '#top', '#how', '.moments', '#story', '#corporate', '#faq', 'footer.foot', '#fDock')}      # όλες εκτός από την κράτηση· κάθε μία ανοίγει σαν δική της σελίδα (assets/bq-pages.js)
assert all(K.values()), 'λείπει ενότητα από την index.html'
keep = list(K.values())
missing = set()
for el in keep:
    for x in el.select('[data-i18n]'):
        k = x['data-i18n']
        if k in T: x.clear(); x.append(BeautifulSoup(T[k], 'html.parser'))
        elif re.search('[α-ωάέήίόύώ]', x.get_text()): missing.add(k)
        del x['data-i18n']
nav, hero, dock = K['#nav'], K['#top'], K['#fDock']
BOOK = './?lang=en#book'
hero.select_one('#heroAvail').replace_with(BeautifulSoup('<div class="hero-avail"><p class="ha-h">Good dough. Real fire. Great people.</p></div>', 'html.parser')); # το πάτωμα όπου πέφτουν τα γράμματα
play = hero.select_one('#heroPlay')
play.replace_with(BeautifulSoup('<a class="lnk" href="gallery.html">See our events</a>', 'html.parser'))
nav.select_one('#langBtn').replace_with(BeautifulSoup('<a class="lang-btn" id="toEl" href="./" hreflang="el" lang="el"><span>ΕΛ</span></a>', 'html.parser'))
h = K['#corporate'].select_one('#corpHold'); h.decompose() if h else None
f = K['footer.foot']; m = f.select_one('#fMail'); m.string = 'info@bardeque.gr'; m['href'] = 'mailto:info@bardeque.gr'
w = f.select_one('#fWa'); w.string = 'WhatsApp · +30 697 229 5910'; w['href'] = 'https://wa.me/306972295910'; dock.select_one('#waFloat')['href'] = 'https://wa.me/306972295910'
for x in dock.select('[data-tip-en]'): x['data-tip'] = x['data-tip-en']
ALT = {'Ο φούρνος': 'The Bardeque oven with a live fire, set up at a garden event', 'Η πρώτη': 'The very first pizza I ever baked', 'Ο σεφ της Bardeque ψ': 'The Bardeque chef baking on a villa terrace',
       'Ο σεφ της Bardeque μ': 'The Bardeque chef holding a pizza on a rooftop, with the Acropolis behind', 'Πίτσες της': 'Bardeque pizzas on a garden table', 'Πίτσα Pistachio': 'Pistachio pizza in front of the oven', 'Πίτσα πάνω': 'Pizza on the peel, ready for the oven', 'Πίτσα ': 'Neapolitan pizza '}
for el in keep:
    for x in [el] + el.select('[alt],[aria-label]'):
        for a in ('alt', 'aria-label'):
            v = x.get(a)
            if v and re.search('[α-ωά-ώ]', v):
                x[a] = next((e + (v[len(g):] if g == 'Πίτσα ' else '') for g, e in ALT.items() if v.startswith(g)), {'Γρήγορη πλοήγηση': 'Quick links', 'Σελίδες': 'Pages', 'Επικοινωνία': 'Contact', 'Στιγμές από τα events της Bardeque': 'Moments from Bardeque events', 'Ζύμη και σάλτσα, live': 'Dough and sauce, live'}.get(v, 'Bardeque'))
    for a in el.select('a[href]'):
        u = a['href']
        if u == '#book': a['href'] = BOOK
        elif u.startswith('#'): a['href'] = 'en/' + u          # με <base href="../"> οι σύνδεσμοι μέσα στη σελίδα θέλουν το όνομά της
        elif u.startswith('/contact'): a['href'] = u[1:]
nav.insert_after(BeautifulSoup("<script>if(document.documentElement.getAttribute('data-page')!=='home')document.getElementById('nav').classList.add('solid')</script>", 'html.parser')); keep.insert(1, nav.find_next_sibling('script'))
body = '\n'.join(str(k) for k in keep)
faq = [{'@type': 'Question', 'name': d.summary.get_text(), 'acceptedAnswer': {'@type': 'Answer', 'text': d.p.get_text()}} for d in K['#faq'].select('details')]
ld = json.dumps({'@context': 'https://schema.org', '@type': 'FAQPage', 'inLanguage': 'en', 'mainEntity': faq}, ensure_ascii=False)
v = lambda n: re.search(re.escape(n) + r'\?v=\d+', src).group(0)
page = f'''<!DOCTYPE html>
<!-- Φτιάχνεται από το tools/make-en.py · μη γράφεις εδώ με το χέρι -->
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="color-scheme" content="dark"/>
<style>html{{background:#0b0a08}}</style>
<base href="../"/>
<meta content="width=device-width,initial-scale=1,viewport-fit=cover" name="viewport"/>
<title>Pizza catering in Athens, baked live at your venue | Bardeque</title>
<meta name="description" content="Bardeque brings the oven to your place and bakes Neapolitan pizza and Pinsa Romana live, for private parties and corporate events across Attica, Greece. Book in 3 steps."/>
<meta name="theme-color" content="#0b0a08"/>
<meta name="robots" content="index,follow,max-image-preview:large"/>
<link rel="canonical" href="https://bardeque.gr/en/"/>
<link rel="alternate" hreflang="el" href="https://bardeque.gr/"/>
<link rel="alternate" hreflang="en" href="https://bardeque.gr/en/"/>
<link rel="alternate" hreflang="x-default" href="https://bardeque.gr/"/>
<meta property="og:type" content="website"/>
<meta property="og:locale" content="en_US"/>
<meta property="og:site_name" content="Bardeque · The Moving Pizza Co."/>
<meta property="og:title" content="Bardeque · Pizza catering &amp; live cooking in Athens"/>
<meta property="og:description" content="We bring the oven to your place and bake Neapolitan pizza and Pinsa Romana in front of your guests."/>
<meta property="og:url" content="https://bardeque.gr/en/"/>
<meta property="og:image" content="https://bardeque.gr/assets/og-bardeque-2.jpg"/>
<meta property="og:image:width" content="1200"/><meta property="og:image:height" content="630"/>
<meta name="twitter:card" content="summary_large_image"/>
<link rel="icon" href="favicon.ico?v=4" sizes="any"/>
<link rel="apple-touch-icon" sizes="180x180" href="apple-touch-icon.png?v=4"/>
<link rel="preload" as="font" type="font/woff2" href="assets/fonts/bq/bardeque-display.woff2" crossorigin/>
<link rel="preload" as="font" type="font/woff2" href="assets/fonts/bq/bardeque-text.woff2" crossorigin/>
<script>/* ποια σελίδα δείχνουμε, πριν ζωγραφιστεί οτιδήποτε (assets/bq-pages.js) */
(function(d,h){{d.setAttribute('data-page',/^(how|story|corporate|faq)$/.test(h)?h:'home')}})(document.documentElement,location.hash.slice(1))</script>
<link rel="stylesheet" href="{v('assets/react-bits.css')}"/>
<link rel="stylesheet" href="{v('assets/bq.css')}"/>
<link rel="stylesheet" href="{v('assets/home.css')}"/>
<link rel="stylesheet" href="{v('assets/fall.css')}"/>
<script>document.documentElement.classList.add("rb-wait");setTimeout(function(){{document.documentElement.classList.remove("rb-wait")}},2500);
try{{if(!matchMedia('(prefers-reduced-motion: reduce)').matches){{document.documentElement.classList.add('hero-intro','fall-run');setTimeout(function(){{document.documentElement.classList.remove('hero-intro')}},3800)}}}}catch(e){{}}</script>
<script type="application/ld+json">{ld}</script>
<script type="speculationrules">{{"prefetch":[{{"where":{{"href_matches":["/","/index.html","/menu.html","/gallery.html"]}},"eagerness":"moderate"}}]}}</script>
</head>
<body>
<a class="skip" href="{BOOK}">Skip to booking</a>
{body}
<script src="{v('assets/bq-pages.js')}"></script>
<script>
(function(){{var $=function(i){{return document.getElementById(i)}},n=$('nav');
addEventListener('scroll',function(){{n.classList.toggle('solid',(window.BQPages&&BQPages.now()!=='home')||scrollY>40+(window.bqRun||0))}},{{passive:true}});
$('yr').textContent=new Date().getFullYear();
$('toEl').addEventListener('click',function(){{try{{localStorage.setItem('bq-lang','el')}}catch(e){{}}}});
document.querySelectorAll('a[href="{BOOK}"],a[href="gallery.html"],a[href="menu.html"]').forEach(function(a){{a.addEventListener('click',function(){{try{{localStorage.setItem('bq-lang','en')}}catch(e){{}}}})}});
var c=$('storyClip'),b=$('storyMore');b.addEventListener('click',function(){{var o=c.classList.toggle('open');b.setAttribute('aria-expanded',o);b.textContent=o?'Show less':'Read the full story'}});
document.addEventListener('DOMContentLoaded',function(){{document.querySelectorAll('.m-video video').forEach(function(v){{new IntersectionObserver(function(e){{if(e[0].isIntersecting){{if(!v.src)v.src=v.dataset.src;BQV.play(v)}}else BQV.pause(v)}},{{threshold:.2}}).observe(v)}})}});
document.addEventListener('DOMContentLoaded',function(){{var el=$('mStage');if(!el||!window.BQFireStage)return;var io=new IntersectionObserver(function(e){{if(!e[0].isIntersecting)return;io.disconnect();BQFireStage(el,{{swipe:false,hold:5200,items:['villa','oven','garden'].map(function(x){{return{{src:'assets/moments/'+x+'.webp'}}}})}})}},{{rootMargin:'500px 0px'}});io.observe(el)}});
}})();
</script>
<script src="assets/vendor/gsap.min.js" defer></script>
<script src="assets/vendor/ScrollTrigger.min.js" defer></script>
<script src="assets/vendor/lenis.min.js" defer></script>
<script src="{v('assets/firestage.js')}" defer></script>
<script src="{v('assets/motion.js')}" defer></script>
<script src="{v('assets/fx2.js')}" defer></script>
<script src="{v('assets/bq-video.js')}" defer></script>
<script src="{v('assets/bq-home.js')}" defer></script>
<script src="assets/vendor/matter.min.js" defer></script>
<script src="{v('assets/bq-fall.js')}" defer onerror="document.documentElement.classList.remove('fall-run')"></script>
<script src="{v('assets/rb.js')}" defer></script>
<script src="{v('/track.js')}"></script>
</body>
</html>
'''
left = re.sub(r'<!--.*?-->', '', re.sub(r'<script.*?</script>', '', page, flags=re.S), flags=re.S)
gr = sorted(set(re.findall(r'[^<>"\n]*[α-ωά-ώ]{2,}[^<>"\n]*', left)))
os.makedirs(os.path.join(ROOT, 'en'), exist_ok=True); open(os.path.join(ROOT, 'en', 'index.html'), 'w', encoding='utf-8').write(page)
print('en/index.html', len(page) // 1024, 'KB · χωρίς μετάφραση:', sorted(missing) or 'κανένα', '· ελληνικά που έμειναν:', gr or 'κανένα')
