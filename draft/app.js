/* Kleinefy, colour-led draft. Everything here answers the reader except the hero entrance. */
{
const d=document.documentElement;
const motion=d.classList.contains('motion');
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));

/* theme: follows the system unless the reader picks one */
const themeBtn=document.getElementById('theme');
themeBtn.addEventListener('click',()=>{
  const dark=d.dataset.theme?d.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;
  d.dataset.theme=dark?'light':'dark';
  try{localStorage.setItem('k-theme',d.dataset.theme)}catch(e){}
});

/* headline words rise out of their line */
$$('.split').forEach(h=>{
  const words=h.textContent.trim().split(/\s+/);
  h.setAttribute('aria-label',h.textContent.trim());h.textContent='';
  words.forEach((w,i)=>{const o=document.createElement('span');o.className='w';o.setAttribute('aria-hidden','true');o.style.setProperty('--i',i);
    const s=document.createElement('span');s.textContent=w;o.append(s);h.append(o);if(i<words.length-1)h.append(' ')});
  requestAnimationFrame(()=>requestAnimationFrame(()=>h.classList.add('in')));
});

/* statement words light as the sentence passes through the view */
const lit=document.getElementById('lit');const litWords=[];
{const words=lit.textContent.trim().split(/\s+/);lit.textContent='';
  words.forEach((w,i)=>{const s=document.createElement('span');s.className='w';s.textContent=w;lit.append(s);litWords.push(s);if(i<words.length-1)lit.append(' ')})}

/* reveals: siblings a beat apart */
const groups=new Map();
$$('.rv').forEach(el=>{const n=groups.get(el.parentElement)||0;el.style.setProperty('--d',Math.min(n,5));groups.set(el.parentElement,n+1)});
if(motion&&'IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px',threshold:.06});
  $$('.rv').forEach(el=>io.observe(el));
}else $$('.rv').forEach(el=>el.classList.add('on'));

/* product features: each one shows its screen; click, tap, arrow keys, or hover with a mouse */
const fine=matchMedia('(hover: hover) and (pointer: fine)').matches;
$$('[data-prod]').forEach(sec=>{
  const tabs=$$('.feat',sec),imgs=$$('.screen img',sec);let cur=0;
  const show=(i,focus)=>{if(i===cur)return;cur=i;
    tabs.forEach((t,k)=>{t.setAttribute('aria-selected',k===i?'true':'false');t.tabIndex=k===i?0:-1});
    imgs.forEach((im,k)=>{if(k===i)im.loading='eager';im.classList.toggle('on',k===i)});
    if(focus)tabs[i].focus()};
  tabs.forEach((t,i)=>{
    t.addEventListener('click',()=>show(i));
    if(fine)t.addEventListener('pointerenter',()=>show(i));
    t.addEventListener('keydown',e=>{const n=e.key==='ArrowRight'||e.key==='ArrowDown'?1:e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:0;if(!n)return;e.preventDefault();show((cur+n+tabs.length)%tabs.length,true)});
  });
});

/* scroll: the nav steps aside going down, the statement lights, screens straighten as they arrive */
const nav=document.getElementById('nav'),screens=$$('.prod-media');
let lastY=scrollY,ticking=false;
const onScroll=()=>{ticking=false;const y=scrollY;
  if(motion)nav.classList.toggle('hide',y>lastY&&y>240&&!nav.contains(document.activeElement));lastY=y;
  if(!motion)return;
  const lr=lit.getBoundingClientRect();
  if(lr.bottom>0&&lr.top<innerHeight){const a=innerHeight*.85,b=innerHeight*.25,p=clamp((a-lr.top)/((a-b)+lr.height*.5),0,1),n=litWords.length;
    litWords.forEach((w,i)=>{const s=i/n-.08,e=i/n+.06;w.style.opacity=(.18+.82*clamp((p-s)/(e-s),0,1)).toFixed(3)})}
  screens.forEach(m=>{const r=m.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
    const p=clamp((innerHeight-r.top)/(innerHeight*.9),0,1);m.style.setProperty('--tilt',((1-p)*-4).toFixed(2))});
};
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});
onScroll();

/* Vancouver time, refreshed while a clock is on screen */
const clocks=$$('[data-clock]');let timer=0;
const tick=()=>{try{const t=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Vancouver',hour:'numeric',minute:'2-digit'}).format(new Date());clocks.forEach(c=>c.textContent=t)}catch(e){}};
tick();
if('IntersectionObserver' in window){const seen=new Set();const cio=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?seen.add(e.target):seen.delete(e.target));clearInterval(timer);if(seen.size){tick();timer=setInterval(tick,15000)}});clocks.forEach(c=>cio.observe(c))}

/* copy the address, with the result announced */
const copyBtn=document.getElementById('copyEmail'),copied=document.getElementById('copied');
copyBtn.addEventListener('click',()=>{const a=copyBtn.dataset.email;const done=ok=>{copied.textContent=ok?'Copied':'Select it: '+a;setTimeout(()=>copied.textContent='',2600)};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(a).then(()=>done(true),()=>done(false));else done(false)});

/* back to top */
document.getElementById('toTop').addEventListener('click',()=>{scrollTo({top:0,behavior:motion?'smooth':'auto'});document.querySelector('.brand').focus({preventScroll:true})});
}
