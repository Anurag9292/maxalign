{
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $$=(s,r=document)=>[...r.querySelectorAll(s)];

/* booking: tick each step as it is completed */
$$('.book form').forEach(f=>{const upd=()=>$$('fieldset',f).forEach(fs=>{const r=$$('input[type=radio]',fs),t=$$('input:not([type=radio])',fs);
  const names=[...new Set(r.map(x=>x.name))];
  fs.classList.toggle('ok',(names.length>0&&names.every(n=>r.some(x=>x.name===n&&x.checked)))||(t.length>0&&t.every(x=>x.value.trim().length>2)))});
 f.addEventListener('change',upd);f.addEventListener('input',upd);upd()});

/* carousel: works without GSAP */
const timelines=new Map();
$$('.carousel').forEach(c=>{const car=c.querySelector('.car'),slides=$$('.slide',car),tabs=$$('.tabs button',c),prev=c.querySelector('.prev'),next=c.querySelector('.next'),count=c.querySelector('.count');let cur=0;
 const go=i=>{i=Math.max(0,Math.min(slides.length-1,i));const s=slides[i];car.scrollTo({left:s.offsetLeft-(car.clientWidth-s.clientWidth)/2,behavior:reduce?'auto':'smooth'})};
 const set=i=>{cur=i;slides.forEach((s,k)=>{s.classList.toggle('on',k===i);const tl=timelines.get(s.querySelector('.scene'));if(tl){k===i?tl.restart():tl.pause(0)}});
  tabs.forEach((t,k)=>{k===i?t.setAttribute('aria-current','true'):t.removeAttribute('aria-current');if(k===i){const b=t.parentElement;b.scrollTo({left:t.offsetLeft-(b.clientWidth-t.clientWidth)/2,behavior:reduce?'auto':'smooth'})}});
  prev.disabled=i===0;next.disabled=i===slides.length-1;count.textContent=`${i+1} / ${slides.length}`};
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)set(slides.indexOf(e.target))}),{root:car,threshold:.6});
 slides.forEach(s=>io.observe(s));
 tabs.forEach((t,i)=>t.addEventListener('click',()=>go(i)));
 prev.addEventListener('click',()=>go(cur-1));next.addEventListener('click',()=>go(cur+1));
 car.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();go(cur+1)}if(e.key==='ArrowLeft'){e.preventDefault();go(cur-1)}});
 c._set=set;slides[0].classList.add('on');
 /* depth: centre card forward, neighbours tilt back, picture and text drift at different speeds */
 if(!reduce){c.classList.add('depth');
  const parts=slides.map(s=>({s,scene:s.querySelector('.scene'),txt:s.querySelector('.txt'),x:0,w:1}));
  const measure=()=>parts.forEach(p=>{p.w=p.s.offsetWidth;p.x=p.s.offsetLeft+p.w/2});
  let queued=false;
  const paint=()=>{queued=false;const mid=car.scrollLeft+car.clientWidth/2,small=car.clientWidth<760;
   parts.forEach(p=>{const d=Math.max(-1.6,Math.min(1.6,(p.x-mid)/p.w)),a=Math.min(1,Math.abs(d));
    p.s.style.transform=`translate3d(${-d*(small?3:7)}%,0,0) rotateY(${-d*(small?10:22)}deg) scale(${1-a*.16})`;
    p.s.style.opacity=1-a*.45;p.s.style.zIndex=10-Math.round(a*5);
    p.scene.style.transform=`translate3d(${-d*44}px,0,0) scale(${1.06-a*.1})`;
    p.txt.style.transform=`translate3d(${small?0:d*56}px,0,0)`;p.txt.style.opacity=1-a*.85})};
  const ask=()=>{if(!queued){queued=true;requestAnimationFrame(paint)}};
  car.addEventListener('scroll',ask,{passive:true});
  new ResizeObserver(()=>{measure();ask()}).observe(car);
  measure();paint();
 }
});

