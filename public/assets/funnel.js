/* MaxAlign ad booking flow. Built from generator/funnel/; edit there, not in public/. */
{
const I={ /* small line icons */
 tooth:'<path d="M7 4c-2.5 0-3.6 2.2-3.4 4.8.2 2.5 1 4 1.4 6.4.4 2.4.8 4.8 2 4.8 1.5 0 1.3-4.5 3-4.5s1.5 4.5 3 4.5c1.2 0 1.6-2.4 2-4.8.4-2.4 1.2-3.9 1.4-6.4C16.6 6.2 15.5 4 13 4c-1.5 0-2 .8-3 .8S8.5 4 7 4z"/>',
 gap:'<path d="M5 5h4v12H5zM13 5h4v12h-4z"/>',
 arrow:'<path d="M4 12h14M13 7l5 5-5 5"/>',
 bite:'<path d="M3 9h16M3 13h16M7 9V6M11 9V6M15 9V6M7 13v3M11 13v3M15 13v3"/>',
 eye:'<path d="M2 11s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><circle cx="11" cy="11" r="2.5"/>',
 clock:'<circle cx="11" cy="11" r="8"/><path d="M11 7v4l3 2"/>',
 rupee:'<path d="M6 5h10M6 9h10M8 5c4 0 5 2 5 4s-2 4-5 4h-1l6 6"/>',
 help:'<circle cx="11" cy="11" r="8"/><path d="M8.8 8.8a2.3 2.3 0 1 1 3 2.2c-.6.3-.8.8-.8 1.5M11 15.5v.2"/>',
 bolt:'<path d="M12 2L5 12h6l-1 8 7-10h-6z"/>',
 hot:'<path d="M11 3c2 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3 0-5 1-8z"/>',
 swell:'<path d="M4 15c2-6 12-6 14 0"/><circle cx="11" cy="9" r="3"/>',
 doc:'<rect x="5" y="3" width="12" height="16" rx="2"/><path d="M8 8h6M8 12h6M8 16h3"/>',
 cal:'<rect x="3" y="5" width="16" height="14" rx="2"/><path d="M3 9h16M7 3v4M15 3v4"/>',
 search:'<circle cx="9.5" cy="9.5" r="5.5"/><path d="M14 14l5 5"/>',
 child:'<circle cx="11" cy="6" r="3"/><path d="M6 20c0-4 2-7 5-7s5 3 5 7"/>',
 spark:'<path d="M11 2v5M11 15v5M2 11h5M15 11h5M5 5l3 3M14 14l3 3M17 5l-3 3M8 14l-3 3"/>',
 drop:'<path d="M11 3c3 4 6 7 6 10a6 6 0 0 1-12 0c0-3 3-6 6-10z"/>',
 wind:'<path d="M3 8h10a3 3 0 1 0-3-3M3 13h14a3 3 0 1 1-3 3"/>',
 crown:'<path d="M3 16l2-9 4 4 2-6 2 6 4-4 2 9z"/>',
 broken:'<path d="M7 4c-2.5 0-3.6 2.2-3.4 4.8C4 13 6 20 7.5 20c1.5 0 1.3-4.5 3-4.5M13 4c2.5 0 3.6 2.2 3.4 4.8-.4 4.2-2.4 11.2-3.9 11.2M10 4l1.5 3-2 2 2 3"/>',
 pin:'<path d="M11 20s-6-5.5-6-10a6 6 0 0 1 12 0c0 4.5-6 10-6 10z"/><circle cx="11" cy="10" r="2"/>'
};
const ic=n=>`<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;

/* Ad booking flow: landing → 2 questions → plan → doctor → time → details → WhatsApp request.
   Content comes from window.FUNNEL (built from generator/funnel/content.json). */
const F=window.FUNNEL,t=F.t,IMG=F.img;
const WA_NUM='919321533345',PHONE='093215 33345',TEL='tel:+919321533345',WA='https://wa.me/'+WA_NUM,MAPS='https://maps.google.com/maps?cid=14929642138053355949';
const ADDR='Anjanadri Krest, 1st floor, Munnekollal Main Road, Marathahalli, Bengaluru 560037';
const STEPS=['land','q1','q2','plan','trust','time','details','done'];
const S={i:0,ls:0,a1:null,a2:null,day:0,slot:null,name:'',phone:'',note:''};
const app=document.getElementById('app'),toastEl=document.getElementById('toast');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const g=window.gsap&&!reduce?window.gsap:null;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
window.dataLayer=window.dataLayer||[];
const track=(event,data)=>{try{window.dataLayer.push(Object.assign({event,treatment:t.slug},data||{}));if(window.gtag)window.gtag('event',event,Object.assign({treatment:t.slug},data||{}))}catch(e){}};

/* clinic time (IST), whatever the visitor's phone is set to */
const istNow=()=>{const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()),o={};p.forEach(x=>o[x.type]=x.value);return{y:+o.year,m:+o.month,d:+o.day,min:+o.hour*60+ +o.minute}};
const OPEN=600,CLOSE=1230,LAST=1200;
const isOpen=()=>{const n=istNow().min;return n>=OPEN&&n<CLOSE};
const days=()=>{const n=istNow(),out=[];for(let k=0;k<7;k++){const dt=new Date(Date.UTC(n.y,n.m-1,n.d+k));out.push({k,wd:k===0?'Today':k===1?'Tmrw':dt.toLocaleDateString('en-IN',{weekday:'short',timeZone:'UTC'}),dn:dt.getUTCDate(),long:dt.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'})})}return out};
const slotsFor=k=>{const n=istNow().min,out=[];for(let m=OPEN;m<=LAST;m+=30)out.push({m,off:k===0&&m<n+45});return out};
const fmt=m=>{let h=Math.floor(m/60),mm=m%60,ap=h>=12?'PM':'AM';h=h%12||12;return `${h}:${String(mm).padStart(2,'0')} ${ap}`};

const opt1=()=>S.a1!=null?t.q1.o[S.a1]:null,opt2=()=>S.a2!=null?t.q2.o[S.a2]:null;
const urgent=()=>!!(opt2()&&opt2()[3]&&opt2()[3].urgent);
const planName=()=>{const o=opt2(),x=o&&o[3]&&o[3].alt;return x&&t.alt&&t.alt[x]||t.plan};
const reason=()=>t.reason+(opt1()?` (${opt1()[0]})`:'');
const skipped=k=>urgent()&&(k==='plan'||k==='trust');

const waIcon='<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3z"/></svg>';
const phIcon='<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="M5.6 2.5l2.2 2.6c.4.5.4 1.1 0 1.6L6.6 8.1a11 11 0 0 0 5.3 5.3l1.4-1.2c.5-.4 1.1-.4 1.6 0l2.6 2.2c.5.4.6 1.1.2 1.6l-1 1.3c-.6.7-1.5 1-2.4.8C8.5 17 3 11.5 1.9 5.7c-.2-.9.1-1.8.8-2.4l1.3-1c.5-.4 1.2-.3 1.6.2z"/></svg>';
const hdr=(back=true)=>`<div class="top">${back?`<button class="back" data-go="back" aria-label="Back"><svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`:''}<a href="/" aria-label="MaxAlign Dental home" style="margin-right:auto"><img class="logo" src="${IMG}logo.png" alt="MaxAlign Dental" width="97" height="30"></a><a class="ibtn wa" href="${WA}" target="_blank" rel="noopener" data-where="funnel-header" aria-label="WhatsApp the clinic">${waIcon}</a><a class="ibtn" href="${TEL}" data-where="funnel-header" aria-label="Call ${PHONE}">${phIcon}</a></div>`;
const prog=(n,label)=>`<div class="prog" role="progressbar" aria-valuemin="0" aria-valuemax="6" aria-valuenow="${n}" aria-label="Booking progress"><i style="width:${n/6*100}%"></i></div><p class="stepl">${label} · Step ${n} of 6</p>`;
const dock=(main,extra='')=>`<div class="dock">${main}${extra}</div>`;
const sceneBox=cap=>F.scene?`<div class="scene-card">${F.scene}<p class="scap">${esc(cap)}</p><button class="replay" data-replay type="button">Replay</button></div>`:'';
const ba=(pair,labels,ratio)=>`<div class="ba" style="--p:50%${ratio?';aspect-ratio:'+ratio:''}"><img src="${IMG+pair[0]}" alt="${esc(labels[0])}" loading="lazy"><img class="af" src="${IMG+pair[1]}" alt="${esc(labels[1])}" loading="lazy"><span class="hd"></span><span class="lb l">${esc(labels[0])}</span><span class="lb r">${esc(labels[1])}</span><input type="range" min="0" max="100" value="50" aria-label="Slide to compare before and after"></div>`;
const storyFor=()=>{const ids=t.stories||[];const id=ids[S.a1??0]||ids[0];return id&&F.stories[id]||null};
const storyBlock=()=>{const st=storyFor();
 if(!st){if(t.ba)return `<h3>A case from the clinic</h3>${ba(t.ba,t.ba.slice(2),t.baR)}<p class="tiny" style="margin-top:8px">${esc(t.baCap)}</p>`;
  if(t.solo)return `<h3>At the clinic</h3><div class="solo"><img src="${IMG+t.solo[0]}" alt="" loading="lazy"></div><p class="tiny" style="margin-top:8px">${esc(t.solo[1])}</p>`;return ''}
 return `<h3>${st.you?'How it usually goes':'A patient like you'}</h3><div class="story"><p class="sq">${esc(st.title)}</p><p class="tiny" style="margin:0 0 10px">${esc(st.who)} · ${esc(st.time)}</p>
 <div class="rail chap" data-rail-box tabindex="0" aria-label="Their story, chapter by chapter">${st.ch.map(([h,img,txt],n)=>`<figure><img src="${IMG+img}" alt="" loading="lazy"><figcaption><b>${n+1}. ${esc(h)}</b>${esc(txt)}</figcaption></figure>`).join('')}</div>
 <div class="railnav"><span class="tiny" style="margin-right:auto">Swipe through the journey</span><button data-rail="-1" aria-label="Previous chapter">‹</button><button data-rail="1" aria-label="Next chapter">›</button></div>
 ${st.compare?ba(st.compare,st.labels,st.ratio):''}</div>`};
/* stories on the landing page, one tab per problem; only for treatments with "landStories" */
const landStory=()=>{const L=t.landStories;if(!L)return '';const [id,,head]=L.tabs[S.ls],st=F.stories[id];
 return `<section class="lstory" aria-label="${esc(L.h)}"><h2>${esc(L.h)}</h2><p class="lsub">${esc(L.sub)}</p>
 <div class="ltabs" role="group" aria-label="Choose a problem">${L.tabs.map((x,k)=>`<button type="button" data-ls="${k}" aria-pressed="${S.ls===k}">${esc(x[1])}</button>`).join('')}</div>
 <p class="sq">${esc(head)}</p><p class="tiny" style="margin:0 0 10px">${esc(st.who)} · ${esc(st.time)}</p>
 ${st.compare?ba(st.compare,st.labels,'2/1'):`<div class="solo${st.cover?' cover':''}"><img src="${IMG+(st.cover||st.ch[0][1])}" alt="" loading="lazy"></div>`}
 <div class="rail chap${st.cover?' pics':''}" data-rail-box tabindex="0" aria-label="The journey, chapter by chapter">${st.ch.map(([h,img,txt],n)=>`<figure><img src="${IMG+img}" alt="" loading="lazy"><figcaption><b>${n+1}. ${esc(h)}</b>${esc(txt)}</figcaption></figure>`).join('')}</div>
 <div class="railnav"><span class="tiny" style="margin-right:auto">Swipe through the journey</span><button data-rail="-1" aria-label="Previous chapter">‹</button><button data-rail="1" aria-label="Next chapter">›</button></div></section>`};
/* Google reviews on the landing page; each card opens that review on Google */
const revUrl=id=>`https://www.google.com/maps/reviews/data=!4m6!14m5!1m4!2m3!1s${id}!2m1!1s0x3bae135075e27577:0xcf30be6c865fa9ad?hl=en`;
/* a treatment can set its own wording in "reviewText" */
const RT=Object.assign({h:'What patients say on Google',by:' from ',link:'Read the full review on Google'},t.reviewText);
const reviews=()=>!F.reviews.length?'':`<section class="revs" aria-label="Google reviews"><h2>${esc(RT.h)}</h2><p class="lsub"><b>4.9</b> <span class="st" aria-hidden="true">★★★★★</span>${esc(RT.by)}<a href="${MAPS}" target="_blank" rel="noopener">160 Google reviews</a></p>
 <div class="rail revrail" data-rail-box tabindex="0" aria-label="Reviews">${F.reviews.map(r=>`<a class="rev" href="${revUrl(r.id)}" target="_blank" rel="noopener" data-review="${esc(r.name)}"><span class="who"><span class="av" aria-hidden="true">${r.photo?`<img src="${IMG+r.photo}" alt="" loading="lazy">`:esc(r.name[0].toUpperCase())}</span><span><b>${esc(r.name)}</b><small>${esc(r.for)}</small></span></span><span class="st" role="img" aria-label="5 stars">★★★★★</span>${r.text?`<q>${esc(r.text)}</q>`:`<span class="gist">${esc(r.gist)}</span>`}<span class="go">${esc(RT.link)}</span></a>`).join('')}</div>
 <div class="railnav"><span class="tiny" style="margin-right:auto">Swipe for more reviews</span><button data-rail="-1" aria-label="Previous review">‹</button><button data-rail="1" aria-label="Next review">›</button></div></section>`;
const optBtn=(o,k,cur,key)=>`<button class="opt${o[3]&&o[3].urgent?' urgent':''}" data-${key}="${k}" aria-pressed="${cur===k}"><span class="ic">${ic(o[2])}</span><span><b>${esc(o[0])}</b><small>${esc(o[1])}</small></span><span class="tick"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 7.5l2.6 2.6L11 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span></button>`;

const V={
 land:()=>{const open=isOpen();return `${hdr(false)}<div class="hero"><img src="${IMG+t.hero}" alt="Dr. Ayushi Verma at MaxAlign Dental, Marathahalli" fetchpriority="high"><div class="chips"><span class="hpill"><span class="st">★★★★★</span>4.9 · 160 Google reviews</span><span class="hpill"><span class="dot${open?'':' shut'}"></span>${open?'Open now till 8:30 PM':'Opens 10 AM'}</span></div><h1>${esc(t.h1)}</h1></div>
  <div class="pad grow"><p class="lead" style="margin-top:14px">${esc(t.lead)}</p><div class="facts">${t.facts.map(([b,s])=>`<div><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join('')}</div>${landStory()}${reviews()}${sceneBox(t.sceneCap)}
  <p class="more"><a href="/${t.more}">Read more about this treatment</a></p></div>
  ${dock(`<button class="btn" data-go="next">Find my treatment · 30 sec ${ic('arrow')}</button>`,`<div class="row2"><a class="btn ghost" href="${TEL}" data-where="funnel-land">${phIcon} Call</a><button class="btn ghost" data-go="time">Skip to booking</button></div>`)}`},
 q1:()=>`${hdr()}${prog(1,'About you')}<div class="pad grow"><h2 class="qh">${esc(t.q1.h)}</h2><p class="qs">Tap one. It helps Dr. Ayushi prepare for your visit.</p><div class="opts">${t.q1.o.map((o,k)=>optBtn(o,k,S.a1,'a1')).join('')}</div></div>`,
 q2:()=>`${hdr()}${prog(2,'About you')}<div class="pad grow"><h2 class="qh">${esc(t.q2.h)}</h2><p class="qs">${opt1()?`You chose <b>${esc(opt1()[0].toLowerCase())}</b>. One more.`:'One more question.'}</p><div class="opts">${t.q2.o.map((o,k)=>optBtn(o,k,S.a2,'a2')).join('')}</div></div>`,
 plan:()=>{const tags=[opt1()&&opt1()[0],opt2()&&opt2()[0]].filter(Boolean);return `${hdr()}${prog(3,'Your plan')}<div class="pad grow">
  <div class="match"><small>What usually happens</small><h2>${esc(planName())}</h2><p>${esc(t.time)} · ${esc(t.visits)}</p>${tags.length?`<div class="tags">${tags.map(s=>`<span>${esc(s)}</span>`).join('')}</div>`:''}</div>
  ${sceneBox(t.sceneCap)}
  <h3>Step by step</h3><ol class="steps">${t.steps.map(([b,s],k)=>`<li><i>${k+1}</i><div><b>${esc(b)}</b><span>${esc(s)}</span></div></li>`).join('')}</ol>
  ${storyBlock()}
  <div class="cost">${ic('rupee')}<div><b>Cost</b><br>Dr. Ayushi explains your options and the full cost at your first visit, before anything starts.</div></div></div>
  ${dock(`<button class="btn" data-go="next">Who will treat me? ${ic('arrow')}</button>`)}`},
 trust:()=>`${hdr()}${prog(4,'Your clinic')}<div class="pad grow"><h2 class="qh">You'll see Dr. Ayushi Verma</h2>
  <div class="doc"><img src="${IMG}dr-ayushi.jpg" alt="Dr. Ayushi Verma"><div><h2>Dr. Ayushi Verma</h2><p class="tiny" style="margin:0">MDS, Orthodontics and Dentofacial Orthopaedics</p><div class="creds"><span>MDS</span><span>BDS</span><span>Certified Invisalign provider</span></div></div></div>
  <a class="rating" href="${MAPS}" target="_blank" rel="noopener"><b>4.9</b><div><span class="st">★★★★★</span><small>160 reviews on Google. Read them on Maps.</small></div></a>
  <h3>Inside the clinic</h3><div class="rail" data-rail-box tabindex="0" aria-label="Clinic photos">${F.clinic.map(([f,c])=>`<figure><img src="${IMG+f}" alt="${esc(c)}" loading="lazy"><figcaption>${esc(c)}</figcaption></figure>`).join('')}</div>
  <div class="railnav"><button data-rail="-1" aria-label="Previous photo">‹</button><button data-rail="1" aria-label="Next photo">›</button></div>
  <ul class="why"><li>The same doctor plans and checks your treatment</li><li>Options and full cost explained before you decide</li><li>Open every day, 10 AM to 8:30 PM, including Sundays</li></ul>
  <p class="more"><a href="/drprofile">Dr. Ayushi's full profile</a></p></div>
  ${dock(`<button class="btn" data-go="next">Pick a time ${ic('arrow')}</button>`)}`,
 time:()=>{const ds=days();if(slotsFor(0).every(s=>s.off)&&S.day===0)S.day=1;const sl=slotsFor(S.day);
  const parts=[['Morning',m=>m<720],['Afternoon',m=>m>=720&&m<1020],['Evening',m=>m>=1020]];const first=sl.find(s=>!s.off);
  const banner=urgent()?`<div class="fast">${ic('bolt')}${S.day===0?`<div><b>We'll see you today.</b> Today's earliest times are first. You can tell the doctor everything when you arrive.</div>`:`<div><b>We're closed for tonight.</b> Tomorrow's earliest times are first. For bad swelling or pain, <a href="${WA}" target="_blank" rel="noopener" data-where="funnel-urgent">WhatsApp us now</a> and we'll advise.</div>`}</div>`:'';
  return `${hdr()}${prog(5,'Time')}<div class="pad grow"><h2 class="qh">When suits you?</h2>${banner}<p class="qs">Open every day, 10 AM to 8:30 PM. Pick your preferred time; the clinic confirms it.</p>
  <div class="days" role="group" aria-label="Day">${ds.map(d=>{const full=d.k===0&&slotsFor(0).every(s=>s.off);return `<button class="day" data-day="${d.k}" aria-pressed="${S.day===d.k}" ${full?'disabled':''}><small>${d.wd}</small><b>${d.dn}</b></button>`}).join('')}</div>
  ${parts.map(([n,f])=>{const xs=sl.filter(s=>f(s.m)&&!s.off);if(!xs.length)return '';return `<p class="part">${n}${first&&xs.includes(first)&&S.day===0?' <span class="soon">Earliest today</span>':''}</p><div class="slots">${xs.map(s=>`<button class="slot" data-slot="${s.m}" aria-pressed="${S.slot===s.m}">${fmt(s.m)}</button>`).join('')}</div>`}).join('')}</div>
  ${dock(`<button class="btn" data-go="next" ${S.slot==null?'disabled':''}>${S.slot==null?'Choose a time':contLabel()}</button>`)}`},
 details:()=>{const d=days()[S.day];return `${hdr()}${prog(6,'Your details')}<div class="pad grow"><h2 class="qh">Almost there</h2>
  <div class="recap">${ic('cal')}<div><b>${esc(d.long)}, ${fmt(S.slot)}</b><br>${esc(planName())}</div><button data-go="time" type="button">Change</button></div>
  <form id="f" novalidate data-clarity-mask="True"><label class="field"><span>Your name</span><input id="nm" autocomplete="name" value="${esc(S.name)}"></label>
  <label class="field"><span>Mobile number</span><span class="ph"><em>+91</em><input id="pn" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="16" value="${esc(S.phone)}" placeholder="98xxxxxxxx"></span></label>
  <label class="field"><span>Anything we should know? <span class="tiny">(optional)</span></span><textarea id="nt" rows="2" placeholder="e.g. sensitive to cold">${esc(S.note)}</textarea></label>
  <p class="err" id="er" role="alert"></p></form>
  <p class="tiny">Next, WhatsApp opens with your request ready to send. We only use your number for this appointment.</p></div>
  ${dock(`<button class="btn wa" data-go="submit">${waIcon} Request on WhatsApp</button>`,`<a class="btn ghost" href="${TEL}" data-where="funnel-details">${phIcon} Or call ${PHONE}</a>`)}`},
 done:()=>{const d=days()[S.day];return `${hdr(false)}<div class="pad center">
  <svg class="ok" viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="40"/><path d="M26 43l11 11 21-24" pathLength="1"/></svg>
  <h2 class="qh" style="margin-top:6px">Almost done, ${esc(S.name.split(' ')[0])}</h2><p class="qs" style="margin-bottom:0">Send the message in WhatsApp and the clinic will confirm your time, usually within working hours.</p></div>
  <div class="pad grow"><a class="btn wa" id="send" href="${waUrl()}" target="_blank" rel="noopener" data-where="funnel-done">${waIcon} Send on WhatsApp</a>
  <div class="ticket"><div class="tt"><div><small>Your request</small><b>${esc(d.long.split(',')[0])}, ${fmt(S.slot)}</b></div><span class="status req">Awaiting confirmation</span></div>
  <dl><dt>For</dt><dd>${esc(planName())}${opt1()?`<br><span class="tiny">${esc(opt1()[0])}</span>`:''}</dd><dt>Date</dt><dd>${esc(d.long)}</dd><dt>Doctor</dt><dd>Dr. Ayushi Verma, MDS</dd><dt>Where</dt><dd>${esc(ADDR)}</dd><dt>Name</dt><dd>${esc(S.name)} · +91 ${esc(S.phone)}</dd></dl></div>
  <div class="row2"><a class="btn ghost" href="${MAPS}" target="_blank" rel="noopener">${ic('pin')} Directions</a><a class="btn ghost" href="${TEL}" data-where="funnel-done">${phIcon} Call</a></div>
  <h3 style="margin-top:20px">What happens at your visit</h3><ol class="steps"><li><i>1</i><div><b>Arrive 5 minutes early</b><span>First floor, Anjanadri Krest, Munnekollal Main Road.</span></div></li><li><i>2</i><div><b>Check-up</b><span>Dr. Ayushi examines your teeth and shows you what she sees on screen.</span></div></li><li><i>3</i><div><b>Your options and cost</b><span>Everything explained. You decide, with no pressure.</span></div></li></ol>
  <button class="again" data-go="edit">Change my details</button></div>`}
};
const contLabel=()=>{const d=days()[S.day];return `Continue with ${d.k===0?'today':d.k===1?'tomorrow':d.wd}, ${fmt(S.slot)}`};
const waUrl=()=>{const d=days()[S.day];const text=`Hi MaxAlign, I'd like to book an appointment.\nFor: ${reason()}${opt2()?`\nPriority: ${opt2()[0]}`:''}\nPreferred time: ${d.long} at ${fmt(S.slot)}\nName: ${S.name}\nMobile: ${S.phone}${S.note?`\nNote: ${S.note}`:''}`;return `${WA}?text=${encodeURIComponent(text)}`};

/* rendering, with the browser's Back button moving between steps */
let cur=null,tls=[];
const sceneTl=svg=>{if(!g||!svg)return null;const q=s=>[...svg.querySelectorAll(s)];const C={accent:'#2f7a74',red:'#d9534f',white:'#ffffff',stain:'#f0dc8c',gum:'#f3b9b3',sore:'#e0625c'},O={transformOrigin:'50% 50%'},EASE='power3.out';
 const crooked=[[-14,8],[10,-6],[-8,10],[12,-5],[-10,7]],bent={rotation:i=>crooked[i][0],y:i=>crooked[i][1],...O};
 const tl=g.timeline({repeat:-1,repeatDelay:2.2,delay:.5});
 const F={aligners(){tl.fromTo(q('.tray'),{y:-120,opacity:0},{y:0,opacity:1,duration:.8,ease:EASE},.4).fromTo(q('.tk'),bent,{rotation:0,y:0,duration:1.4,ease:'power2.inOut',stagger:.08},'>-0.1')},
  braces(){tl.fromTo(q('.br'),{scale:0,...O},{scale:1,duration:.4,ease:EASE,stagger:.08},.3).fromTo(q('.wire'),{strokeDashoffset:1},{strokeDashoffset:0,duration:.8,ease:'power2.inOut'}).fromTo(q('.tk'),bent,{rotation:0,y:0,duration:1.5,ease:'power2.inOut',stagger:.08})},
  rootcanal(){const cn=q('.canal'),ch=q('.chamber');tl.set(cn,{stroke:C.red,strokeDashoffset:0},0).set(ch,{fill:C.red},0).set(q('.cap'),{y:-90,opacity:0},0).to(ch,{scale:1.2,...O,duration:.22,yoyo:true,repeat:3},.3).to(cn,{strokeDashoffset:1,duration:.7,ease:'power2.in'}).to(ch,{fill:'#dfe9ea',duration:.4},'<').set(cn,{stroke:C.accent}).to(cn,{strokeDashoffset:0,duration:.8,ease:'power2.out'}).to(ch,{fill:C.accent,duration:.4},'<.3').to(q('.cap'),{y:0,opacity:1,duration:.8,ease:EASE})},
  implant(){tl.fromTo(q('.screw'),{y:-130,opacity:0},{y:0,opacity:1,duration:1.1,ease:'power2.out'},.3).to(q('.screw'),{scaleX:.78,...O,duration:.11,yoyo:true,repeat:7},'<.15').fromTo(q('.crown'),{y:-120,opacity:0},{y:0,opacity:1,duration:.85,ease:EASE},'>.15')},
  whitening(){tl.fromTo(q('.wt'),{fill:C.stain},{fill:C.white,duration:1.5,ease:'power1.inOut'},.5).fromTo(q('.sweep'),{x:0,opacity:.8},{x:330,opacity:.8,duration:1.2,ease:'power1.inOut'},.5).set(q('.sweep'),{opacity:0})},
  filling(){tl.set(q('.patch'),{scale:0,...O},0).set(q('.badge'),{scale:0,...O},0).set(q('.cavity'),{opacity:1,scale:1,...O},0).to(q('.cavity'),{scale:1.15,duration:.25,yoyo:true,repeat:1},.4).to(q('.cavity'),{scale:0,opacity:0,duration:.6,ease:'power2.in'}).to(q('.patch'),{scale:1,duration:.5,ease:EASE}).to(q('.badge'),{scale:1,duration:.5,ease:EASE})},
  gum(){tl.set(q('.gm'),{fill:C.sore,scaleY:1.1,transformOrigin:'50% 100%'},0).fromTo(q('.tartar'),{opacity:1,scale:1,...O},{opacity:0,scale:0,duration:.35,stagger:.2},.7).to(q('.gm'),{fill:C.gum,scaleY:1,duration:1.1,ease:'power2.out'},'>-0.1')},
  emergency(){tl.set(q('.crack'),{strokeDashoffset:0},0).set(q('.pill'),{scale:0,...O},0).fromTo(q('.ring'),{scale:.6,opacity:.9,...O},{scale:1.15,opacity:0,duration:.9,stagger:.25,repeat:1},.2).to(q('.pill'),{scale:1,duration:.5,ease:EASE},'>-0.5').to(q('.crack'),{strokeDashoffset:1,duration:.7,ease:'power2.inOut'},'>.1')}};
 (F[svg.dataset.scene]||(()=>{}))();const sp=q('.sp');if(sp.length)tl.fromTo(sp,{scale:0,...O},{scale:1,duration:.45,ease:EASE,stagger:.12},'>-0.25');return tl};
const render=(dir=1)=>{
 const key=STEPS[S.i],el=document.createElement('section');el.className='scr';el.dataset.step=key;el.innerHTML=V[key]();
 app.insertBefore(el,toastEl);tls.forEach(x=>x.kill());tls=[];
 const old=cur;cur=el;if(old)old.remove();window.scrollTo(0,0);
 if(g&&old){g.fromTo(el,{x:dir*40,opacity:0},{x:0,opacity:1,duration:.4,ease:'power3.out',clearProps:'transform,opacity'});
  g.from(el.querySelectorAll('.qh,.qs,.opt,.match,.scene-card,.steps li,.doc,.rating,.day,.slot,.field,.ticket'),{opacity:0,y:12,duration:.4,ease:'power3.out',stagger:.03,delay:.1,clearProps:'all'})}
 if(g&&key==='land'){const h1=el.querySelector('.hero h1');g.from(h1,{opacity:0,y:24,duration:.7,delay:.2,ease:'power4.out'});g.fromTo(el.querySelector('.hero img'),{scale:1.1},{scale:1,duration:1.4,ease:'power2.out'})}
 const ok=el.querySelector('.ok');if(g&&ok){g.from(ok,{scale:.3,opacity:0,duration:.6,ease:'back.out(2)',delay:.2,transformOrigin:'50% 50%'});g.fromTo(ok.querySelector('path'),{strokeDasharray:1,strokeDashoffset:1},{strokeDashoffset:0,duration:.5,delay:.6,ease:'power2.out'})}
 el.querySelectorAll('.scene').forEach(s=>{const x=sceneTl(s);if(x)tls.push(x)});
 track('funnel_step',{step:key});
 const f=el.querySelector('h2.qh');if(f&&old){f.setAttribute('tabindex','-1');f.focus({preventScroll:true})}
};
const go=(i,dir=1,push=true)=>{S.i=Math.max(0,Math.min(STEPS.length-1,i));if(push)history.pushState({i:S.i,s:{...S}},'');render(dir)};
const nextI=()=>{let j=S.i+1;while(j<STEPS.length-1&&skipped(STEPS[j]))j++;return j};
const idx=k=>STEPS.indexOf(k);
addEventListener('popstate',e=>{const st=e.state;if(st&&typeof st.i==='number'){const dir=st.i<S.i?-1:1;Object.assign(S,st.s||{},{i:st.i});render(dir)}else{S.i=0;render(-1)}});
const toast=m=>{toastEl.textContent=m;toastEl.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>toastEl.classList.remove('on'),2600)};

app.addEventListener('click',e=>{
 const rv=e.target.closest('[data-review]');if(rv)track('review_open',{review:rv.dataset.review});
 const b=e.target.closest('button,[data-go]');if(!b||!cur.contains(b))return;
 const gv=b.dataset.go;
 if(gv==='next'){if(STEPS[S.i]==='time'&&S.slot==null)return;go(nextI(),1)}
 else if(gv==='back')history.back();
 else if(gv==='time'){if(STEPS[S.i]==='land')track('booking_start',{via:'skip'});go(idx('time'),1)}
 else if(gv==='submit')submit();
 else if(gv==='edit')go(idx('details'),-1);
 if(b.dataset.a1!=null){S.a1=+b.dataset.a1;if(STEPS[S.i]==='q1')track('booking_start',{via:'quiz'});pick(b,'a1')}
 if(b.dataset.a2!=null){S.a2=+b.dataset.a2;S.slot=null;S.day=0;track('quiz_answer',{urgent:urgent()});pick(b,'a2')}
 if(b.dataset.day!=null){S.day=+b.dataset.day;S.slot=null;const y=scrollY;history.replaceState({i:S.i,s:{...S}},'');render(0);scrollTo(0,y)}
 if(b.dataset.slot!=null){S.slot=+b.dataset.slot;cur.querySelectorAll('.slot').forEach(s=>s.setAttribute('aria-pressed',s===b));const nb=cur.querySelector('.dock .btn');nb.disabled=false;nb.textContent=contLabel()}
 if(b.dataset.ls!=null){S.ls=+b.dataset.ls;const o=cur.querySelector('.lstory'),x=document.createElement('div');x.innerHTML=landStory();o.replaceWith(x.firstElementChild);cur.querySelector(`[data-ls="${S.ls}"]`).focus({preventScroll:true});track('story_open',{story:t.landStories.tabs[S.ls][0]})}
 if(b.dataset.replay!=null)tls.forEach(x=>x.restart(true));
 if(b.dataset.rail){const r=b.parentElement.previousElementSibling;r.scrollBy({left:+b.dataset.rail*r.clientWidth*.8,behavior:reduce?'auto':'smooth'})}
});
app.addEventListener('input',e=>{const x=e.target;if(x.id==='pn'){const d=x.value.replace(/\D/g,'');x.value=(d.length>10?d.replace(/^(91|0)(?=\d{10}$)/,''):d).slice(0,10)}if(x.id==='nm')S.name=x.value;if(x.id==='pn')S.phone=x.value;if(x.id==='nt')S.note=x.value;
 if(x.matches('.ba input'))x.parentElement.style.setProperty('--p',x.value+'%')});
app.addEventListener('keydown',e=>{const r=e.target.closest&&e.target.closest('[data-rail-box]');if(r&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();r.scrollBy({left:(e.key==='ArrowRight'?1:-1)*r.clientWidth*.8})}});
app.addEventListener('submit',e=>{e.preventDefault();submit()});
const pick=(b,key)=>{cur.querySelectorAll(`[data-${key}]`).forEach(x=>x.setAttribute('aria-pressed',x===b));const el=cur;setTimeout(()=>{if(cur===el)go(nextI(),1)},reduce?0:300)};
const submit=()=>{const er=cur.querySelector('#er');S.name=cur.querySelector('#nm').value.trim();S.phone=cur.querySelector('#pn').value.replace(/\D/g,'').replace(/^(91|0)(?=\d{10}$)/,'');S.note=cur.querySelector('#nt').value.trim();
 if(S.name.length<2){er.textContent='Please add your name.';cur.querySelector('#nm').focus();return}
 if(!/^[6-9]\d{9}$/.test(S.phone)){er.textContent='Please enter a 10-digit mobile number.';cur.querySelector('#pn').focus();return}
 er.textContent='';track('booking_request',{reason:reason(),urgent:urgent()});
 const url=waUrl();try{window.open(url,'_blank','noopener')}catch(x){}
 go(idx('done'),1)};

history.replaceState({i:0,s:{...S}},'');render(0);
}
