/* Microsoft Clarity (free session recordings and heatmaps) plus tags that make ad visitors easy to find.
   In Clarity, filter by the custom tag source = "Google Ads", or by the smart events below.
   No names or phone numbers are sent; Clarity masks form fields by default. */
(function(){
'use strict';
var CLARITY_ID='zvtl1tptkd';
if(location.hostname!=='www.maxaligndental.com'||!CLARITY_ID)return;
if(navigator.webdriver)return;

/* Keep the booking form (treatment, name, mobile) out of recordings entirely */
[].forEach.call(document.querySelectorAll('.book, form'),function(el){el.setAttribute('data-clarity-mask','True')});

(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
 t=l.createElement(r);t.async=1;t.src='https://www.clarity.ms/tag/'+i;
 y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,'clarity','script',CLARITY_ID);
var clarity=window.clarity;
var ss=function(k,v){try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(e){return null}};
var clip=function(s,n){s=(s||'').replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n):s};

/* Where this visit came from, remembered for every page of the visit */
var q=new URLSearchParams(location.search);
var paid=q.has('gclid')||q.has('gbraid')||q.has('wbraid')||/^(cpc|ppc|paid)$/i.test(q.get('utm_medium')||'');
if(paid||!ss('ma_source')){
  var ref=document.referrer,src;
  if(paid)src='Google Ads';
  else if(/google\./i.test(ref))src='Google search or Maps';
  else if(/facebook|instagram|fb\./i.test(ref))src='Facebook or Instagram';
  else if(!ref||ref.indexOf(location.host)>-1)src='Direct';
  else src='Other website';
  ss('ma_source',src);
  ss('ma_landing',location.pathname);
  if(q.get('utm_campaign'))ss('ma_campaign',clip(q.get('utm_campaign'),100));
  if(q.get('utm_term'))ss('ma_keyword',clip(q.get('utm_term'),100));
}
var source=ss('ma_source');
clarity('set','source',source);
clarity('set','landing_page',ss('ma_landing')||location.pathname);
if(ss('ma_campaign'))clarity('set','ad_campaign',ss('ma_campaign'));
if(ss('ma_keyword'))clarity('set','ad_keyword',ss('ma_keyword'));
if(source==='Google Ads'){clarity('event','ad_visit');clarity('upgrade','Google Ads visit')}

/* What they did */
var did=function(name){clarity('event',name);clarity('set','outcome',name)};
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a');if(!a)return;
  var h=a.getAttribute('href')||'';
  if(h.indexOf('tel:')===0)did('call_click');
  else if(h.indexOf('wa.me')>-1)did('whatsapp_click');
  else if(/google\.[^/]+\/maps|maps\.app|goo\.gl\/maps/.test(h))did('directions_click');
},true);

/* Booking funnel events already pushed by site.js */
window.dataLayer=window.dataLayer||[];
var origPush=window.dataLayer.push.bind(window.dataLayer);
window.dataLayer.push=function(){
  for(var i=0;i<arguments.length;i++){var o=arguments[i];
    if(o&&o.event==='booking_start')clarity('event','booking_start');
    if(o&&o.event==='booking_request')did('booking_sent');
  }
  return origPush.apply(null,arguments);
};

/* Did the booking form come on screen? */
var box=document.querySelector('.book');
if(box&&'IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){clarity('event','saw_booking_form');io.disconnect()}},{threshold:0.5});
  io.observe(box);
}
})();
