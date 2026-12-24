import hashlib, json, os, sys, html
from urllib.parse import quote
sys.path.insert(0, os.path.dirname(__file__))
from content import *
import scenes
OUT = sys.argv[1]
E = html.escape
# changes with the stylesheet, so browsers don't keep using a cached old copy
CSS_V = hashlib.sha1(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'assets','site.css'),'rb').read()).hexdigest()[:8]

PROD=os.environ.get("PROD")=="1"
def rel(frm, to):
    if PROD: return "/"+to
    return _rel(frm,to)
def _rel(frm, to):
    """relative link from page path frm ('' = home) to page path to, explicit index.html for preview"""
    depth = frm.count('/') + 1 if frm else 0
    pre = '../' * depth
    return pre + (to + '/index.html' if to else 'index.html')
def asset(frm, a):
    if PROD: return "/assets/"+a
    return _asset(frm,a)
def _asset(frm, a):
    depth = frm.count('/') + 1 if frm else 0
    return '../' * depth + 'assets/' + a

ORG = {"@context":"https://schema.org","@type":["Dentist","MedicalClinic"],"@id":SITE+"/#clinic",
 "name":"MaxAlign Dental Clinic","url":SITE+"/","telephone":PHONE_TEL,
 "image":SITE+"/assets/img/reception.jpg","logo":SITE+"/assets/img/logo.png",
 "address":{"@type":"PostalAddress","streetAddress":"SY no. 104/3A, Anjanadri Krest, 1st floor, Munnekollal Main Road, Marathahalli","addressLocality":"Bengaluru","addressRegion":"Karnataka","postalCode":"560037","addressCountry":"IN"},
 "hasMap":MAPS,
 "openingHoursSpecification":[{"@type":"OpeningHoursSpecification","dayOfWeek":["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],"opens":"10:00","closes":"20:30"}],
 "areaServed":[{"@type":"Place","name":a+", Bengaluru"} for a in AREAS],
 "medicalSpecialty":["Dentistry","Orthodontics"],
 "employee":{"@id":SITE+"/drprofile#dr-ayushi"},
 "priceRange":"₹₹",
 "sameAs":[MAPS]}

def ld(obj): return '<script type="application/ld+json">'+json.dumps(obj,ensure_ascii=False)+'</script>'

def crumbs_ld(items):
    return {"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":i+1,"name":n,"item":SITE+("/"+p if p else "/")} for i,(n,p) in enumerate(items)]}

def crumbs_html(frm, items):
    lis=[]
    for i,(n,p) in enumerate(items):
        if i==len(items)-1: lis.append(f'<li aria-current="page">{E(n)}</li>')
        else: lis.append(f'<li><a href="{rel(frm,p)}">{E(n)}</a></li>')
    return '<nav class="crumbs" aria-label="Breadcrumb"><ol>'+''.join(lis)+'</ol></nav>'

LOGO='<svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="17" fill="oklch(50% .12 234)"/><path d="M10 12c0-2 1.6-3.2 3.6-3.2 1.4 0 2.3.7 3.4.7s2-.7 3.4-.7c2 0 3.6 1.2 3.6 3.2 0 3.4-1.4 5-2 8.6-.4 2.6-1 4.6-2.2 4.6-1.6 0-1.3-5.2-2.8-5.2s-1.2 5.2-2.8 5.2c-1.2 0-1.8-2-2.2-4.6-.6-3.6-2-5.2-2-8.6z" fill="#fff"/></svg>'

NAV=[("Invisalign & Braces","orthodontics"),("Treatments","services"),("Our Doctor","drprofile"),("Blog","blogs"),("Contact","contact")]
import blog

def page(path, title, desc, body, schema=(), active=None, ogtype="website"):
    url = SITE + ("/"+path if path else "/")
    if len(title)>62 and title.endswith(" | MaxAlign Dental"):
        title=title[:-7] if len(title)-7<=62 else title[:-18]
    subm=''.join(f'<a href="{rel(path,t["slug"])}">{E(t["short"])}</a>' for t in T if t["group"]=="gen")+f'<a class="all" href="{rel(path,"services")}">All treatments</a>'
    def navitem(n,p):
        a=f'<a href="{rel(path,p)}"{" aria-current=page" if active==p else ""}>{n}</a>'
        return f'<div class="has-sub">{a}<div class="sub">{subm}</div></div>' if p=="services" else a
    nav=''.join(navitem(n,p) for n,p in NAV)
    guides=' · '.join(f'<a href="{rel(path,"blogs/"+s)}">{E(t)}</a>' for s,t in FOOT_GUIDES)
    drop=''.join(f'<a href="{rel(path,p)}">{n}</a>' for n,p in [("Home","")]+NAV+[("Book an appointment","appointment")])+f'<a href="tel:{PHONE_TEL}" data-where="menu">Call {PHONE_DISPLAY}</a>'
    flinks_o=''.join(f'<li><a href="{rel(path,t["slug"])}">{E(t["short"])}</a></li>' for t in T if t["group"]=="ortho")+f'<li><a href="{rel(path,"orthodontics")}">All orthodontics</a></li>'
    flinks_g=''.join(f'<li><a href="{rel(path,t["slug"])}">{E(t["short"])}</a></li>' for t in T if t["group"]=="gen")
    schemas=''.join(ld(s) for s in schema)
    return f'''<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{E(title)}</title>
{'' if PROD else '<meta name="claude:search" content="A page from a redesigned website for a dental and orthodontic clinic. Visitors read about treatments and book an appointment by choosing a treatment, day and time, then sending the request on WhatsApp. Clean white and soft aqua tiled design with rounded buttons.">'}
<link rel="icon" href="{asset(path,'img/favicon.png')}" type="image/png">
<meta name="description" content="{E(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="{ogtype}"><meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:url" content="{url}"><meta property="og:image" content="{SITE}/assets/img/og.jpg"><meta property="og:locale" content="en_IN"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#f8f7f2">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Funnel+Display:wght@400;500&family=Funnel+Sans:wght@400;500;600&display=swap">
<link rel="stylesheet" href="{asset(path,'site.css')}?v={CSS_V}">
{schemas}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="hdr"><div class="wrap"><div class="bar">
<a class="logo" href="{rel(path,'')}"><img src="{asset(path,'img/logo.png')}" alt="MaxAlign Dental Clinic, Marathahalli" width="130" height="40"></a>
<nav class="nav" aria-label="Main">{nav}</nav>
<a class="tel" href="tel:{PHONE_TEL}" data-where="header">{PHONE_DISPLAY}</a>
<a class="btn" href="{rel(path,'appointment')}">Book appointment</a>
<details class="menu"><summary aria-label="Menu"><svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M3 6h16M3 11h16M3 16h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></summary><div class="drop">{drop}</div></details>
</div></div></header>
<main id="main">
{body}
</main>
<footer><div class="wrap">
<div class="fgrid">
<div><h3>MaxAlign Dental Clinic</h3><address style="font-style:normal">{'<br>'.join(E(l) for l in ADDR_LINES)}</address><p style="margin-top:12px"><a href="tel:{PHONE_TEL}" data-where="footer">{PHONE_DISPLAY}</a> · <a href="https://wa.me/{WA}" data-where="footer">WhatsApp</a><br>{HOURS}</p><p><a href="{MAPS}">Get directions on Google Maps</a></p></div>
<div><h3>Orthodontics</h3><ul>{flinks_o}</ul></div>
<div><h3>Treatments</h3><ul>{flinks_g}</ul></div>
<div><h3>Clinic</h3><ul><li><a href="{rel(path,'drprofile')}">Dr. Ayushi Verma</a></li><li><a href="{rel(path,'appointment')}">Book an appointment</a></li><li><a href="{rel(path,'contact')}">Visit and contact</a></li><li><a href="{rel(path,'blogs')}">Blog and guides</a></li></ul></div>
</div>
<p class="fguides"><b>Popular guides</b> {guides}</p>
<p class="legal">© MaxAlign Dental Clinic, Marathahalli, Bengaluru. Information on this site is general; your dentist will advise what suits you. <a href="{rel(path,'privacy')}">Privacy</a> · <a href="{rel(path,'book')}">Find my treatment</a></p>
</div></footer>
<nav class="dock" aria-label="Quick actions"><a class="btn ghost" href="tel:{PHONE_TEL}" data-where="dock">Call</a><a class="btn wa" href="https://wa.me/{WA}" data-where="dock">WhatsApp</a><a class="btn" href="{rel(path,'appointment')}">Book</a></nav>
<script src="{asset(path,'gsap.min.js')}" defer></script>
<script src="{asset(path,'ScrollTrigger.min.js')}" defer></script>
<script src="{asset(path,'SplitText.min.js')}" defer></script>
<script src="{asset(path,'site.js')}" defer></script>
<script src="{asset(path,'track.js')}" defer></script>
<script src="{asset(path,'anim.js')}" defer></script>
</body>
</html>'''

FOOT_GUIDES=[('braces-cost-bengaluru-metal-ceramic-aligners','Braces cost in Bengaluru'),('how-long-does-invisalign-really-take','How long Invisalign takes'),('dental-implants-cost-bengaluru','Dental implant cost'),('does-a-root-canal-hurt','Does a root canal hurt?'),('teeth-scaling-and-cleaning-what-to-expect','Teeth scaling explained')]
REASONS=["Invisalign / clear aligners","Braces","Tooth pain / root canal","Check-up / cleaning","Dental implants","Teeth whitening","Child's dental visit","Something else"]

def booking(path, reason=None, heading="Book your visit", h="h2"):
    chips=''.join(f'<label class="chip"><input type="radio" name="reason" id="bk-r-{i}" value="{E(r)}"><span>{E(r)}</span></label>' for i,r in enumerate(REASONS))
    return f'''<div class="book" id="book" data-reason="{E(reason or '')}">
<form novalidate aria-label="Book an appointment">
<{h} style="margin-bottom:18px">{heading}</{h}>
<fieldset><legend><span class="step-n"><span>1</span><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.5l2.4 2.4 4.6-5.3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>What is your dental concern?</legend><div class="chips">{chips}</div></fieldset>
<fieldset><legend><span class="step-n"><span>2</span><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.5l2.4 2.4 4.6-5.3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>Which date suits you?</legend><div class="chips scroll" id="bk-days"></div><div id="bk-slots"></div></fieldset>
<fieldset><legend><span class="step-n"><span>3</span><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.5l2.4 2.4 4.6-5.3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>Your details</legend><div class="fields">
<label>Name<input id="bk-name" name="name" autocomplete="name" required></label>
<label>Mobile number<input id="bk-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="98xxxxxxxx" required></label>
</div><p class="err" role="alert"></p></fieldset>
<button class="btn go" type="submit">Request this time on WhatsApp</button>
<div class="alt"><span class="muted">Prefer to talk? <a href="tel:{PHONE_TEL}" data-where="booking">Call {PHONE_DISPLAY}</a></span></div>
</form>
<div class="done" aria-live="polite">
<{h}>Almost done</{h}>
<p>Tap the button to send your request on WhatsApp. The clinic replies to confirm your slot, usually within working hours.</p>
<div class="summary" id="bk-sum"></div>
<a class="btn wa go" id="bk-wa" href="https://wa.me/{WA}" data-where="booking-confirm">Send on WhatsApp</a>
<div class="alt"><button type="button" class="btn ghost" id="bk-edit">Change details</button><a class="btn ghost" href="tel:{PHONE_TEL}" data-where="booking-confirm">Call instead</a></div>
</div>
</div>'''

def faq_html(faqs):
    return '<div class="faq">'+''.join(f'<details><summary>{E(q)}</summary><p>{E(a)}</p></details>' for q,a in faqs)+'</div>'
def faq_ld(faqs):
    return {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in faqs]}

