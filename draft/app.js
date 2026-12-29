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

/* scroll-driven pieces */
const nav=document.getElementById('nav'),steps=document.getElementById('steps'),stepItems=$$('li:not(.comet-track)',steps),cases=$$('.case');
let lastY=scrollY,ticking=false;
const frame=()=>{ticking=false;const y=scrollY,vh=innerHeight;
  nav.classList.toggle('solid',y>20);
  if(motion)nav.classList.toggle('hide',y>lastY&&y>vh*.8&&!nav.contains(document.activeElement));lastY=y;
  if(!motion){return}
  /* statement: each word comes out of the blur in turn */
  const cr=scrub.getBoundingClientRect();
  if(cr.bottom>0&&cr.top<vh){const a=vh*.85,b=vh*.3,p=clamp((a-cr.top)/((a-b)+cr.height*.6),0,1),n=scrubWords.length;
    scrubWords.forEach((w,i)=>{const s=i/n-.06,e=i/n+.08,t=clamp((p-s)/(e-s),0,1);w.style.opacity=(.12+.88*t).toFixed(3);w.style.filter=t>=1?'none':'blur('+((1-t)*4).toFixed(2)+'px)';w.style.transform=t>=1?'none':'translate3d(0,'+((1-t)*.22).toFixed(3)+'em,0)';w.style.color=t>.02&&t<1?'color-mix(in oklab,#a8b4ff '+Math.round(Math.sin(t*Math.PI)*100)+'%,#f4f4f6)':''})}
  /* approach: the line draws and each step lights as it passes */
  const tr=steps.getBoundingClientRect();
  if(tr.bottom>0&&tr.top<vh){const p=clamp((vh*.75-tr.top)/(tr.height+vh*.2),0,1);steps.style.setProperty('--sp',p.toFixed(4));
    stepItems.forEach((li,k)=>li.classList.toggle('on',p>=k/stepItems.length+.02))}
};
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(frame)}},{passive:true});
addEventListener('resize',()=>{if(!ticking){ticking=true;requestAnimationFrame(frame)}});
frame();

/* glide: inertial scrolling for wheel and trackpad. The page keeps its native scroll (keyboard, scrollbar, touch,
   find-in-page all work); wheel input only moves a target that the real scroll position eases toward, so motion
   settles softly instead of stepping. Idea after Lenis (MIT, darkroom.engineering), written here from scratch. */
const glide={to:(y)=>scrollTo(0,y)};
if(motion&&matchMedia('(hover: hover) and (pointer: fine)').matches){
  let target=scrollY,cur=scrollY,run=false,last=0;
  const max=()=>document.documentElement.scrollHeight-innerHeight;
  const step=now=>{const dt=Math.min(.05,Math.max(.001,(now-last)/1000));last=now;
    cur+=(target-cur)*(1-Math.exp(-dt*7.5));
    if(Math.abs(target-cur)<.5){cur=target;run=false}
    scrollTo(0,cur);if(run)requestAnimationFrame(step)};
  const go=()=>{if(!run){run=true;last=performance.now();requestAnimationFrame(step)}};
  const sync=()=>{if(!run){target=cur=scrollY}};
  addEventListener('wheel',e=>{
    if(e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
    e.preventDefault();sync();
    const dy=e.deltaMode===1?e.deltaY*36:e.deltaMode===2?e.deltaY*innerHeight:e.deltaY;
    target=clamp(target+dy,0,max());go()},{passive:false});
  addEventListener('scroll',sync,{passive:true});
  addEventListener('keydown',()=>{run=false;target=cur=scrollY});
  glide.to=y=>{sync();target=clamp(y,0,max());go()};
  document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||a.classList.contains('skip'))return;
    const id=a.getAttribute('href'),el=id.length>1&&document.querySelector(id);if(!el)return;
    e.preventDefault();glide.to(el.getBoundingClientRect().top+scrollY);history.replaceState(null,'',id)});
}

