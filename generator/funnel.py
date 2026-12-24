"""Ad landing + booking flow pages: public/book/<slug>/.

One page per ad group. Content (questions, plans, stories, photo lists) is in funnel/content.json;
the shared behaviour is assets/funnel.js and assets/funnel.css. Run from gen.py, or alone:
    python3 funnel.py ../public
"""
import hashlib, html, json, os, sys
import scenes

HERE = os.path.dirname(os.path.abspath(__file__))
E = html.escape

PAGE = '''<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="robots" content="noindex, follow">
<link rel="canonical" href="https://www.maxaligndental.com/{more}">
<link rel="icon" href="/assets/img/favicon.png" type="image/png">
<meta name="theme-color" content="#f8f7f2">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Funnel+Display:wght@400;500;600&family=Funnel+Sans:wght@400;500;600&display=swap">
<link rel="stylesheet" href="/assets/funnel.css?v={v}">
<link rel="preload" as="image" href="/assets/img/{hero}">
</head>
<body>
<main class="app" id="app"><noscript><div class="pad"><h1>{h1}</h1><p>{lead}</p><p><a href="https://wa.me/919321533345">Book on WhatsApp</a> or call <a href="tel:+919321533345">093215 33345</a>.</p></div></noscript><div class="toast" id="toast" role="status"></div></main>
<script>window.FUNNEL={data}</script>
<script src="/assets/gsap.min.js" defer></script>
<script src="/assets/funnel.js?v={v}" defer></script>
<script src="/assets/track.js" defer></script>
</body>
</html>
'''


def build(out):
    c = json.load(open(os.path.join(HERE, 'funnel', 'content.json')))
    # assets are cached for a week, so the links change whenever the files do
    v = hashlib.md5(b''.join(open(os.path.join(HERE, 'assets', f), 'rb').read() for f in ('funnel.css', 'funnel.js'))).hexdigest()[:8]
    for key, t in c['treatments'].items():
        used = t.get('stories', []) + [tab[0] for tab in t.get('landStories', {}).get('tabs', [])]
        stories = {i: c['stories'][i] for i in used if i in c['stories']}
        scene = scenes.S.get(t['scene'], '')
        data = {'t': t, 'stories': stories, 'clinic': c['clinic_photos'], 'scene': scene, 'img': '/assets/img/',
                'reviews': [c['reviews'][i] for i in t.get('reviews', [])]}
        # keep "</script>" out of the inline JSON
        js = json.dumps(data, ensure_ascii=False).replace('</', '<\\/')
        page = PAGE.format(title=E(t.get('pageTitle') or f"{t.get('title', t['h1'])} | MaxAlign Dental, Marathahalli"), desc=E(t['lead']), more=t['more'],
                           hero=t['hero'], h1=E(t['h1']), lead=E(t['lead']), data=js, v=v)
        d = os.path.join(out, 'book', t['slug'])
        os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'index.html'), 'w').write(page)
    return [t['slug'] for t in c['treatments'].values()]


if __name__ == '__main__':
    print('book pages:', build(sys.argv[1]))