def rating(path):
    return f'<a class="rating" href="{MAPS}"><span class="stars" aria-hidden="true">★★★★★</span><span><b>4.9</b> from 159 Google reviews</span></a>'

def visit(path):
    areas=''.join(f'<li>{E(a)}</li>' for a in AREAS)
    return f'''<section class="band2" id="visit"><div class="wrap"><div class="visit">
<div><h2>Visit us in Marathahalli</h2>
<p class="lead">On Munnekollal Main Road, a short drive from the Outer Ring Road tech parks.</p>
<dl class="info"><dt>Address</dt><dd>{'<br>'.join(E(l) for l in ADDR_LINES)}</dd><dt>Hours</dt><dd>{HOURS}, including Sundays</dd><dt>Phone</dt><dd><a href="tel:{PHONE_TEL}" data-where="visit">{PHONE_DISPLAY}</a> (also on <a href="https://wa.me/{WA}" data-where="visit">WhatsApp</a>)</dd></dl>
<p class="muted" style="margin:0">Patients come to us from</p><ul class="areas">{areas}</ul></div>
<a class="mapcard photo" href="{MAPS}"><img src="{asset(path,'img/exterior.jpg')}" alt="MaxAlign Dental signboard on the first floor of Anjanadri Krest, Munnekollal Main Road" loading="lazy" width="800" height="528"><span class="pin"><b>Look for this sign</b>First floor · Open in Google Maps</span></a>
</div></div></section>'''