if(window.gsap)gsap.matchMedia().add('(prefers-reduced-motion: no-preference)',()=>{
 const g=gsap;g.registerPlugin(ScrollTrigger);if(window.SplitText)g.registerPlugin(SplitText);
 const DUR=.5,EASE='power3.out',STAGGER=.1,ENTER={opacity:0,y:12,filter:'blur(4px)'};
 document.documentElement.classList.add('motion');
 const C={accent:'#2f7a74',red:'#d9534f',white:'#ffffff',stain:'#f0dc8c',gum:'#f3b9b3',sore:'#e0625c'};
 const O={transformOrigin:'50% 50%'};
 const crooked=[[-14,8],[10,-6],[-8,10],[12,-5],[-10,7]];
 const bent={rotation:i=>crooked[i][0],y:i=>crooked[i][1],...O};
 const sparks=(tl,q)=>{const s=q('.sp');if(s.length)tl.fromTo(s,{scale:0,...O},{scale:1,duration:.45,ease:EASE,stagger:.12},'>-0.25')};
 const scenes={
  aligners(tl,q){tl.fromTo(q('.tray'),{y:-120,opacity:0},{y:0,opacity:1,duration:.8,ease:'power3.out'},.4)
   .fromTo(q('.tk'),bent,{rotation:0,y:0,duration:1.4,ease:'power2.inOut',stagger:.08},'>-0.1')},
  braces(tl,q){tl.fromTo(q('.br'),{scale:0,...O},{scale:1,duration:.4,ease:EASE,stagger:.08},.3)
   .fromTo(q('.wire'),{strokeDashoffset:1},{strokeDashoffset:0,duration:.8,ease:'power2.inOut'})
   .fromTo(q('.tk'),bent,{rotation:0,y:0,duration:1.5,ease:'power2.inOut',stagger:.08})},
  rootcanal(tl,q){const cn=q('.canal'),ch=q('.chamber');
   tl.set(cn,{stroke:C.red,strokeDashoffset:0},0).set(ch,{fill:C.red},0).set(q('.cap'),{y:-90,opacity:0},0)
   .to(ch,{scale:1.2,...O,duration:.22,yoyo:true,repeat:3},.3)
   .to(cn,{strokeDashoffset:1,duration:.7,ease:'power2.in'}).to(ch,{fill:'#dfe9ea',duration:.4},'<')
   .set(cn,{stroke:C.accent}).to(cn,{strokeDashoffset:0,duration:.8,ease:'power2.out'}).to(ch,{fill:C.accent,duration:.4},'<.3')
   .to(q('.cap'),{y:0,opacity:1,duration:.8,ease:EASE})},
  implant(tl,q){tl.fromTo(q('.screw'),{y:-130,opacity:0},{y:0,opacity:1,duration:1.1,ease:'power2.out'},.3)
   .to(q('.screw'),{scaleX:.78,...O,duration:.11,yoyo:true,repeat:7},'<.15')
   .fromTo(q('.crown'),{y:-120,opacity:0},{y:0,opacity:1,duration:.85,ease:EASE},'>.15')},
  whitening(tl,q){tl.fromTo(q('.wt'),{fill:C.stain},{fill:C.white,duration:1.5,ease:'power1.inOut'},.5)
   .fromTo(q('.sweep'),{x:0,opacity:.8},{x:330,opacity:.8,duration:1.2,ease:'power1.inOut'},.5).set(q('.sweep'),{opacity:0})},
  filling(tl,q){tl.set(q('.patch'),{scale:0,...O},0).set(q('.badge'),{scale:0,...O},0).set(q('.cavity'),{opacity:1,scale:1,...O},0)
   .to(q('.cavity'),{scale:1.15,duration:.25,yoyo:true,repeat:1},.4)
   .to(q('.cavity'),{scale:0,opacity:0,duration:.6,ease:'power2.in'})
   .to(q('.patch'),{scale:1,duration:.5,ease:EASE})
   .to(q('.badge'),{scale:1,duration:.5,ease:EASE})},
  gum(tl,q){tl.set(q('.gm'),{fill:C.sore,scaleY:1.1,transformOrigin:'50% 100%'},0)
   .fromTo(q('.tartar'),{opacity:1,scale:1,...O},{opacity:0,scale:0,duration:.35,stagger:.2},.7)
   .to(q('.gm'),{fill:C.gum,scaleY:1,duration:1.1,ease:'power2.out'},'>-0.1')},
  emergency(tl,q){tl.set(q('.crack'),{strokeDashoffset:0},0).set(q('.pill'),{scale:0,...O},0)
   .fromTo(q('.ring'),{scale:.6,opacity:.9,...O},{scale:1.15,opacity:0,duration:.9,stagger:.25,repeat:1},.2)
   .to(q('.pill'),{scale:1,duration:.5,ease:EASE},'>-0.5')
   .to(q('.crack'),{strokeDashoffset:1,duration:.7,ease:'power2.inOut'},'>.1')}
 };
 $$('.scene[data-scene]').forEach(svg=>{const fn=scenes[svg.dataset.scene];if(!fn)return;const q=s=>$$(s,svg);
  const tl=g.timeline({paused:true,repeat:1,repeatDelay:2.4});fn(tl,q);sparks(tl,q);timelines.set(svg,tl);const rb=svg.parentElement.querySelector('.replay');if(rb)rb.addEventListener('click',()=>tl.restart());
  if(!svg.closest('.slide'))ScrollTrigger.create({trigger:svg,start:'top 80%',end:'bottom top',onEnter:()=>tl.restart(),onEnterBack:()=>tl.play(),onLeave:()=>tl.pause(),onLeaveBack:()=>tl.pause()});
 });
 $$('.carousel').forEach(c=>{ScrollTrigger.create({trigger:c,start:'top 75%',once:true,onEnter:()=>c._set(0)})});

 /* hero entrance: split and stagger, headline lines rise from a mask */
 const hero=document.querySelector('.hero');
 if(hero){const col=hero.querySelector('.wrap>div'),h1=col.querySelector('h1'),rest=[...col.children].filter(e=>e!==h1);
  const side=hero.querySelector('.pool,.portrait'),bk=[...hero.querySelectorAll('.book fieldset,.book .go')];
  g.set(rest,ENTER);g.set(h1,{opacity:0});if(side)g.set(side,{opacity:0,y:24});if(bk.length)g.set(bk,{opacity:0,y:12});
  Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,500))]).then(()=>{
   const tl=g.timeline({defaults:{ease:EASE,duration:DUR}});
   if(window.SplitText){const split=new SplitText(h1,{type:'lines',mask:'lines'});
    tl.set(h1,{opacity:1}).from(split.lines,{yPercent:100,duration:.8,ease:'power4.out',stagger:.12,onComplete:()=>split.revert()})}
   else tl.to(h1,{opacity:1});
   tl.to(rest,{opacity:1,y:0,filter:'blur(0px)',stagger:STAGGER,clearProps:'transform,filter'},.15);
   if(side)tl.to(side,{opacity:1,y:0,duration:.7,clearProps:'transform'},.25);
   if(bk.length)tl.to(bk,{opacity:1,y:0,stagger:.08,clearProps:'transform'},.45);
   ScrollTrigger.refresh()});
 }

 /* scroll story: pinned, scrubbed */
 $$('.story').forEach(sec=>{const q=s=>$$(s,sec),steps=q('.story-steps li');
  let cur=0;const rot=[-16,12,-9,14,-12,9,-14],yy=[10,-8,12,-6,9,-10,8],xx=[6,-5,4,0,-4,6,-5];
  const tl=g.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:sec,start:'top top',end:()=>innerWidth<760?'+=120%':'+=160%',pin:true,scrub:1,anticipatePin:1,fastScrollEnd:true,invalidateOnRefresh:true,
    onUpdate:s=>{const i=Math.max(0,Math.min(3,Math.floor(s.progress*4-.001)));if(i===cur)return;cur=i;steps.forEach((li,k)=>li.classList.toggle('on',k===i))}}});
  tl.fromTo(q('.scan'),{x:0,opacity:1},{x:478,duration:1},0).to(q('.scan'),{opacity:0,duration:.08},1)
   .fromTo(q('.ghost'),{opacity:0},{opacity:1,duration:.4,stagger:.07},1.05)
   .fromTo(q('.stray'),{opacity:0,y:-40},{opacity:1,y:0,duration:.4},2)
   .fromTo(q('.st'),{rotation:i=>rot[i],y:i=>yy[i],x:i=>xx[i],...O},{rotation:0,y:0,x:0,duration:.9,stagger:.03,ease:'power1.inOut'},2.1)
   .to([...q('.stray'),...q('.ghost')],{opacity:0,duration:.3},3.15)
   .fromTo(q('.swire'),{strokeDashoffset:1},{strokeDashoffset:0,duration:.45},3.2)
   .fromTo(q('.sp'),{scale:0,...O},{scale:1,duration:.3,stagger:.08,ease:EASE},3.65);
 });

 /* reveals */
 const rev=$$('main>section:not(.hero):not(.story) :is(h2,.head .lead,.card,.steps li,.ticks li,.stats>div,.faq details,.collage figure,.collage-txt>*,.drf-pics,.pband-txt>*,.moments figure,.widepic,.mapcard,.slide .txt>*,.tabs)').filter(e=>!e.closest('.book'));
 g.set(rev,ENTER);
 ScrollTrigger.batch(rev,{start:'top 90%',once:true,onEnter:b=>g.to(b,{opacity:1,y:0,filter:'blur(0px)',duration:DUR,ease:EASE,stagger:Math.min(STAGGER,.5/b.length),overwrite:true,clearProps:'transform,filter'})});
 /* photos: layers drift at different speeds; band photo slides inside its frame */
 g.matchMedia().add('(min-width: 761px)',()=>{$$('[data-drift]').forEach(el=>{const inner=el.querySelector('img');g.fromTo(inner?el:el,{y:0},{y:+el.dataset.drift,ease:'none',scrollTrigger:{trigger:el.parentElement,start:'top bottom',end:'bottom top',scrub:1}})})});
 $$('.pband>img,.mapcard.photo img').forEach(im=>g.fromTo(im,{yPercent:-8},{yPercent:8,ease:'none',scrollTrigger:{trigger:im.parentElement,start:'top bottom',end:'bottom top',scrub:1}}));
 ScrollTrigger.sort();ScrollTrigger.refresh();
 addEventListener('load',()=>ScrollTrigger.refresh());
});
}
