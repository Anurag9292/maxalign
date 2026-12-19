/* MaxAlign visitor journey tracker.
   Records which page a visitor lands on (and from which ad), which sections they actually see,
   how far they scroll, what they click and where they leave. No cookies, no names, no phone numbers.
   Events go to /api/collect (proxied by vercel.json to the analytics backend). */
(function(){
'use strict';
var ENDPOINT='/api/collect', SESSION_GAP=30*60*1000;
if(navigator.webdriver||/bot|crawl|spider|lighthouse|headless/i.test(navigator.userAgent))return;
if(/[?&]ma_debug=1/.test(location.search))try{sessionStorage.setItem('ma_debug','1')}catch(e){}
if(location.hostname!=='www.maxaligndental.com'&&!(function(){try{return sessionStorage.getItem('ma_debug')}catch(e){}})())return;

var now=function(){return Date.now()};
var store=function(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
var rid=function(){var a=new Uint8Array(9);(window.crypto||window.msCrypto).getRandomValues(a);return Array.prototype.map.call(a,function(b){return('0'+b.toString(16)).slice(-2)}).join('')};
var clip=function(s,n){s=(s||'').replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n-1)+'…':s};

var q=new URLSearchParams(location.search);
var AD_KEYS=['gclid','gbraid','wbraid','utm_source','utm_medium','utm_campaign','utm_term','utm_content'];
var hasAdParam=AD_KEYS.some(function(k){return q.has(k)});

/* visitor and session */
var vid=store('ma_vid');if(!vid){vid=rid();store('ma_vid',vid)}
var sid=store('ma_sid'),last=+store('ma_last')||0;
var newSession=!sid||now()-last>SESSION_GAP||hasAdParam;
if(newSession){sid=rid();store('ma_sid',sid)}
store('ma_last',String(now()));

/* page */
var pid=rid(),t0=now(),visibleMs=0,visSince=document.visibilityState==='visible'?t0:0;
var maxDepth=0,lastSection='',sectionsSeen=0,clicks=0,left=false;

var queue=[];
var send=function(final){
  if(!queue.length)return;
  var body=JSON.stringify({v:1,vid:vid,sid:sid,pid:pid,path:location.pathname,ev:queue.splice(0,queue.length)});
  try{
    if(final&&navigator.sendBeacon&&navigator.sendBeacon(ENDPOINT,new Blob([body],{type:'text/plain'})))return;
    fetch(ENDPOINT,{method:'POST',body:body,keepalive:true,headers:{'Content-Type':'text/plain'}}).catch(function(){});
  }catch(e){}
};
var timer=null;
var track=function(type,data){
  queue.push({t:type,ts:now(),ms:now()-t0,d:data||{}});
  store('ma_last',String(now()));
  if(!timer)timer=setTimeout(function(){timer=null;send(false)},4000);
};

var device=function(){var w=window.innerWidth;return w<700?'mobile':w<1100?'tablet':'desktop'};
var pv={title:document.title,ref:document.referrer||'',device:device(),vw:window.innerWidth,vh:window.innerHeight,lang:navigator.language||''};
if(newSession){
  pv.session_start=true;
  AD_KEYS.forEach(function(k){if(q.has(k))pv[k]=clip(q.get(k),200)});
}
track('page_view',pv);

/* sections: a section counts as seen once 40% of it (or half the screen) is on screen for 1 second */
var label=function(el){
  if(el.dataset.track)return el.dataset.track;
  if(el.classList.contains('book'))return 'Booking form';
  var h=el.querySelector('h1,h2');if(h)return clip(h.textContent,60);
  if(el.tagName==='FOOTER')return 'Footer';
  return el.className?('['+el.className.split(' ')[0]+']'):'Section';
};
var secs=[].slice.call(document.querySelectorAll('main section, main .book, footer'));
var order=new Map();secs.forEach(function(s,i){order.set(s,i+1)});
if('IntersectionObserver' in window&&secs.length){
  var pending=new Map(),seen=new Set();
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      var s=e.target,vis=e.intersectionRect.height,need=Math.min(s.offsetHeight*0.4,window.innerHeight*0.5);
      if(e.isIntersecting&&vis>=need){
        if(!pending.has(s)&&!seen.has(s))pending.set(s,setTimeout(function(){
          pending.delete(s);if(seen.has(s))return;seen.add(s);sectionsSeen++;
          lastSection=label(s);track('section_view',{n:order.get(s),name:lastSection});
        },1000));
        if(seen.has(s))lastSection=label(s);
      }else if(pending.has(s)){clearTimeout(pending.get(s));pending.delete(s)}
    });
  },{threshold:[0,0.1,0.25,0.4,0.6,0.8,1]});
  secs.forEach(function(s){io.observe(s)});
}