def write(path, s):
    fp=os.path.join(OUT, path, 'index.html') if path else os.path.join(OUT,'index.html')
    os.makedirs(os.path.dirname(fp), exist_ok=True)
    open(fp,'w').write(s)

def carousel(path):
    tabs=''.join(f'<button type="button"{" aria-current=true" if i==0 else ""}>{E(t["short"])}</button>' for i,t in enumerate(T[:8]))
    slides=''
    HUES=[188,205,168,222,92,150,18,35]
    for n,t in enumerate(T[:8]):
        k="Orthodontics" if t["group"]=="ortho" else "General dentistry"
        slides+=f'''<article class="slide"><div class="stage" style="--h:{HUES[n]}">{scenes.S[scenes.BY_SLUG[t["slug"]]]}{REPLAY}</div><div class="txt"><p class="kicker">{k}</p><h3>{E(t["short"])}</h3><p>{E(t["lead"].split(". ")[0])}.</p><ul>{''.join(f"<li>{E(x)}</li>" for x in t["suits"][:3])}</ul><div class="ctas"><a class="btn ghost" href="{rel(path,t["slug"])}">About {E(t["short"])}</a></div></div></article>'''
    arrow=lambda d:f'<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="{d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    return f'''<section class="band carousel" style="padding-bottom:clamp(32px,5vw,72px)"><div class="wrap"><div class="car-head"><div><h2 style="margin:0">A small walkthrough of the procedures we undertake</h2></div>
<div class="car-nav"><button type="button" class="prev" aria-label="Previous treatment">{arrow("M12 4l-6 6 6 6")}</button><span class="count" aria-live="polite">1 / {len(T)}</span><button type="button" class="next" aria-label="Next treatment">{arrow("M8 4l6 6-6 6")}</button></div></div></div>
<div class="tabs" role="group" aria-label="Jump to a treatment">{tabs}</div>
<div class="car" tabindex="0" aria-label="Treatments carousel">{slides}</div></section>'''

def story(path):
    return f'''<section class="story deep"><div class="wrap"><div class="story-grid"><div><h2>Science behind a perfect smile</h2>
<ol class="story-steps"><li class="on"><b>Scan</b><span>Dr. Ayushi examines your teeth and bite and records them.</span></li><li><b>Plan</b><span>You see where each tooth will end up before anything starts.</span></li><li><b>Move</b><span>Aligners or braces guide your teeth a little at a time.</span></li><li><b>Hold</b><span>Retainers keep your new smile exactly where it is.</span></li></ol>
<div class="ctas"><a class="btn" href="{rel(path,'orthodontics')}#book">Make a visit</a></div></div><div>{scenes.STORY}</div></div></div></section>'''

def photos(path):
    im=lambda n,alt,w,h:f'<img src="{asset(path,"img/"+n)}" alt="{alt}" loading="lazy" width="{w}" height="{h}">'
    return f'''<section class="clinic"><div class="wrap"><div class="collage">
<div class="collage-txt"><h2>Inside the clinic</h2><p class="lead">Properly sterilized equipment and an aesthetic setup.</p></div>
<figure class="c1" data-drift="-30">{im("operatory.jpg","Treatment room at MaxAlign Dental with two dental chairs",1500,1079)}<figcaption>Treatment room</figcaption></figure>
<figure class="c2" data-drift="50">{im("reception.jpg","Reception and waiting area at MaxAlign Dental Clinic",825,1100)}<figcaption>Reception</figcaption></figure>
<figure class="c3" data-drift="-70">{im("chair-mural.jpg","Dental chair with a chairside screen in front of a hand-painted leaf mural",1500,1125)}<figcaption>Your chair</figcaption></figure>
</div></div></section>'''

def doctor_feature(path):
    return f'''<section class="band"><div class="wrap split drf"><div class="drf-pics"><div class="arch"><img src="{asset(path,"img/dr-ayushi.jpg")}" alt="Dr. Ayushi Verma, orthodontist" loading="lazy" width="426" height="600"></div>