/* the film: one continuous flight through a volumetric cloudscape, raymarched live behind the page. The scroll is
   the camera's throttle: it carries it forward and, section by section, sets its height, its pitch, where the sun
   sits and how bright the frame is. It opens above a sea of clouds at a low sun, skims the tops, sinks into fog for
   the products, drops below the deck for the approach and rises into first light for the call. The pointer turns
   the camera a little. Resolution adapts to keep the frame rate; it pauses in a hidden tab. */
{
  const cv=document.getElementById('film'),hero=document.querySelector('.hero'),inner=document.querySelector('.hero-in');
  const gl=cv&&cv.getContext('webgl',{antialias:false,premultipliedAlpha:false,alpha:false,powerPreference:'high-performance'});
  if(gl){
    const vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs=`precision highp float;
uniform vec2 uR,uL;uniform float uT;uniform sampler2D uN;uniform vec3 uCam,uSky,uLit;uniform vec4 uK;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
/* 3D value noise from one lookup in a 2D table whose second channel is the first shifted by (37,17) */
float noise(vec3 x){vec3 p=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  vec2 uv=p.xy+vec2(37.,17.)*p.z+f.xy;vec2 rg=texture2D(uN,(uv+.5)/256.).yx;return mix(rg.x,rg.y,f.z)*2.-1.;}
float map(vec3 p){
  vec3 q=p+vec3(uT*.035,uT*.006,-uT*.07);
  float slab=smoothstep(-.1,.35,p.y)*smoothstep(1.45,.75,p.y);
  float f=.5*noise(q*.55)+.25*noise(q*1.17)+.125*noise(q*2.41)+.0625*noise(q*5.03)+.031*noise(q*10.3+uT*.05);
  return clamp(1.8*f+slab*1.25-.64,0.,1.);
}
void main(){
  vec2 p=(2.*gl_FragCoord.xy-uR)/uR.y;vec2 uv=gl_FragCoord.xy/uR;
  float rl=sin(uT*.09)*.03+uL.x*.025;p=mat2(cos(rl),-sin(rl),sin(rl),cos(rl))*p;
  float yaw=uL.x*.09,pit=uCam.z+uL.y*.05;
  vec3 ro=vec3(sin(uT*.04)*.2,uCam.y+sin(uT*.07)*.03,uCam.x);
  vec3 fw=normalize(vec3(sin(yaw),sin(pit),cos(yaw)));
  vec3 rt=normalize(cross(vec3(0.,1.,0.),fw)),up=cross(fw,rt);
  vec3 rd=normalize(p.x*rt+p.y*up+1.7*fw);
  vec3 sun=normalize(vec3(.62,uK.x,1.));
  float sd=clamp(dot(rd,sun),0.,1.);
  vec3 sky=uSky*mix(.045,.0015,smoothstep(0.,.5,rd.y));
  sky+=uSky*.8*exp(-abs(rd.y-.01)*10.)+vec3(.35,.3,.9)*.01*exp(-abs(rd.y-.16)*4.);
  sky=mix(sky,uSky*.008,smoothstep(-.02,-.35,rd.y));
  sky+=uLit*(pow(sd,3000.)*2.2+pow(sd,90.)*.1+pow(sd,8.)*.035);
  vec4 sum=vec4(0.);
  float t=.05,tmax=16.;bool go=true;
  if(ro.y>1.5){if(rd.y>=0.)go=false;else t=(1.5-ro.y)/rd.y;}
  else if(ro.y<-.15){if(rd.y<=0.)go=false;else t=(-.15-ro.y)/rd.y;}
  if(t>tmax)go=false;
  t+=.07*hash(gl_FragCoord.xy+fract(uT*3.1)*61.);
  if(go)for(int i=0;i<84;i++){
    vec3 pos=ro+t*rd;
    if(sum.a>.97||t>tmax||(pos.y>1.55&&rd.y>0.)||(pos.y<-.2&&rd.y<0.))break;
    float den=map(pos);
    if(den>.01){
      float dif=clamp((den-map(pos+.3*sun))/.5,0.,1.);
      vec3 lin=uSky*.11+uLit*dif*(1.2+2.4*pow(sd,7.));
      vec3 c=mix(vec3(1.),mix(vec3(.1,.105,.14),uSky*.6,.65),den)*lin;
      c=mix(c,sky,1.-exp(-uK.w*t*t));
      float a=den*.5;
      sum+=vec4(c*a,a)*(1.-sum.a);
    }
    t+=max(.045,.042*t);
  }
  vec3 col=sky*(1.-sum.a)+sum.rgb;
  col+=uLit*pow(sd,6.)*.05;
  col*=uK.y;
  col=col/(1.+col);col=pow(col,vec3(.52));
  col*=1.-smoothstep(.55,1.5,length((uv-.5)*vec2(1.,1.15)));
  col*=1.-uK.z*exp(-pow(length((uv-vec2(.5,.56))*vec2(1.3,2.2)),2.)*2.);
  col+=(hash(gl_FragCoord.xy+fract(uT*7.)*91.)-.5)*.022;
  gl_FragColor=vec4(max(col,0.),1.);
}`;
    const sh=(t,src)=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(o));return null}return o};
    const a=sh(gl.VERTEX_SHADER,vs),b=sh(gl.FRAGMENT_SHADER,fs);
    if(a&&b){
      const pr=gl.createProgram();gl.attachShader(pr,a);gl.attachShader(pr,b);gl.linkProgram(pr);gl.useProgram(pr);
      const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
      const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
      /* the noise table: random red, green is red shifted by (37,17) so one bilinear lookup gives two z-slices */
      const N=256,R=new Uint8Array(N*N),tex=new Uint8Array(N*N*4);let sd=1337;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
      for(let i=0;i<N*N;i++)R[i]=rnd()*256|0;
      for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4;tex[i]=R[y*N+x];tex[i+1]=R[((y-17)&255)*N+((x-37)&255)];tex[i+2]=0;tex[i+3]=255}
      const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,tex);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
      const U=k=>gl.getUniformLocation(pr,k),uR=U('uR'),uT=U('uT'),uL=U('uL'),uCam=U('uCam'),uK=U('uK'),uSky=U('uSky'),uLit=U('uLit');gl.uniform1i(U('uN'),0);
      /* camera keys per section: height, pitch, sun elevation, exposure, darkening behind text, haze */
      /* then the colour grade: sky tint, light tint */
      const KEYS=[[2.35,-.17,.05,.62,.45,.012,.10,.12,.40,1,.95,1.08],[1.6,-.08,.07,.5,.1,.016,.09,.10,.34,.95,.95,1.1],[.72,-.02,.12,.28,0,.05,.03,.13,.24,.82,.96,1.1],[-.55,.17,.18,.5,0,.02,.17,.08,.36,1,.9,1.12],[.38,.02,.2,.26,0,.06,.05,.09,.24,.85,.92,1.1],[2.7,-.1,.035,.8,.32,.01,.22,.2,.58,1.05,1,1.12]];
      const scenes=$$('[data-scene]').map(el=>({el,k:+el.dataset.scene}));
      const target=()=>{const mid=innerHeight/2,acc=new Array(12).fill(0);let sw=0;
        scenes.forEach(s=>{const r=s.el.getBoundingClientRect();const c=Math.max(r.top,Math.min(mid,r.bottom));const dist=Math.abs(c-mid)/innerHeight;const w=Math.exp(-dist*dist*14);sw+=w;KEYS[s.k].forEach((v,i)=>acc[i]+=v*w)});
        return sw>0?acc.map(x=>x/sw):KEYS[0].slice()};
      let W=0,H=0,raf=0,t0=performance.now(),last=t0,lx=0,ly=0,tlx=0,tly=0,pose=target(),travel=0,scale=innerWidth<700?.55:.75,ema=16,acc=0;
      const size=()=>{W=Math.max(2,Math.round(innerWidth*scale));H=Math.max(2,Math.round(innerHeight*scale));cv.width=W;cv.height=H;gl.viewport(0,0,W,H)};
      const progress=()=>{const m=document.documentElement.scrollHeight-innerHeight;return m>0?scrollY/m:0};
      const heroFade=()=>{const r=hero.getBoundingClientRect(),s=clamp(-r.top/(r.height*.85),0,1);
        inner.style.transform='translate3d(0,'+(-s*80).toFixed(1)+'px,0)';inner.style.opacity=(1-s*1.25).toFixed(3);inner.style.filter=s>.01?'blur('+(s*10).toFixed(2)+'px)':'none'};
      const draw=(now,still)=>{const dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;
        const tg=target(),k=still?1:1-Math.exp(-dt*2.2);for(let i=0;i<12;i++)pose[i]+=(tg[i]-pose[i])*k;
        const tt=progress()*20;travel+=still?tt-travel:(tt-travel)*(1-Math.exp(-dt*4));
        lx+=(tlx-lx)*(1-Math.exp(-dt*3));ly+=(tly-ly)*(1-Math.exp(-dt*3));
        const time=still?30:(now-t0)/1000+30;
        gl.uniform2f(uR,W,H);gl.uniform1f(uT,time);gl.uniform2f(uL,lx,ly);
        gl.uniform3f(uCam,travel+time*.14,pose[0]+Math.sin(time*.13)*.04,pose[1]+Math.sin(time*.07)*.012);gl.uniform3f(uSky,pose[6],pose[7],pose[8]);gl.uniform3f(uLit,pose[9],pose[10],pose[11]);gl.uniform4f(uK,pose[2],pose[3],pose[4],pose[5]);
        gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
      /* keep the frame rate: drop or raise the internal resolution from the measured frame time */
      const adapt=dt=>{ema+=(dt-ema)*.08;acc+=dt;if(acc<1200)return;acc=0;
        const ns=ema>24?Math.max(.45,scale-.05):ema<13?Math.min(innerWidth<700?.75:1,scale+.05):scale;
        if(Math.abs(ns-scale)>.01){scale=ns;size()}};
      let prev=t0;
      const loop=now=>{raf=0;if(document.hidden)return;adapt(now-prev);prev=now;heroFade();draw(now,false);raf=requestAnimationFrame(loop)};
      const start=()=>{if(!raf&&!document.hidden){prev=last=performance.now();raf=requestAnimationFrame(loop)}};
      size();addEventListener('resize',()=>{size();if(!motion)draw(performance.now(),true)});
      if(motion){
        document.addEventListener('visibilitychange',start);
        if(matchMedia('(hover: hover) and (pointer: fine)').matches){
          addEventListener('pointermove',e=>{tlx=e.clientX/innerWidth*2-1;tly=-(e.clientY/innerHeight*2-1)},{passive:true});
          document.addEventListener('pointerleave',()=>{tlx=tly=0});
        }
        heroFade();start();
      }else{
        let q=0;const still=()=>{q=0;draw(performance.now(),true)};
        addEventListener('scroll',()=>{if(!q)q=requestAnimationFrame(still)},{passive:true});still();
      }
      document.documentElement.classList.add('has-film');
    }
  }
}