/* scroll depth */
var marks=[25,50,75,90,100],hit={},tick=0;
var onScroll=function(){tick=0;
  var h=document.documentElement.scrollHeight-window.innerHeight;
  var p=h<=0?100:Math.min(100,Math.round(window.scrollY/h*100));
  if(p>maxDepth)maxDepth=p;
  marks.forEach(function(m){if(p>=m&&!hit[m]){hit[m]=1;track('scroll',{pct:m})}});
};
addEventListener('scroll',function(){if(!tick)tick=requestAnimationFrame(onScroll)},{passive:true});
setTimeout(onScroll,1500);

/* clicks on links, buttons and form choices */
var sectionOf=function(el){for(var n=el;n&&n!==document.body;n=n.parentElement){if(order.has(n))return label(n);if(n.tagName==='HEADER')return 'Header';if(n.classList&&n.classList.contains('dock'))return 'Bottom bar'}return ''};
document.addEventListener('click',function(e){
  if(e.target.tagName==='INPUT')return; /* the label click that caused it is already counted */
  var el=e.target.closest&&e.target.closest('a,button,summary,label.chip');if(!el)return;
  var href=el.getAttribute('href')||'',kind='link';
  if(href.indexOf('tel:')===0)kind='call';
  else if(href.indexOf('wa.me')>-1)kind='whatsapp';
  else if(href.indexOf('maps')>-1)kind='directions';
  else if(el.tagName==='SUMMARY')kind='faq_open';
  else if(el.tagName==='BUTTON')kind='button';
  else if(el.tagName==='LABEL')kind='form_choice';
  else if(/^https?:/.test(href)&&href.indexOf(location.host)<0)kind='outbound';
  var hd=el.querySelector('h2,h3,h4,b,strong');
  var text=el.getAttribute('aria-label')||(hd&&el.tagName==='A'?hd.textContent:el.textContent);
  if(kind==='form_choice'){var inp=el.querySelector('input');if(inp&&inp.name!=='reason')text=inp.name;}
  clicks++;
  var d={kind:kind,text:clip(text,80),section:sectionOf(el)};
  if(href&&kind!=='call'&&kind!=='whatsapp')d.href=clip(href,160);
  if(el.dataset.where)d.where=el.dataset.where;
  track('click',d);
  if(kind==='call'||kind==='whatsapp'||kind==='outbound'||kind==='directions')send(true);
},true);

/* booking funnel events already pushed by site.js */
window.dataLayer=window.dataLayer||[];
var origPush=window.dataLayer.push.bind(window.dataLayer);
window.dataLayer.push=function(){
  for(var i=0;i<arguments.length;i++){var o=arguments[i];
    if(o&&(o.event==='booking_start'||o.event==='booking_request'))track(o.event,o.reason?{reason:clip(o.reason,60)}:{});
  }
  return origPush.apply(null,arguments);
};

/* leaving: note the section in the middle of the screen at that moment */
var onScreen=function(){
  var mid=window.innerHeight/2;
  for(var i=0;i<secs.length;i++){var r=secs[i].getBoundingClientRect();if(r.top<=mid&&r.bottom>=mid&&!secs[i].classList.contains('book'))return label(secs[i])}
  return lastSection;
};
var reported=-1;
var leave=function(){
  if(visSince){visibleMs+=now()-visSince;visSince=0}
  var vs=Math.round(visibleMs/1000);
  if(vs===reported&&left){send(true);return}
  reported=vs;
  track(left?'page_hide':'page_leave',{visible_s:vs,max_scroll:maxDepth,last_section:onScreen(),sections_seen:sectionsSeen,clicks:clicks});
  left=true;
  send(true);
};
document.addEventListener('visibilitychange',function(){
  if(document.visibilityState==='hidden')leave();
  else{visSince=now();store('ma_last',String(now()))}
});
addEventListener('pagehide',function(){if(!left)leave()});
})();