<figure class="inset" data-drift="-40"><img src="{asset(path,"img/work-1.jpg")}" alt="Dr. Ayushi Verma treating a patient at MaxAlign Dental" loading="lazy" width="931" height="1300"></figure></div>
<div><h2>Meet Dr. Ayushi Verma</h2><p class="lead">Known not only for her commitment to achieving the best possible clinical outcomes, but also for spending ample time with every patient so that they feel reassured and satisfied.</p>
<ul class="creds"><li><b>MDS</b>Orthodontics and Dentofacial Orthopaedics</li><li><b>Certified</b>Invisalign provider</li></ul>
<div class="ctas"><a class="btn ghost" href="{rel(path,'drprofile')}">Her profile</a></div></div></div></section>'''

def band(path, ortho=False):
    if ortho: n,alt,w,h,h2,txt="work-1.jpg","Dr. Ayushi Verma treating a patient at MaxAlign Dental",931,1300,"Your orthodontist, every visit","Dr. Ayushi plans your treatment and checks your progress herself, from the first scan to your retainers."
    else: n,alt,w,h,h2,txt="chair-mural.jpg","Dental chair with a chairside screen at MaxAlign Dental",1500,1125,"You see what we see","Before any treatment starts, we show you your own teeth on the chairside screen and walk you through every option and its cost."
    return f'''<section class="pband{" up" if ortho else ""}"><img src="{asset(path,"img/"+n)}" alt="{alt}" loading="lazy" width="{w}" height="{h}"><div class="wrap"><div class="pband-txt"><h2>{h2}</h2><p>{txt}</p></div></div></section>'''

def strip(path, M, h2, lead, label, cls=""):
    figs=''.join(f'<figure class="{k}"><img src="{asset(path,"img/"+n)}" alt="{a}" loading="lazy" width="{w}" height="{h}"><figcaption>{c}</figcaption></figure>' for n,a,c,w,h,k in M)
    return f'''<section class="moments-sec {cls}"><div class="wrap"><h2>{h2}</h2><p class="lead">{lead}</p></div><div class="moments" tabindex="0" aria-label="{label}">{figs}</div></section>'''

def tour(path):
    M=[("storefront.jpg","Glass front of MaxAlign Dental on the first floor","1 · The glass front, first floor",1200,753,"wide"),("lounge.jpg","Waiting area with a white sofa beside the reception desk","2 · Take a seat",777,1000,"tall"),("front-desk.jpg","Reception desk under the MaxAlign Dental sign","3 · Check in",776,1000,"tall"),("consult.jpg","Consultation room with a floral mural","4 · Talk it through",1400,941,"wide"),("corridor.jpg","Glass corridor leading to the procedure room","5 · Through to treatment",768,1000,"tall"),("operatory.jpg","Treatment room with two dental chairs","6 · The treatment room",1500,1079,"wide")]
    return strip(path,M,"Walk through before you visit","Here is what you will see, in the order you will see it.","Photo tour of the clinic","tour")

def moments(path):
    M=[("dr-desk.jpg","Dr. Ayushi Verma at her desk in the consultation room","In the consultation room","Every visit starts with a conversation at her desk, not in the chair.",1000,886),
       ("work-1.jpg","Dr. Ayushi Verma treating a patient","At work","Dr. Ayushi treats her patients herself, chairside.",931,1300),
       ("certs.jpg","Framed certificates on the clinic wall","Qualifications on the wall","Her degrees and certificates hang in the corridor for anyone to read.",819,1000),
       ("opening-day.jpg","Ribbon cutting at the opening of MaxAlign Dental Clinic","Opening day","The ribbon cutting that opened MaxAlign Dental in Marathahalli.",800,528),
       ("camp.jpg","Dr. Ayushi Verma at a free dental check-up camp","Free dental check-up camp","Taking check-ups out of the clinic and into the community.",562,600),
       ("with-patient.jpg","Dr. Ayushi Verma with a patient at the clinic","With a patient","A photo together after an appointment.",800,560)]
    stage=''.join(f'<img src="{asset(path,"img/"+n)}" alt="" loading="lazy" width="{w}" height="{h}"{" class=on" if k==0 else ""}>' for k,(n,a,c,t,w,h) in enumerate(M))
    steps=''.join(f'<li class="mstep{" on" if k==0 else ""}"><img src="{asset(path,"img/"+n)}" alt="{a}" loading="lazy" width="{w}" height="{h}"><span class="n">{k+1:02d} / {len(M):02d}</span><h3>{c}</h3><p>{t}</p></li>' for k,(n,a,c,t,w,h) in enumerate(M))
    return f'''<section class="moments-sec"><div class="wrap"><h2>Moments</h2><p class="lead">In the clinic, on opening day and at community check-up camps.</p><div class="mstory"><div class="mstage" aria-hidden="true">{stage}</div><ol class="msteps">{steps}</ol></div></div></section>'''


import re
IMPORT_META=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'imported','_meta.json')))
from meta_desc import META_DESC
ALLPOSTS=[dict(slug=s,title=t,desc=d,date=dt,cat=c,old=True) for s,t,d,dt,c in blog.OLD]+[dict(p,old=False) for p in blog.NEW]
MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"]
def nice_date(d):
    if not d: return ''
    y,m,dd=d.split('-'); return f'{int(dd)} {MONTHS[int(m)-1]} {y}'
def post_card(path, p):
    return f'<a class="card post-card" href="{rel(path,"blogs/"+p["slug"])}"><h3>{E(p["title"])}</h3><p>{E(p["desc"])}</p><span class="more">Read the guide</span></a>'
def guides(path, cat, h2="Related reading", n=3, cls="band"):
    ps=[p for p in ALLPOSTS if p["cat"]==cat]
    ps=sorted(ps,key=lambda p:(p["old"],))[:n]
    if not ps: return ''
    return f'<section class="{cls}"><div class="wrap"><div class="head"><div><h2>{h2}</h2></div><a class="btn ghost" href="{rel(path,"blogs")}">All guides</a></div><div class="cards">{"".join(post_card(path,p) for p in ps)}</div></div></section>'

REPLAY='''<button type="button" class="replay" aria-label="Replay animation"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3.5 9a5.5 5.5 0 1 0 1.7-4M3 2.5V5.5h3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'''
# ---------- HOME
p=''
ortho=[t for t in T if t["group"]=="ortho"]; gen=[t for t in T if t["group"]=="gen"]
home_faq=[("How do I book an appointment?","Choose what you need, pick a day and time, and send the request on WhatsApp from this page. You can also call "+PHONE_DISPLAY+". The clinic replies to confirm your slot."),
 ("Are you open on Sundays?","Yes. MaxAlign is open every day, 10 AM to 8:30 PM."),
 ("Who will treat me?","Orthodontic treatment is planned and checked by Dr. Ayushi Verma, BDS, MDS (Orthodontics and Dentofacial Orthopaedics), a certified Invisalign provider."),
 ("Do you treat children?","Yes. We see children for check-ups, fillings and early orthodontic checks."),
 ("Is there a lady dentist at MaxAlign?","Yes. Dr. Ayushi Verma, our orthodontist, leads the clinic and sees patients herself."),
 ("Where exactly is the clinic?","On the first floor of Anjanadri Krest, Munnekollal Main Road, Marathahalli, Bengaluru 560037. It is a short drive from Kundalahalli, Whitefield and Outer Ring Road."),
 ("How much does treatment cost?","It depends on the treatment and your case. You get the full cost and payment options at your consultation, before any treatment starts.")]
_hp=[q for q in ALLPOSTS if q['slug'] in ('braces-cost-bengaluru-metal-ceramic-aligners','teeth-scaling-and-cleaning-what-to-expect','does-a-root-canal-hurt')]
home_guides=f'<section class="band2"><div class="wrap"><div class="head"><div><h2>Answers before you visit</h2><p class="lead">Short guides to the questions patients ask us most.</p></div><a class="btn ghost" href="{rel(p,"blogs")}">All guides</a></div><div class="cards">{"".join(post_card(p,q) for q in _hp)}</div></div></section>'
body=f'''<section class="hero" style="padding-top:clamp(20px,4vw,56px)"><div class="wrap">
<div>{rating(p)}
<h1>Complete family dental care in Marathahalli for over 5 years</h1>
<div class="hero-quote"><blockquote>“More than 5,000 smiles is what we have earned through our dedication, professionalism and expertise. My team and I are here for all your dental concerns.”</blockquote>
<div class="by"><img src="{asset(p,"img/dr-ayushi.jpg")}" alt="" width="52" height="52"><p><b>Dr. Ayushi Verma</b>MDS (Orthodontics and Dentofacial Orthopaedics)</p></div></div>
<ul class="facts"><li>Certified Invisalign provider</li><li>Open 7 days, 10 AM to 8:30 PM</li></ul>
</div>
<div class="pool">{booking(p, heading="Book Appointment")}</div>
</div></section>
{carousel(p)}
{story(p)}
{doctor_feature(p)}
{photos(p)}
<section class="band2"><div class="wrap">
<div class="stats">
<div><div class="big-num">4.9</div><p>Average rating from 159 Google reviews</p></div>
<div><div class="big-num">7 days</div><p>Open every day until 8:30 PM, Sundays included</p></div>
</div>
<p style="margin-top:28px"><a href="{MAPS}">Read our reviews on Google</a></p>
</div></section>
<section class="band"><div class="wrap">
<h2>Your first visit</h2>
<ol class="steps" style="margin-top:28px">
<li><h3>Book</h3><p>Choose a time here, WhatsApp or call.</p></li>
<li><h3>Check-up</h3><p>A comprehensive diagnosis to understand the root cause of your concern.</p></li>
<li><h3>Your options</h3><p>We explain the diagnosis along with the complete plan of treatment.</p></li>
<li><h3>You decide</h3><p>Once you are fine with the plan, we go ahead.</p></li>
</ol><figure class="widepic"><img src="{asset(p,"img/consult.jpg")}" alt="Consultation room at MaxAlign Dental with a floral mural" loading="lazy" width="1400" height="941"><figcaption>The consultation room, where every visit starts</figcaption></figure></div></section>
{home_guides}
<section><div class="wrap split" style="align-items:start"><div><h2>Common questions</h2><p class="lead">Still unsure? <a href="https://wa.me/{WA}" data-where="faq">Ask us on WhatsApp</a>.</p></div>{faq_html(home_faq)}</div></section>
{visit(p)}'''
write(p, page(p,"Dental Clinic in Marathahalli, Bengaluru | MaxAlign",
 "MaxAlign Dental Clinic in Marathahalli: Invisalign, braces, root canals, implants and family dental care, led by MDS orthodontist Dr. Ayushi Verma. Open 7 days. Book on WhatsApp.",
 body, [ORG, faq_ld(home_faq), {"@context":"https://schema.org","@type":"WebSite","name":"MaxAlign Dental","url":SITE+"/"}]))

# ---------- TREATMENT PAGES
for t in T:
    p=t["slug"]; grp=("Orthodontics","orthodontics") if t["group"]=="ortho" else ("Treatments","services")
    items=[("Home",""),grp,(t["short"],p)]
    suits=''.join(f'<li>{E(s)}</li>' for s in t["suits"])
    steps=''.join(f'<li><h3>{E(a)}</h3><p>{E(b)}</p></li>' for a,b in t["steps"])
    sib=[x for x in T if x["group"]==t["group"] and x is not t][:3]
    if t["group"]=="ortho": sib=[x for x in T if x["group"]=="ortho" and x is not t]+[dict(slug="orthodontics",short="Compare all options",lead="Invisalign, aligners and braces side by side.")]
    rel_cards=''.join(f'<a class="card" href="{rel(p,x["slug"])}"><h3>{E(x["short"])}</h3><p>{E(x["lead"].split(". ")[0])}.</p><span class="more">Learn more</span></a>' for x in sib)
    doc='' 
    if t["group"]=="ortho":
        doc=f'<section class="band"><div class="wrap split"><div><h2>Planned by an orthodontist, not a generalist</h2><p class="lead">Dr. Ayushi Verma holds an MDS in Orthodontics and Dentofacial Orthopaedics and is a certified Invisalign provider. She plans your treatment and checks your progress herself.</p><a class="btn ghost" href="{rel(p,"drprofile")}">About Dr. Ayushi</a></div><ul class="creds"><li><b>MDS</b>Orthodontics &amp; Dentofacial Orthopaedics</li><li><b>BDS</b>Bachelor of Dental Surgery</li><li><b>Invisalign</b>Certified provider</li><li><b>Smile design</b>Advanced certification</li></ul></div></section>'
    body=f'''<section class="hero"><div class="wrap">