/* the reel: the products stand on laptops in a row. Arriving, the lids open and the screens come on; scrolling
   slides the row along, the one in the middle in focus. On narrow screens it is a row you swipe. */
{
  const reel=document.getElementById('reel'),track=document.getElementById('reelTrack'),its=$$('.reel-item',track),bar=document.getElementById('reelBar'),names=$$('#reelIndex button');
  const n=its.length;let wide=false,act=-1;
  const mark=k=>{if(k===act)return;act=k;names.forEach((b,i)=>b.classList.toggle('on',i===k))};
  const lay=()=>{
    const was=wide;wide=motion&&innerWidth>=1000;reel.classList.toggle('pinned',wide);
    if(!wide){if(was)its.forEach(el=>{el.removeAttribute('style')});
      const tr=track.getBoundingClientRect(),c=tr.left+tr.width/2;let best=0,bd=1e9;
      its.forEach((el,k)=>{const r=el.getBoundingClientRect(),d=Math.abs(r.left+r.width/2-c);if(d<bd){bd=d;best=k}});
      mark(best);bar.style.setProperty('--p',(best/(n-1)).toFixed(4));return}
    const r=reel.getBoundingClientRect(),vh=innerHeight;
    if(r.bottom<0||r.top>vh)return;
    const arrive=clamp(1-r.top/(vh*.9),0,1),ea=ease(arrive);
    const p=clamp(-r.top/(r.height-vh),0,1),x=p*(n-1),gap=its[0].offsetWidth*.9;
    its.forEach((el,k)=>{const d=k-x,ad=Math.min(Math.abs(d),2);
      el.style.transform=`translate3d(${(d*gap).toFixed(1)}px,${((1-ea)*90).toFixed(1)}px,${(-ad*220).toFixed(1)}px) rotateY(${(clamp(-d,-1.3,1.3)*24).toFixed(2)}deg)`;
      el.style.opacity=(1-Math.min(ad,1.5)*.5).toFixed(3);
      el.style.setProperty('--dim',(Math.min(ad,1)).toFixed(3));
      el.style.setProperty('--cap',clamp(1-Math.abs(d)*2.6,0,1).toFixed(3));
      el.style.setProperty('--lid',((1-ea)*-62).toFixed(2)+'deg');
      el.style.setProperty('--on',(.12+.88*clamp((arrive-.6)/.4,0,1)).toFixed(3));
    });
    bar.style.setProperty('--p',p.toFixed(4));mark(Math.round(x));
  };
  let qd=0;const req=()=>{if(!qd)qd=requestAnimationFrame(()=>{qd=0;lay()})};
  addEventListener('scroll',req,{passive:true});addEventListener('resize',req);track.addEventListener('scroll',req,{passive:true});lay();
  names.forEach((b,k)=>b.addEventListener('click',()=>{
    if(wide){const top=reel.getBoundingClientRect().top+scrollY,run=reel.offsetHeight-innerHeight;glide.to(top+run*k/(n-1)+2)}
    else its[k].scrollIntoView({behavior:motion?'smooth':'auto',inline:'center',block:'nearest'})}));
}

