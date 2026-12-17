{
const WA='919321533345';
window.dataLayer=window.dataLayer||[];
const track=(event,data)=>{try{window.dataLayer.push(Object.assign({event},data||{}));if(window.gtag)window.gtag('event',event,data||{})}catch(e){}};
document.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;
 const h=a.getAttribute('href')||'';
 if(h.startsWith('tel:'))track('click_call',{where:a.dataset.where||''});
 else if(h.includes('wa.me'))track('click_whatsapp',{where:a.dataset.where||''});
});

const box=document.querySelector('.book');
if(box){
 const f=box.querySelector('form'),$=s=>f.querySelector(s);
 const pad=n=>String(n).padStart(2,'0');
 const days=$('#bk-days'),slots=$('#bk-slots');
 const now=new Date();
 const DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
 const list=[];for(let i=0;i<14;i++){const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i);list.push(d)}
 const label=(d,i)=>i===0?'Today':i===1?'Tomorrow':DN[d.getDay()];
 days.innerHTML=list.map((d,i)=>`<label class="chip"><input type="radio" name="day" id="bk-day-${i}" value="${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}" data-i="${i}"><span>${label(d,i)}<small>${d.getDate()} ${MN[d.getMonth()]}</small></span></label>`).join('');
 const times=[];for(let m=10*60;m<=20*60;m+=60)times.push(m);
 const fmt=m=>{const h=Math.floor(m/60),mm=m%60;return `${(h+11)%12+1}:${pad(mm)} ${h<12?'AM':'PM'}`};
 const drawSlots=()=>{const sel=f.querySelector('input[name=day]:checked');const today=sel&&sel.dataset.i==='0';
  const cut=now.getHours()*60+now.getMinutes()+60;
  slots.innerHTML=`<div class="slots">${times.map(m=>`<label class="chip"><input type="radio" name="time" id="bk-t-${m}" value="${fmt(m)}" ${today&&m<cut?'disabled':''}><span>${fmt(m)}</span></label>`).join('')}</div>`;
 };
 days.addEventListener('change',()=>{const keep=f.querySelector('input[name=time]:checked')?.value;drawSlots();if(keep){const k=[...f.querySelectorAll('input[name=time]')].find(x=>x.value===keep&&!x.disabled);if(k)k.checked=true}});
 // pick first day that still has a free slot
 const lastToday=now.getHours()*60+now.getMinutes()+60>20*60;
 f.querySelector(`#bk-day-${lastToday?1:0}`).checked=true;drawSlots();
 const pre=box.dataset.reason;if(pre){const r=[...f.querySelectorAll('input[name=reason]')].find(x=>x.value===pre);if(r)r.checked=true}
 let started=false;f.addEventListener('change',()=>{if(!started){started=true;track('booking_start')}});
 f.addEventListener('submit',e=>{e.preventDefault();
  const err=$('.err'),name=$('#bk-name'),phone=$('#bk-phone');
  const reason=f.querySelector('input[name=reason]:checked')?.value,day=f.querySelector('input[name=day]:checked'),time=f.querySelector('input[name=time]:checked')?.value;
  const digits=phone.value.replace(/\D/g,'').replace(/^(91|0)(?=\d{10}$)/,'');
  name.removeAttribute('aria-invalid');phone.removeAttribute('aria-invalid');
  let msg='';
  if(!reason)msg='Choose what you need help with.';
  else if(!time)msg='Choose a time that suits you.';
  else if(!name.value.trim()){msg='Add your name.';name.setAttribute('aria-invalid','true');name.focus()}
  else if(!/^[6-9]\d{9}$/.test(digits)){msg='Enter a 10-digit mobile number.';phone.setAttribute('aria-invalid','true');phone.focus()}
  err.textContent=msg;if(msg)return;
  const d=list[+day.dataset.i],when=`${label(d,+day.dataset.i)==='Today'||label(d,+day.dataset.i)==='Tomorrow'?label(d,+day.dataset.i)+', ':''}${DN[d.getDay()]} ${d.getDate()} ${MN[d.getMonth()]} at ${time}`;
  const text=`Hi MaxAlign, I'd like to book an appointment.\nFor: ${reason}\nPreferred time: ${when}\nName: ${name.value.trim()}\nMobile: ${digits}`;
  const url=`https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
  box.querySelector('#bk-sum').innerHTML='';
  [['For',reason],['When',when],['Name',name.value.trim()],['Mobile',digits]].forEach(([k,v])=>{const r=document.createElement('div');const a=document.createElement('span');a.textContent=k;const b=document.createElement('b');b.textContent=v;r.append(a,b);box.querySelector('#bk-sum').append(r)});
  const go=box.querySelector('#bk-wa');go.href=url;
  box.classList.add('sent');track('booking_request',{reason});
  try{const w=window.open(url,'_blank','noopener');}catch(x){}
  go.focus();
 });
 box.querySelector('#bk-edit').addEventListener('click',()=>{box.classList.remove('sent')});
}
}


(function(){var st=[].slice.call(document.querySelectorAll('.mstep')),im=document.querySelectorAll('.mstage img'),cur=-1,tick=0;if(!st.length)return;
function pick(){tick=0;var mid=innerHeight/2,best=0,bd=1e9;st.forEach(function(s,i){var r=s.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-mid);if(d<bd){bd=d;best=i}});
if(best===cur)return;cur=best;st.forEach(function(s,i){s.classList.toggle('on',i===best)});im.forEach(function(m,i){m.classList.toggle('on',i===best)})}
function req(){if(!tick)tick=requestAnimationFrame(pick)}
addEventListener('scroll',req,{passive:true});addEventListener('resize',req);pick()})();