<div>{crumbs_html(p,items)}{rating(p)}
<h1>{E(t["h1"])}</h1>
<p class="lead">{E(t["lead"])}</p>
<div class="ctas"><a class="btn" href="#book">Book a consultation</a><a class="btn wa" href="https://wa.me/{WA}?text={quote('Hi MaxAlign, I have a question about '+t['short'].lower())}" data-where="hero">Ask on WhatsApp</a></div>
<ul class="facts"><li>{HOURS}</li><li>Full cost explained before you start</li></ul>
</div>
<div class="pool">{booking(p, reason=t["book"], heading="Book a consultation")}</div>
</div></section>
<section class="band"><div class="wrap split"><div class="stage">{scenes.S[scenes.BY_SLUG[p]]}{REPLAY}</div><div><h2>Is it right for me?</h2><p class="lead">{E(t["short"])} can help if you have:</p><ul class="ticks" style="grid-template-columns:minmax(0,1fr)">{suits}</ul></div></div></section>
<section><div class="wrap"><h2>How it works</h2><ol class="steps" style="margin-top:28px">{steps}</ol></div></section>
{band(p, t["group"]=="ortho")}
{doc}
<section class="{'band2' if t['group']=='ortho' else 'band'}"><div class="wrap split" style="align-items:start"><div><h2>Questions about {E(t["short"].lower())}</h2><p class="lead">Ask us anything on <a href="https://wa.me/{WA}" data-where="faq">WhatsApp</a> or call <a href="tel:{PHONE_TEL}" data-where="faq">{PHONE_DISPLAY}</a>.</p></div>{faq_html(t["faqs"])}</div></section>
<section><div class="wrap"><h2>Related treatments</h2><div class="cards" style="margin-top:24px">{rel_cards}</div></div></section>
{guides(p, blog.REL.get(p,"care"))}
{visit(p)}'''
    svc={"@context":"https://schema.org","@type":"MedicalProcedure","name":t["short"],"description":t["desc"],"url":SITE+"/"+p,"provider":{"@id":SITE+"/#clinic"}}
    write(p, page(p,t["title"],t["desc"],body,[ORG,svc,faq_ld(t["faqs"]),crumbs_ld(items)],active=grp[1]))

# ---------- ORTHODONTICS HUB
p='orthodontics'; items=[("Home",""),("Orthodontics",p)]
of=[("Which is better, Invisalign or braces?","Both work well when chosen for the right case. Aligners are discreet and removable; braces are fixed and handle more complex movements. Dr. Ayushi recommends what suits your teeth and lifestyle."),
    ("Am I too old for orthodontic treatment?","No. Healthy teeth can be moved at any age, and many of our orthodontic patients are working adults."),
    ("When should my child see an orthodontist?","An orthodontic check around age 7 to 9 can spot bite problems early, even if treatment starts later."),
    ("Do I need retainers afterwards?","Yes. Retainers hold teeth in their new position and protect your result long term.")]
rows=[("Discreet",[95,80,30,70]),("Handles complex cases",[70,55,100,95]),("Removable",[100,100,0,0])]
names=["Invisalign","Other aligners","Metal braces","Ceramic braces"]
cmp=''.join(f'<div class="card"><h3>{n}</h3>'+''.join(f'<div class="compare" style="margin-bottom:10px"><div class="muted">{r}</div><div class="track"><div class="fill" style="width:{v[i]}%"></div></div></div>' for r,v in rows)+'</div>' for i,n in enumerate(names))
body=f'''<section class="hero"><div class="wrap"><div>{crumbs_html(p,items)}{rating(p)}
<h1>Do you have a concern with your smile?</h1>
<p class="lead">We provide Invisalign, clear aligners and braces for teens and adults, planned and checked by Dr. Ayushi Verma, an MDS orthodontist and certified Invisalign provider.</p>
<div class="ctas"><a class="btn" href="#book">Book a consultation</a><a class="btn wa" href="https://wa.me/{WA}" data-where="hero">WhatsApp us</a></div>
<ul class="facts"><li>Teens and adults</li><li>Full cost before you start</li><li>{HOURS}</li></ul></div>
<div class="pool">{booking(p, reason="Invisalign / clear aligners", heading="Book a consultation")}</div></div></section>
{story(p)}
<section class="band"><div class="wrap"><div class="head"><div><h2>Your options side by side</h2><p class="lead">A rough guide. Your orthodontist will tell you what suits your teeth.</p></div></div>
<div class="cards">{cmp}</div>
<div class="cards" style="margin-top:16px"><a class="card" href="{rel(p,T[0]['slug'])}"><h3>Invisalign and clear aligners</h3><span class="more">Read more</span></a><a class="card" href="{rel(p,T[1]['slug'])}"><h3>Metal and ceramic braces</h3><span class="more">Read more</span></a></div></div></section>
<section><div class="wrap split" style="align-items:start"><div><h2>Orthodontic questions</h2></div>{faq_html(of)}</div></section>
{visit(p)}'''
write(p,page(p,"Orthodontist in Marathahalli: Invisalign & Braces | MaxAlign Dental","Orthodontist in Marathahalli, Bengaluru. Compare Invisalign, clear aligners, metal and ceramic braces with MDS orthodontist Dr. Ayushi Verma. Book a consultation on WhatsApp.",body,[ORG,faq_ld(of),crumbs_ld(items)],active=p))

# ---------- SERVICES HUB
p='services'; items=[("Home",""),("Treatments",p)]
extra=["Child dentistry","Crowns and veneers","Bridges and dentures","Tooth extraction and oral surgery","Laser dentistry","Sedation for anxious patients","Mouth guards","Digital X-rays"]
body=f'''<section class="hero"><div class="wrap" style="grid-template-columns:minmax(0,1fr)"><div>{crumbs_html(p,items)}
<h1>Dental treatments in Marathahalli</h1><p class="lead">Orthodontics and complete family dentistry in one clinic. Choose a treatment to read more, or <a href="{rel(p,'appointment')}">book a visit</a>.</p></div></div></section>
<section class="band" style="padding-top:clamp(40px,5vw,64px)"><div class="wrap"><h2>Orthodontics</h2><div class="cards" style="margin:24px 0 56px">{''.join(f'<a class="card" href="{rel(p,t["slug"])}"><h3>{E(t["short"])}</h3><p>{E(t["lead"].split(". ")[0])}.</p><span class="more">Learn more</span></a>' for t in ortho)}</div>
<h2>General and cosmetic dentistry</h2><div class="cards" style="margin-top:24px">{''.join(f'<a class="card" href="{rel(p,t["slug"])}"><h3>{E(t["short"])}</h3><p>{E(t["lead"].split(". ")[0])}.</p><span class="more">Learn more</span></a>' for t in gen)}</div>
<h3 style="margin-top:48px">Also at MaxAlign</h3><ul class="ticks">{''.join(f'<li>{E(x)}</li>' for x in extra)}</ul></div></section>
{visit(p)}'''
write(p,page(p,"Dental Treatments in Marathahalli | MaxAlign Dental","All dental treatments at MaxAlign Dental, Marathahalli: Invisalign, braces, root canal, implants, whitening, fillings, gum care, emergency and child dentistry.",body,[ORG,crumbs_ld(items)],active=p))

# ---------- DOCTOR
p='drprofile'; items=[("Home",""),("Dr. Ayushi Verma",p)]
dr={"@context":"https://schema.org","@type":"Physician","@id":SITE+"/drprofile#dr-ayushi","name":"Dr. Ayushi Verma","medicalSpecialty":"Orthodontics","description":"Orthodontist at MaxAlign Dental Clinic, Marathahalli. BDS, MDS in Orthodontics and Dentofacial Orthopaedics. Certified Invisalign provider.","worksFor":{"@id":SITE+"/#clinic"},"url":SITE+"/drprofile",
 "hasCredential":[{"@type":"EducationalOccupationalCredential","credentialCategory":"degree","name":"BDS"},{"@type":"EducationalOccupationalCredential","credentialCategory":"degree","name":"MDS, Orthodontics and Dentofacial Orthopaedics"},{"@type":"EducationalOccupationalCredential","credentialCategory":"certification","name":"Certified Invisalign Provider"}]}
portrait=f'<div class="portrait"><img src="{asset(p,"img/dr-ayushi.jpg")}" alt="Dr. Ayushi Verma, orthodontist at MaxAlign Dental" width="426" height="600"><div class="tag"><b>Dr. Ayushi Verma</b>Orthodontist · BDS, MDS</div></div>'
body=f'''<section class="hero"><div class="wrap">
<div>{crumbs_html(p,items)}
<h1>Dr. Ayushi Verma, orthodontist</h1>
<p class="lead">Dr. Ayushi leads orthodontic and aesthetic care at MaxAlign. Patients know her for her gentle manner, detailed explanations and calm approach, which helps even anxious patients relax.</p>
<ul class="creds"><li><b>MDS</b>Orthodontics &amp; Dentofacial Orthopaedics</li><li><b>BDS</b>Bachelor of Dental Surgery</li><li><b>Invisalign</b>Certified Invisalign provider</li><li><b>Further training</b>Smile designing, facial aesthetics and modern orthodontic techniques</li></ul>
<div class="ctas"><a class="btn" href="#book">Book with Dr. Ayushi</a></div></div>
{portrait}</div></section>
<section class="band"><div class="wrap split" style="align-items:start"><div><h2>Her approach</h2><p class="lead">Every smile is different, so every plan is made for one patient. Dr. Ayushi explains what she sees, shows the options and the full cost, and only starts when you're comfortable.</p></div>
<div><h3>What she treats</h3><ul class="ticks" style="margin-top:14px"><li>Braces and bite correction</li><li>Invisalign and clear aligners</li><li>Smile design, whitening and veneers</li><li>Fillings, crowns and bridges</li><li>Dental implants</li><li>Root canal treatment</li></ul></div></div></section>
{moments(p)}
<section class="band2"><div class="wrap" style="max-width:760px">{booking(p, reason="Invisalign / clear aligners", heading="Book with Dr. Ayushi")}</div></section>
{visit(p)}'''
write(p,page(p,"Dr. Ayushi Verma, Orthodontist in Marathahalli | MaxAlign Dental","Meet Dr. Ayushi Verma, BDS, MDS (Orthodontics & Dentofacial Orthopaedics), certified Invisalign provider at MaxAlign Dental, Marathahalli. Book with her on WhatsApp.",body,[ORG,dr,crumbs_ld(items)],active=p,ogtype="profile"))

# ---------- APPOINTMENT
p='appointment'; items=[("Home",""),("Book an appointment",p)]
body=f'''<section class="hero"><div class="wrap">
<div>{crumbs_html(p,items)}
<h1>Book an appointment</h1>
<p class="lead">Choose what you need and a time that suits you. Your request opens in WhatsApp, and the clinic replies to confirm your slot.</p>
<ul class="creds"><li><b>Hours</b>{HOURS}, including Sundays</li><li><b>Call</b><a href="tel:{PHONE_TEL}" data-where="appointment">{PHONE_DISPLAY}</a></li><li><b>WhatsApp</b><a href="https://wa.me/{WA}" data-where="appointment">Chat with the clinic</a></li><li><b>Tooth pain?</b><span>Call us for the earliest slot today. <a href="{rel(p,'services/emergency-dental-care')}">Emergency care</a></span></li></ul>
</div>
<div class="pool">{booking(p, heading="Pick your time", h="h2")}</div></div></section>
{tour(p)}
{visit(p)}'''
write(p,page(p,"Book a Dental Appointment in Marathahalli | MaxAlign Dental","Book a dentist or orthodontist appointment at MaxAlign Dental, Marathahalli in three taps. Choose a treatment and time and confirm on WhatsApp. Open 7 days.",body,[ORG,crumbs_ld(items)]))

# ---------- PRIVACY
p='privacy'; items=[("Home",""),("Privacy",p)]
body=f'''<section class="hero" style="padding-bottom:0"><div class="wrap" style="grid-template-columns:minmax(0,1fr)"><div>{crumbs_html(p,items)}
<h1>Privacy</h1><p class="lead">How MaxAlign Dental Clinic handles information on this website.</p></div></div></section>
<section><div class="wrap" style="max-width:760px">
<h2>Booking requests</h2><p>When you use the booking form, your treatment choice, preferred time, name and mobile number are put into a WhatsApp message on your own phone. Nothing is sent until you press send in WhatsApp, and this website does not store them.</p>
<h2>How we improve the website</h2><p>We partner with Microsoft Clarity and Microsoft Advertising to capture how you use and interact with our website through behavioural metrics, heatmaps and session replay, to improve the site and our services. Website usage data is captured using first and third-party cookies and other tracking technologies to determine the popularity of pages and online activity. This information is also used for site optimisation and fraud and security purposes. The booking form is hidden from these recordings. For more about how Microsoft collects and uses your data, see the <a href="https://www.microsoft.com/privacy/privacystatement">Microsoft Privacy Statement</a>.</p>
<h2>Google Ads</h2><p>If you reach us from a Google ad, Google adds a click reference to the address so we can tell which ads bring visitors. See <a href="https://policies.google.com/technologies/ads">how Google uses information in ads</a>.</p>
<h2>Questions</h2><p>Call <a href="tel:{PHONE_TEL}">{PHONE_DISPLAY}</a> or message us on <a href="https://wa.me/{WA}">WhatsApp</a>.</p>
</div></section>'''
write(p,page(p,"Privacy | MaxAlign Dental, Marathahalli","How MaxAlign Dental Clinic handles booking requests and website usage data, including Microsoft Clarity and Google Ads.",body,[ORG,crumbs_ld(items)]))

# ---------- CONTACT
p='contact'; items=[("Home",""),("Visit and contact",p)]
body=f'''<section class="hero" style="padding-bottom:0"><div class="wrap" style="grid-template-columns:minmax(0,1fr)"><div>{crumbs_html(p,items)}
<h1>Visit MaxAlign Dental, Marathahalli</h1><p class="lead">Open every day, 10 AM to 8:30 PM. Call, WhatsApp or <a href="{rel(p,'appointment')}">book online</a>.</p>
<div class="ctas"><a class="btn" href="{rel(p,'appointment')}">Book appointment</a><a class="btn wa" href="https://wa.me/{WA}" data-where="contact">WhatsApp</a><a class="btn ghost" href="tel:{PHONE_TEL}" data-where="contact">Call {PHONE_DISPLAY}</a></div></div></div></section>
{tour(p)}
{visit(p)}'''
write(p,page(p,"Contact & Directions | MaxAlign Dental, Marathahalli","Address, hours and directions for MaxAlign Dental Clinic, Munnekollal Main Road, Marathahalli, Bengaluru 560037. Open 7 days, 10 AM to 8:30 PM. Call 093215 33345.",body,[ORG,crumbs_ld(items)],active=p))


# ---------- BLOG
p='blogs'; items=[("Home",""),("Blog",p)]
chips=''.join(f'<a class="chip" href="#{k}">{E(n)}</a>' for k,n,_,_ in blog.CATS)
secs=''
for i,(k,n,ts,tl) in enumerate(blog.CATS):
    ps=sorted([q for q in ALLPOSTS if q["cat"]==k],key=lambda q:q["date"] or "0",reverse=True)
    secs+=f'<section id="{k}" class="{"band" if i%2==0 else ""}"><div class="wrap"><div class="head"><div><h2>{E(n)}</h2></div><a class="btn ghost" href="{rel(p,ts)}">{E(tl)}</a></div><div class="cards">{"".join(post_card(p,q) for q in ps)}</div></div></section>'
body=f'''<section class="hero"><div class="wrap" style="grid-template-columns:minmax(0,1fr)"><div>{crumbs_html(p,items)}
<h1>Dental guides from MaxAlign</h1><p class="lead">Plain answers about braces, Invisalign, tooth pain, implants and everyday care, from the team at MaxAlign Dental in Marathahalli.</p>
<nav class="chips topic-chips" aria-label="Topics">{chips}</nav></div></div></section>
{secs}
{visit(p)}'''
bl={"@context":"https://schema.org","@type":"Blog","name":"MaxAlign Dental guides","url":SITE+"/blogs","publisher":{"@id":SITE+"/#clinic"},"blogPost":[{"@type":"BlogPosting","headline":q["title"],"url":SITE+"/blogs/"+q["slug"]} for q in ALLPOSTS]}
write(p,page(p,"Dental Blog: Braces, Invisalign & Tooth Care Guides | MaxAlign Dental","Guides from MaxAlign Dental, Marathahalli: braces and Invisalign cost and timelines, tooth pain, root canals, implants, whitening and everyday dental care.",body,[ORG,bl,crumbs_ld(items)],active='blogs'))

CATMAP={k:(n,ts,tl) for k,n,ts,tl in blog.CATS}
BOOKR={'ortho':"Invisalign / clear aligners",'pain':"Tooth pain / root canal",'implants':"Dental implants",'cosmetic':"Teeth whitening",'care':"Check-up / cleaning",'clinic':None}
for q in ALLPOSTS:
    p='blogs/'+q["slug"]; cn,ts,tl=CATMAP[q["cat"]]
    items=[("Home",""),("Blog","blogs"),(q["title"],p)]
    meta=' · '.join(x for x in [E(cn), nice_date(q["date"]), "MaxAlign Dental team"] if x)
    if q["old"]:
        raw=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"imported",q["slug"]+".html"),encoding="utf-8").read()
        fix={"gallery":"","about":"drprofile"}
        main=re.sub(r"\{\{REL:([^}]*)\}\}",lambda m:rel(p,fix.get(m.group(1),m.group(1))),raw)
        im=IMPORT_META[q["slug"]]["img"]
        if im: main=f'<img class="post-hero" src="{asset(p,"img/blog/"+im)}" alt="{E(q["title"])}" width="900" height="450">'+main
        sch=[]
    else:
        take=''.join(f'<li>{E(x)}</li>' for x in q["take"])
        main=f'<div class="take"><h2>In short</h2><ul>{take}</ul></div>{q["body"]}<h2>Common questions</h2>{faq_html(q["faqs"])}'
        sch=[faq_ld(q["faqs"])]
    more=[x for x in ALLPOSTS if x["cat"]==q["cat"] and x is not q][:3]
    body=f'''<article class="post"><div class="wrap post-wrap">