/* the pill navigation: a soft glide follows the pointer between links */
{
  const links=document.querySelector('.nav-links'),glide=links&&links.querySelector('.nav-glide');
  if(glide)$$('a',links).forEach(a=>a.addEventListener('pointerenter',()=>{glide.style.setProperty('--gx',a.offsetLeft+'px');glide.style.setProperty('--gw',a.offsetWidth+'px');links.classList.add('gl')}));
  if(links)links.addEventListener('pointerleave',()=>links.classList.remove('gl'));
}

/* title cards: section titles come out of the blur, their tracking closing in */
$$('.title-card').forEach(el=>splitWords(el));
if(motion&&'IntersectionObserver' in window){
  const tio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');tio.unobserve(e.target)}}),{rootMargin:'0px 0px -12% 0px'});
  $$('.title-card,.credit').forEach(el=>tio.observe(el));
}else $$('.title-card,.credit').forEach(el=>el.classList.add('in'));
$$('.credit').forEach((el,i)=>el.style.setProperty('--k',i));

/* depth: headings drift a little slower than the page; a soft light follows the pointer across every section */
{
  const par=$$('[data-par]').map(el=>({el,f:+el.dataset.par}));
  const glow=document.getElementById('glow');
  if(motion){
    let q=0;const run=()=>{q=0;const vh=innerHeight;
      par.forEach(p=>{const r=p.el.getBoundingClientRect();if(r.bottom<-200||r.top>vh+200)return;
        const off=(r.top+r.height/2-vh/2)*p.f;p.el.style.transform='translate3d(0,'+off.toFixed(1)+'px,0)'})};
    const req=()=>{if(!q)q=requestAnimationFrame(run)};
    addEventListener('scroll',req,{passive:true});addEventListener('resize',req);run();
    if(glow&&matchMedia('(hover: hover) and (pointer: fine)').matches){
      let x=innerWidth/2,y=innerHeight/2,tx=x,ty=y,g=0;
      const tick=()=>{x+=(tx-x)*.09;y+=(ty-y)*.09;glow.style.transform='translate3d('+(x-400).toFixed(1)+'px,'+(y-400).toFixed(1)+'px,0)';
        g=Math.abs(tx-x)+Math.abs(ty-y)>.5?requestAnimationFrame(tick):0};
      addEventListener('pointermove',e=>{tx=e.clientX;ty=e.clientY;glow.classList.add('on');if(!g)g=requestAnimationFrame(tick)},{passive:true});
      document.addEventListener('pointerleave',()=>glow.classList.remove('on'));
    }
  }
}

/* capability titles: a light passes down the list, one after another */
$$('.cap-list h3').forEach((el,i)=>el.style.setProperty('--k',i));

/* copy the address */
const copyBtn=document.getElementById('copyEmail'),copyLabel=document.getElementById('copyLabel');
copyBtn.addEventListener('click',()=>{const a=copyBtn.dataset.email;const done=t=>{copyLabel.textContent=t;setTimeout(()=>copyLabel.textContent=a,2200)};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(a).then(()=>done('Copied to clipboard'),()=>done(a));else done(a)});
}
