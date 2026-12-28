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

/* the film: folding light drawn in a fragment shader, fixed behind the whole page. Every section is a scene that
   asks for its own light (how bright, where it falls, whether text needs a dark pocket); the film eases between them,
   keeps scrubbing forward as the page scrolls and swirls around the pointer. Paused in a hidden tab. */
{
  const cv=document.getElementById('film'),hero=document.querySelector('.hero'),inner=document.querySelector('.hero-in');
  const gl=cv&&cv.getContext('webgl',{antialias:false,premultipliedAlpha:false,alpha:false});
  if(gl){
    const vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs=`precision highp float;
uniform vec2 uR;uniform float uT,uS,uH,uI,uP,uZ;uniform vec2 uM,uC;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){v+=a*n(p);p=m*p;a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/uR;vec2 p=(gl_FragCoord.xy-.5*uR)/uR.y;vec2 p0=p;
  float t=uT*.045+uS;
  p*=.95-uZ*.25;
  vec2 m=(uM-.5)*vec2(uR.x/uR.y,1.);vec2 d=p-m;float r=length(d);
  float sw=uH*.55*exp(-r*r*5.);p+=vec2(-d.y,d.x)*sw;
  vec2 q=vec2(fbm(p*1.2+vec2(0.,t)),fbm(p*1.2+vec2(5.2,1.3)-t*.6));
  vec2 w=vec2(fbm(p*1.1+3.2*q+vec2(1.7,9.2)+t*.4),fbm(p*1.1+3.2*q+vec2(8.3,2.8)-t*.3));
  float f=fbm(p*1.05+3.6*w);
  float folds=smoothstep(.28,.82,f)*.85+pow(abs(w.x-w.y),2.)*1.6;
  float sweep=exp(-pow((p.x*.7+p.y-.9+sin(t*1.3)*.6),2.)*6.);
  vec2 c=uC*vec2(uR.x/uR.y*.5,.5);
  float pool=.3+1.1*exp(-dot(p0-c,p0-c)*1.1);
  vec3 base=vec3(.016,.017,.022);
  vec3 grey=vec3(.55,.57,.63);vec3 peri=vec3(.66,.71,1.);
  vec3 col=(grey*folds*.85+peri*pow(folds,1.8)*1.05*(.45+.75*sweep))*uI*pool+peri*sw*.3;
  col*=1.-smoothstep(.55,1.45,length((uv-vec2(.5,.5))*vec2(1.,1.1)));
  col*=1.-uP*.5*exp(-pow(length((uv-vec2(.5,.6))*vec2(1.25,2.1)),2.)*2.2);
  col=base+col;
  col+=(h(gl_FragCoord.xy+fract(uT*7.)*91.)-.5)*.035;
  gl_FragColor=vec4(max(col,0.),1.);
}`;
    const sh=(t,src)=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);return gl.getShaderParameter(o,gl.COMPILE_STATUS)?o:null};
    const a=sh(gl.VERTEX_SHADER,vs),b=sh(gl.FRAGMENT_SHADER,fs);
    if(a&&b){
      const pr=gl.createProgram();gl.attachShader(pr,a);gl.attachShader(pr,b);gl.linkProgram(pr);gl.useProgram(pr);
      const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
      const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
      const U=k=>gl.getUniformLocation(pr,k),uR=U('uR'),uT=U('uT'),uS=U('uS'),uH=U('uH'),uM=U('uM'),uI=U('uI'),uC=U('uC'),uP=U('uP'),uZ=U('uZ');
      const scenes=$$('[data-scene]').map(el=>({el,v:el.dataset.scene.split(',').map(Number)}));
      /* the light the scroll position asks for: each scene weighs by how close its middle is to the screen's middle */
      const target=()=>{const mid=innerHeight/2;let sw=0;const acc=[0,0,0,0];
        scenes.forEach(s=>{const r=s.el.getBoundingClientRect();const c=Math.max(r.top,Math.min(mid,r.bottom));const dist=Math.abs(c-mid)/innerHeight;const wgt=Math.exp(-dist*dist*18);sw+=wgt;s.v.forEach((x,i)=>acc[i]+=x*wgt)});
        return sw>0?acc.map(x=>x/sw):[1,0,0,1]};
      let W=0,H=0,raf=0,t0=performance.now(),mx=.5,my=.5,tmx=.5,tmy=.5,hov=0,thov=0,zoom=0,cur=target(),tgt=cur.slice();
      const size=()=>{const dpr=Math.min(devicePixelRatio||1,1.5)*.75;W=Math.max(1,Math.round(innerWidth*dpr));H=Math.max(1,Math.round(innerHeight*dpr));cv.width=W;cv.height=H;gl.viewport(0,0,W,H)};
      const draw=now=>{const t=(now-t0)/1000;mx+=(tmx-mx)*.06;my+=(tmy-my)*.06;hov+=(thov-hov)*.05;
        for(let i=0;i<4;i++)cur[i]+=(tgt[i]-cur[i])*.045;
        gl.uniform2f(uR,W,H);gl.uniform1f(uT,t+20.);gl.uniform1f(uS,scrollY*.0006);gl.uniform1f(uH,hov);gl.uniform2f(uM,mx,1.-my);
        gl.uniform1f(uI,cur[0]);gl.uniform2f(uC,cur[1],cur[2]);gl.uniform1f(uP,cur[3]);gl.uniform1f(uZ,zoom);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
      const loop=now=>{raf=0;if(document.hidden)return;draw(now);raf=requestAnimationFrame(loop)};
      const start=()=>{if(!raf&&!document.hidden)raf=requestAnimationFrame(loop)};
      size();addEventListener('resize',()=>{size();if(!motion)draw(t0+30000)});
      if(motion){
        document.addEventListener('visibilitychange',start);
        if(matchMedia('(hover: hover) and (pointer: fine)').matches){
          addEventListener('pointermove',e=>{tmx=e.clientX/innerWidth;tmy=e.clientY/innerHeight;thov=1},{passive:true});
          document.addEventListener('pointerleave',()=>{thov=0});
        }
        /* scroll: the scene changes, the camera pushes in through the hero and the headline lifts out of focus */
        const onS=()=>{tgt=target();const r=hero.getBoundingClientRect(),s=Math.min(1,Math.max(0,-r.top/(r.height*.85)));zoom=s;
          inner.style.transform='translateY('+(-s*80).toFixed(1)+'px)';inner.style.opacity=(1-s*1.25).toFixed(3);inner.style.filter=s>.01?'blur('+(s*10).toFixed(2)+'px)':'none'};
        addEventListener('scroll',()=>requestAnimationFrame(onS),{passive:true});onS();cur=tgt.slice();
        start();
      }else{cur=target();draw(t0+30000)}
      document.documentElement.classList.add('has-film');
    }
  }
}

/* title cards: section titles come out of the blur, their tracking closing in */
$$('.title-card').forEach(el=>splitWords(el));
if(motion&&'IntersectionObserver' in window){
  const tio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');tio.unobserve(e.target)}}),{rootMargin:'0px 0px -12% 0px'});
  $$('.title-card,.credit').forEach(el=>tio.observe(el));
}else $$('.title-card,.credit').forEach(el=>el.classList.add('in'));
$$('.credit').forEach((el,i)=>el.style.setProperty('--k',i));

/* a sheen crosses the product window whenever the product changes */
{const view=document.querySelector('.win-view');if(view){const mo=new MutationObserver(()=>{view.classList.remove('sheen');void view.offsetWidth;view.classList.add('sheen')});
  $$('img',view).forEach(im=>mo.observe(im,{attributes:true,attributeFilter:['class']}))}}

/* copy the address */
const copyBtn=document.getElementById('copyEmail'),copyLabel=document.getElementById('copyLabel');
copyBtn.addEventListener('click',()=>{const a=copyBtn.dataset.email;const done=t=>{copyLabel.textContent=t;setTimeout(()=>copyLabel.textContent=a,2200)};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(a).then(()=>done('Copied to clipboard'),()=>done(a));else done(a)});
}