<header>{crumbs_html(p,items[:2])}<h1>{E(q["title"])}</h1><p class="lead">{E(q["desc"])}</p><p class="post-meta">{meta}</p></header>
<div class="post-body">{main}
<aside class="post-cta"><h2>Want a dentist to look at it?</h2><p>Book a visit at MaxAlign Dental, Marathahalli. We explain what we find and the full cost before anything starts.</p><div class="ctas"><a class="btn" href="{rel(p,"appointment")}">Book appointment</a><a class="btn ghost" href="{rel(p,ts)}">{E(tl)}</a></div></aside>
</div></div></article>
<section class="band"><div class="wrap"><h2>More on {E(cn.lower())}</h2><div class="cards" style="margin-top:24px">{"".join(post_card(p,x) for x in more)}</div></div></section>
<section class="band2"><div class="wrap" style="max-width:760px">{booking(p, reason=BOOKR[q["cat"]], heading="Book a visit")}</div></section>
{visit(p)}'''
    md=META_DESC.get(q["slug"],q["desc"])
    bp={"@context":"https://schema.org","@type":"BlogPosting","headline":q["title"],"description":md,"url":SITE+"/"+p,"mainEntityOfPage":SITE+"/"+p,"author":{"@type":"Organization","name":"MaxAlign Dental Clinic","url":SITE+"/"},"publisher":{"@id":SITE+"/#clinic"},"image":SITE+"/assets/img/og.jpg"}
    if q["date"]: bp["datePublished"]=q["date"]; bp["dateModified"]=q["date"]
    write(p,page(p,q["title"]+" | MaxAlign Dental",md,body,[ORG,bp,crumbs_ld(items)]+sch,active='blogs',ogtype="article"))

# ---------- sitemap & robots
urls=['','orthodontics','services']+[t["slug"] for t in T]+['drprofile','appointment','contact','blogs']+['blogs/'+q['slug'] for q in ALLPOSTS]
import datetime
_today=datetime.date.today().isoformat()
_pd={"blogs/"+q["slug"]:q.get("date") for q in ALLPOSTS}
sm='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>{SITE}/{u}</loc><lastmod>{_pd.get(u) or _today}</lastmod></url>\n' if u else f'  <url><loc>{SITE}/</loc><lastmod>{_today}</lastmod></url>\n' for u in urls)+'</urlset>\n'
open(os.path.join(OUT,'sitemap.xml'),'w').write(sm)
open(os.path.join(OUT,'robots.txt'),'w').write(f"User-agent: *\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\n")
print("pages:",len(urls))

# ---------- ad landing + booking flow (/book/...), noindex, not in the sitemap
import funnel
print("book pages:", funnel.build(OUT))

# ---------- list of the /book/ pages, linked from the footer; noindex like the pages it lists
_bt=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'funnel','content.json')))['treatments']
def book_cards(keys):
    return ''.join(f'<a class="card" href="{rel(p,"book/"+_bt[k]["slug"])}"><h3>{E(_bt[k]["tab"])}</h3><p>{E(_bt[k]["h1"])}</p><span class="more">Open</span></a>' for k in keys)
_ortho=[k for k in ("braces","aligners","invisalign") if k in _bt]
p='book'; items=[("Home",""),("Find my treatment",p)]
body=f'''<section class="hero"><div class="wrap" style="grid-template-columns:minmax(0,1fr)"><div>{crumbs_html(p,items)}
<h1>Find my treatment</h1><p class="lead">Choose what you need. Two quick questions, then pick a time.</p></div></div></section>
<section class="band" style="padding-top:clamp(40px,5vw,64px)"><div class="wrap"><h2>Braces and aligners</h2><div class="cards" style="margin:24px 0 56px">{book_cards(_ortho)}</div>
<h2>Other treatments</h2><div class="cards" style="margin-top:24px">{book_cards([k for k in _bt if k not in _ortho])}</div></div></section>'''
write(p,page(p,"Find My Treatment | MaxAlign Dental","Choose a treatment, answer two quick questions and pick a time at MaxAlign Dental, Marathahalli.",body,[ORG,crumbs_ld(items)]).replace('<link rel="canonical"','<meta name="robots" content="noindex, follow">\n<link rel="canonical"',1))
