/* Kleinefy. Scroll-led motion: the product window straightens and then holds while the four products pass,
   words come out of the blur, the approach line draws. Work happens on scroll, once per frame. */
{
const d=document.documentElement;
const motion=d.classList.contains('motion');
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const ease=t=>1-Math.pow(1-t,3);

/* split words for blur reveals and the scrubbed statement */
const splitWords=el=>{const words=el.textContent.trim().split(/\s+/);el.setAttribute('aria-label',el.textContent.trim());el.textContent='';
  return words.map((w,i)=>{const s=document.createElement('span');s.className='w';s.setAttribute('aria-hidden','true');s.style.setProperty('--i',i);s.textContent=w;el.append(s);if(i<words.length-1)el.append(' ');return s})};
$$('.blur-words,.blur-words-scroll').forEach(splitWords);
const scrub=document.getElementById('scrub');const scrubWords=splitWords(scrub);

/* reveals */
const groups=new Map();
$$('.rv').forEach(el=>{const n=groups.get(el.parentElement)||0;el.style.setProperty('--d',Math.min(n,5));groups.set(el.parentElement,n+1)});
const targets=$$('.rv,.blur-words-scroll');
if(motion&&'IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add(e.target.classList.contains('rv')?'on':'in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -10% 0px',threshold:.08});
  targets.forEach(el=>io.observe(el));
}else targets.forEach(el=>el.classList.add('on','in'));

/* the stage */
const stage=document.getElementById('stage'),win=document.getElementById('win'),list=document.getElementById('stageList'),items=$$('li',list),shots=$$('.win-view img',win),url=document.getElementById('winUrl');
let cur=0;
const setProduct=i=>{if(i===cur)return;cur=i;
  shots.forEach((s,k)=>s.classList.toggle('on',k===i));items.forEach((li,k)=>li.classList.toggle('on',k===i));
  url.classList.add('swap');setTimeout(()=>{url.textContent=items[i].dataset.url;url.classList.remove('swap')},220)};
items[0].classList.add('on');

/* scroll-driven pieces */
const nav=document.getElementById('nav'),steps=document.getElementById('steps'),stepItems=$$('li',steps),cases=$$('.case');
let lastY=scrollY,ticking=false;
const frame=()=>{ticking=false;const y=scrollY,vh=innerHeight;
  nav.classList.toggle('solid',y>20);
  if(motion)nav.classList.toggle('hide',y>lastY&&y>vh*.8&&!nav.contains(document.activeElement));lastY=y;
  if(!motion){return}
  /* stage: tilt flattens as it arrives, then the products advance with the scroll */
  const sr=stage.getBoundingClientRect();
  if(sr.bottom>0&&sr.top<vh){
    const wide=innerWidth>=1000;
    const arrive=clamp(1-sr.top/(vh*.85),0,1);
    win.style.setProperty('--tilt',((1-ease(arrive))*24).toFixed(2));
    win.style.setProperty('--ws',(0.9+0.1*ease(arrive)).toFixed(4));
    if(wide){
      const run=sr.height-vh,p=clamp(-sr.top/run,0,1);
      list.style.setProperty('--list-o',clamp((arrive-.7)/.3,0,1).toFixed(3));
      const seg=p*items.length,idx=Math.min(items.length-1,Math.floor(seg));
      setProduct(idx);
      items.forEach((li,k)=>li.style.setProperty('--fill',(k<idx?1:k>idx?0:clamp(seg-idx,0,1)).toFixed(3)));
    }
  }
  /* statement: each word comes out of the blur in turn */
  const cr=scrub.getBoundingClientRect();
  if(cr.bottom>0&&cr.top<vh){const a=vh*.85,b=vh*.3,p=clamp((a-cr.top)/((a-b)+cr.height*.6),0,1),n=scrubWords.length;
    scrubWords.forEach((w,i)=>{const s=i/n-.06,e=i/n+.08,t=clamp((p-s)/(e-s),0,1);w.style.opacity=(.12+.88*t).toFixed(3);w.style.filter=t>=1?'none':'blur('+((1-t)*4).toFixed(2)+'px)'})}
  /* approach: the line draws and each step lights as it passes */
  const tr=steps.getBoundingClientRect();
  if(tr.bottom>0&&tr.top<vh){const p=clamp((vh*.75-tr.top)/(tr.height+vh*.2),0,1);steps.style.setProperty('--sp',p.toFixed(4));
    stepItems.forEach((li,k)=>li.classList.toggle('on',p>=k/stepItems.length+.02))}
};
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(frame)}},{passive:true});
addEventListener('resize',()=>{if(!ticking){ticking=true;requestAnimationFrame(frame)}});
frame();

/* on narrow screens, or with reduced motion, the product names switch the window on tap */
items.forEach((li,i)=>{li.tabIndex=0;li.setAttribute('role','button');
  const go=()=>{if(!motion||innerWidth<1000){setProduct(i);items.forEach((x,k)=>x.style.setProperty('--fill',k===i?1:0))}};
  li.addEventListener('click',go);li.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}})});

/* case cards: a soft light follows the pointer */
if(matchMedia('(hover: hover) and (pointer: fine)').matches)cases.forEach(c=>c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')}));

/* copy the address */
const copyBtn=document.getElementById('copyEmail'),copyLabel=document.getElementById('copyLabel');
copyBtn.addEventListener('click',()=>{const a=copyBtn.dataset.email;const done=t=>{copyLabel.textContent=t;setTimeout(()=>copyLabel.textContent=a,2200)};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(a).then(()=>done('Copied to clipboard'),()=>done(a));else done(a)});
}
