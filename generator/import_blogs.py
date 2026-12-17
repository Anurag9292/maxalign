"""One-off: turn the saved copy of the old site's blog posts into clean HTML fragments for the new template."""
import os, re, shutil, urllib.parse, json
from bs4 import BeautifulSoup, Comment, NavigableString
import blog
SRC='/home/user/backup/site/www.maxaligndental.com/'
OUT='/home/user/gen/imported/'; IMG='/home/user/gen/assets/img/blog/'
os.makedirs(OUT,exist_ok=True); os.makedirs(IMG,exist_ok=True)
KEEP={'h2','h3','h4','p','ul','ol','li','a','strong','b','em','i','br','table','thead','tbody','tr','th','td','blockquote'}
meta={}
for slug,title,*_ in blog.OLD:
    t=open(SRC+'blogs/'+slug+'.html',encoding='utf-8').read()
    s=BeautifulSoup(t,'html.parser'); art=s.find('article')
    for c in art.find_all(string=lambda x:isinstance(x,Comment)): c.extract()
    # hero image
    im=art.find('img'); img=None
    if im:
        m=re.search(r'url=([^&]+)', im.get('src',''))
        p=urllib.parse.unquote(m.group(1)) if m else im.get('src','')
        f=SRC+p.lstrip('/')
        if os.path.exists(f):
            ext=os.path.splitext(f)[1]; img=slug+ext; shutil.copy(f,IMG+img)
    for x in art.find_all('img'): x.decompose()
    for x in art.find_all(['script','style','button','svg','form','input']): x.decompose()
    # drop a heading that just repeats the title
    live_h1=(s.find('h1').get_text(' ',strip=True) if s.find('h1') else title)
    for h in art.find_all(['h1','h2']):
        if h.get_text(' ',strip=True).lower() in (live_h1.lower(), title.lower()): h.decompose(); break
    # heading levels: make the top level used an h2
    levels=sorted({int(h.name[1]) for h in art.find_all(re.compile('^h[1-6]$'))})
    shift=(levels[0]-2) if levels else 0
    for h in art.find_all(re.compile('^h[1-6]$')):
        h.name='h%d'%min(4,max(2,int(h.name[1])-shift))
    for x in art.find_all(True):
        if x.name=='a':
            href=x.get('href','')
            m=re.match(r'https?://(?:www\.)?maxaligndental\.com(/[^#?]*)?',href)
            x.attrs={}
            if m or href.startswith('/'):
                path=(m.group(1) if m else href) or '/'
                x['href']='{{REL:'+path.strip('/')+'}}'
            elif href.startswith(('http','tel:','mailto:')):
                x['href']=href
                if href.startswith('http'): x['rel']='noopener'
            else: x.unwrap()
        elif x.name in KEEP: x.attrs={}
        else: x.unwrap()
    html=art.decode_contents()
    html=re.sub(r'<p>\s*</p>','',html); html=re.sub(r'<table>','<div class="tbl"><table>',html); html=html.replace('</table>','</table></div>')
    open(OUT+slug+'.html','w',encoding='utf-8').write(html.strip())
    words=len(BeautifulSoup(html,'html.parser').get_text(' ').split())
    meta[slug]=dict(img=img,words=words,h1=live_h1)
    print(slug[:50].ljust(50),words,img)
json.dump(meta,open(OUT+'_meta.json','w'),indent=1)
