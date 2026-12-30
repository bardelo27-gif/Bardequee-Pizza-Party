#!/usr/bin/env python3
"""Φτιάχνει τις αγγλικές σελίδες του site από τις ελληνικές: en/index.html (μαζί με την κράτηση), en/gallery.html, en/menu.html.
   Κάθε γλώσσα έχει τη δική της διεύθυνση, bardeque.gr/… και bardeque.gr/en/…, δεμένες μεταξύ τους με hreflang.

   Τρέξ' το ξανά όποτε αλλάζει οτιδήποτε στις index.html, gallery.html, menu.html:  python3 tools/make-en.py
   Χρειάζεται: pip install beautifulsoup4

   Από πού έρχονται τα αγγλικά:
     data-i18n="όνομα"       το κείμενο του στοιχείου: tools/en.json
     data-alt-en             περιγραφή εικόνας
     data-aria-en            ό,τι ακούει όποιος χρησιμοποιεί αναγνώστη οθόνης
     data-en, data-cap-en, data-tip-en, data-label-en, data-book-en, data-home-en, data-s-en   το ίδιο, για άλλα σημεία
     HEAD, πιο κάτω          τίτλος, περιγραφή και ό,τι διαβάζει το Google
     T, μέσα στην index.html   τα μηνύματα της κράτησης, και στις δύο γλώσσες
   Στις ελληνικές σελίδες ενημερώνει μόνο όσα διαβάζει το Google για τις ερωτήσεις και το μενού (schema.org), ώστε να λένε ό,τι και η σελίδα.
   Αν λείψει μετάφραση ή μείνει ελληνικό κείμενο, το λέει στο τέλος και σταματά.
   Το en/privacy.html γράφεται με το χέρι."""
import json, os, re, sys
from bs4 import BeautifulSoup, Comment
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = json.load(open(os.path.join(ROOT, 'tools', 'en.json'), encoding='utf-8'))
GR = re.compile('[Α-Ωα-ωά-ώΆ-Ώ]')
PAGES = ('gallery.html', 'menu.html', 'privacy.html')      # όσες έχουν και αγγλική

HEAD = {
    'index.html': {
        'title': 'Pizza catering in Athens, baked live at your venue | Bardeque',
        'description': 'Bardeque brings the oven to your place and bakes Neapolitan pizza and Pinsa Romana live, for private parties and corporate events across Attica, Greece. Book in 3 steps.',
        'og:title': 'Bardeque · Pizza catering & live cooking in Athens',
        'og:description': 'We bring the oven to your place and bake Neapolitan pizza and Pinsa Romana in front of your guests.',
        'og:image': 'https://bardeque.gr/assets/og-bardeque-4-en.jpg', 'twitter:image': 'https://bardeque.gr/assets/og-bardeque-4-en.jpg',      # η εικόνα που φαίνεται όταν στέλνεις τον σύνδεσμο, με αγγλικό κείμενο
        'og:image:alt': 'The Bardeque oven with a pizza inside, at night, below the Parthenon'},
    'gallery.html': {
        'title': 'Photos & videos from pizza events | Bardeque',
        'description': 'Photos and videos from Bardeque events: live cooking with Pizza & Pinsa Romana at your venue.',
        'og:title': 'Moments from Bardeque events',
        'og:description': 'Live cooking with Pizza & Pinsa Romana at your venue. Dough fermented for 96 hours, real fire.'},
    'menu.html': {
        'title': 'Pizza & pinsa menu for events | Bardeque',
        'description': 'The Bardeque menu for your event: Margherita, Chilli Jam, Pistachio, Black Angus and Pinsa Romana, baked live at your venue. With nutrition facts.',
        'og:title': 'Menu | Bardeque · The Moving Pizza Co.',
        'og:image': 'https://bardeque.gr/assets/og-bardeque-4-en.jpg',
        'og:description': 'Neapolitan pizzas and Pinsa Romana, baked live at your venue.'},
}
BUSINESS = {'description': 'Live cooking with Pizza and Pinsa Romana at your venue. Dough fermented for 96 hours, real fire.', 'address': {'@type': 'PostalAddress', 'addressRegion': 'Attica', 'addressCountry': 'GR'}, 'hasMenu': 'https://bardeque.gr/en/menu.html', 'areaServed': {'@type': 'AdministrativeArea', 'name': 'Attica'},
            'makesOffer': {'@type': 'Offer', 'itemOffered': {'@type': 'Service', 'name': 'Live cooking with Pizza & Pinsa Romana at your venue', 'serviceType': 'Catering'}}}
BACK = '''/* Μία γλώσσα σε κάθε διεύθυνση: εδώ αγγλικά. Όποιος έρχεται με ?lang=el πάει στα ελληνικά */
(function(to){try{var L=location,q=/[?&]lang=(en|el)\\b/.exec(L.search);if(!q)return;var s=L.search.replace(/([?&])lang=(en|el)&?/,'$1').replace(/[?&]$/,'');localStorage.setItem('bq-lang',q[1]);if(q[1]==='el'){try{document.referrer.indexOf(L.origin+'/')&&sessionStorage.setItem('bq-all','1')}catch(e){}L.replace(to+s+L.hash)}else history.replaceState(null,'',L.pathname+s+L.hash)}catch(e){}})('%s')'''


def address(u, here=''):
    """οι σύνδεσμοι μένουν στα αγγλικά. Η σελίδα έχει <base href="../">, οπότε όλα γράφονται σαν να ήμασταν στην αρχή του site"""
    if u.startswith('#'): return 'en/' + here + u      # here: η ίδια η σελίδα, αλλιώς το «Skip to…» του μενού και των φωτογραφιών έβγαζε στην αρχική
    m = re.match(r'(?:\./|/)?(index\.html|' + '|'.join(p.replace('.', r'\.') for p in PAGES) + r')?([?#].*)?$', u)
    return u if not m else 'en/' + ('' if m.group(1) in (None, 'index.html') else m.group(1)) + (m.group(2) or '')


def dishes(soup):
    """το μενού για το Google (schema.org), όπως ακριβώς φαίνεται στη σελίδα"""
    return [{'@type': 'MenuSection', 'name': s.h2.get_text(), 'hasMenuItem': [{'@type': 'MenuItem', 'name': li.h3.get_text(), 'description': li.p.get_text()} for li in s.select('.ml-list > li')]} for s in soup.select('#s-pizza, #s-pinsa')]


def questions(soup): return [{'@type': 'Question', 'name': q.summary.get_text(), 'acceptedAnswer': {'@type': 'Answer', 'text': q.p.get_text()}} for q in soup.select('#faq details')]


def sync(name):
    """η ελληνική σελίδα: οι ερωτήσεις και το μενού για το Google, όπως γράφονται στη σελίδα"""
    p = os.path.join(ROOT, name); src = open(p, encoding='utf-8').read(); soup = BeautifulSoup(src, 'html.parser')
    def one(m):
        d = json.loads(m.group(2))
        if d['@type'] == 'FAQPage': d['mainEntity'] = questions(soup)
        elif d['@type'] == 'Menu': d['hasMenuSection'] = dishes(soup)
        else: return m.group(0)
        return m.group(1) + json.dumps(d, ensure_ascii=False) + m.group(3)
    new = re.sub(r'(<script type="application/ld\+json">)(.*?)(</script>)', one, src, flags=re.S)
    if new != src: open(p, 'w', encoding='utf-8').write(new); print(name, '· ενημερώθηκε ό,τι διαβάζει το Google')


def build(name):
    soup = BeautifulSoup(open(os.path.join(ROOT, name), encoding='utf-8').read(), 'html.parser'); wrong = []; here = '' if name == 'index.html' else name; home = here or './'
    for c in soup.find_all(string=lambda s: isinstance(s, Comment)): c.extract()
    # κείμενα
    for x in soup.select('[data-i18n]'):
        k = x['data-i18n']; del x['data-i18n']
        if k in T: x.clear(); x.append(BeautifulSoup(T[k], 'html.parser'))
        elif GR.search(x.get_text()): wrong.append('χωρίς μετάφραση: ' + k)
    for x in soup.select('[data-en]'): x.string = x['data-en']; del x['data-en']
    for a, b in (('data-alt-en', 'alt'), ('data-aria-en', 'aria-label'), ('data-tip-en', 'data-tip'), ('data-cap-en', 'data-cap'), ('data-label-en', 'data-label'), ('data-book-en', 'data-book'), ('data-home-en', 'data-home'), ('data-s-en', 'data-s')):
        for x in soup.select('[%s]' % a): x[b] = x[a]; del x[a]
    # σύνδεσμοι και διακόπτης γλώσσας
    for a in soup.select('a[href]'): a['href'] = address(a['href'], here)
    s = soup.select_one('#langBtn'); s['href'] = home; s['hreflang'] = 'el'; s['aria-label'] = 'ΕΛ EN, this page in Greek'; p = s.select('span'); del p[0]['class']; p[1]['class'] = 'on'
    # head
    soup.html['lang'] = 'en'; h = soup.head; M = HEAD[name]; soup.title.string = M['title']; url = 'https://bardeque.gr/en/' + here
    h.select_one('meta[charset]').insert_after(BeautifulSoup('\n<base href="../"/>', 'html.parser'))
    for x in h.select('meta'):
        k = x.get('property') or x.get('name')
        if k in M: x['content'] = M[k]
        elif k == 'og:url': x['content'] = url
        elif k == 'og:locale': x['content'] = 'en_US'
        elif k == 'og:locale:alternate': x['content'] = 'el_GR'
    h.select_one('link[rel=canonical]')['href'] = url
    for x in soup.select('script'):
        t = x.string or ''
        if x.get('type') == 'application/ld+json':
            d = json.loads(t)
            if d['@type'] == 'FAQPage': d['inLanguage'] = 'en'; d['mainEntity'] = questions(soup)
            elif d['@type'] == 'FoodEstablishment': d.update(BUSINESS)
            elif d['@type'] == 'Menu': d['url'] = url; d['inLanguage'] = 'en'; d['name'] = 'Bardeque · Pizza & Pinsa Romana'; d['hasMenuSection'] = dishes(soup)
            x.string = json.dumps(d, ensure_ascii=False)
            if GR.search(x.string): wrong.append('ελληνικά στο ' + d['@type'])
        elif 'Μία γλώσσα σε κάθε διεύθυνση' in t: x.string = BACK % home
    # έμεινε κάπου ελληνικό κείμενο;
    seen = BeautifulSoup(str(soup), 'html.parser')
    for x in seen.select('script,style,#langBtn'): x.decompose()
    wrong += ['ελληνικά: ' + t.strip()[:80] for t in seen.find_all(string=GR.search) if not isinstance(t, Comment)]
    wrong += ['ελληνικά στο %s: %s' % (k, v[:80]) for x in seen.find_all(True) for k, v in x.attrs.items() if isinstance(v, str) and GR.search(v)]
    out = str(soup).replace('<html lang="en">', '<!-- Φτιάχνεται από το tools/make-en.py · μη γράφεις εδώ με το χέρι -->\n<html lang="en">', 1); out = re.sub(r'\n{3,}', '\n\n', out)
    os.makedirs(os.path.join(ROOT, 'en'), exist_ok=True); open(os.path.join(ROOT, 'en', name), 'w', encoding='utf-8').write(out); print('en/' + name, len(out) // 1024, 'KB', *(['·'] + wrong if wrong else ['· εντάξει']), sep=' ' if not wrong else '\n   ')
    return wrong


if __name__ == '__main__':
    for n in HEAD: sync(n)
    sys.exit(1 if sum([build(n) for n in HEAD], []) else 0)
