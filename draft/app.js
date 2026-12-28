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
const nav=document.getElementById('nav'),steps=document.getElementById('steps'),stepItems=$$('li',steps),cases=$$('.case');
let lastY=scrollY,ticking=false;
const frame=()=>{ticking=false;const y=scrollY,vh=innerHeight;
  nav.classList.toggle('solid',y>20);
  if(motion)nav.classList.toggle('hide',y>lastY&&y>vh*.8&&!nav.contains(document.activeElement));lastY=y;
  if(!motion){return}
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

/* the film: six scenes drawn live in one fragment shader, fixed behind the page. Each section names its scene;
   as the page scrolls the scenes dissolve into one another through a soft noise mask, the film keeps playing,
   scrubs forward with the scroll and swirls around the pointer. Paused in a hidden tab.
   0 light through smoke, 1 ink in water, 2 liquid chrome, 3 long-exposure light trails, 4 dust in a beam,
   5 a sea of clouds at first light. */
{
  const cv=document.getElementById('film'),hero=document.querySelector('.hero'),inner=document.querySelector('.hero-in');
  const gl=cv&&cv.getContext('webgl',{antialias:false,premultipliedAlpha:false,alpha:false});
  if(gl){
    const vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs=`precision highp float;
uniform vec2 uR,uM;uniform float uT,uS,uH,uZ;uniform float uW[6];
const vec3 GREY=vec3(.55,.57,.63);const vec3 PERI=vec3(.66,.71,1.);
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<5;i++){v+=a*n(p);p=m*p;a*=.5;}return v;}
float fb3(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<3;i++){v+=a*n(p);p=m*p;a*=.5;}return v/.875;}

/* 0: shafts of light falling through drifting smoke */
vec3 sRays(vec2 p,float t,float T){
  vec2 L=vec2(.2+(uM.x-.5)*.3*uH,.72);
  vec2 v=p-L;float r=length(v),a=atan(v.x,-v.y);
  vec2 fl=vec2(T*.018,-T*.01)+t;
  float sh=fb3(vec2(a*9.,T*.035+t))*.6+fb3(vec2(a*24.,-T*.025))*.4;
  sh=smoothstep(.42,.86,sh);
  float cone=smoothstep(1.2,.05,abs(a))*exp(-r*.8);
  float smoke=fbm(p*1.4+fl+fb3(p*.6-fl*.5));
  float dens=.3+1.*smoothstep(.3,.8,smoke);
  float glow=exp(-r*3.4);
  vec3 c=vec3(.016,.017,.024);
  c+=mix(GREY,PERI,.25)*sh*cone*dens*.85;
  c+=GREY*smoothstep(.45,.85,smoke)*.07;
  c+=vec3(.88,.9,1.)*glow*.32;
  return c;
}
/* 1: pale ink unfurling in dark water */
vec3 sInk(vec2 p,float t,float T){
  float k=t*.8+T*.006;
  vec2 q=vec2(fbm(p*1.25+vec2(0.,k)),fbm(p*1.25+vec2(5.2,1.3)-k*.7));
  vec2 r=vec2(fbm(p*1.15+3.2*q+vec2(1.7,9.2)+k*.5),fbm(p*1.15+3.2*q+vec2(8.3,2.8)-k*.4));
  float f=fbm(p*1.05+3.6*r);
  float ink=smoothstep(.42,.86,f);
  float fil=pow(abs(r.x-r.y),1.6);
  vec3 c=vec3(.014,.016,.024);
  c+=mix(vec3(.25,.28,.48),PERI,ink)*ink*1.5;
  c+=GREY*fil*1.4*(1.-ink*.4);
  c+=vec3(1.)*pow(ink,4.)*.38;
  return c;
}
/* 2: a slow sheet of liquid chrome under studio light */
float hgt(vec2 p,float t){vec2 q=vec2(fb3(p*.8+vec2(t,0.)),fb3(p*.8+vec2(3.1,t*.8)));return fbm(p*1.05+q*1.9);}
vec3 sChrome(vec2 p,float t,float T){
  float k=t*.9+T*.006,e=.0035;
  float a=hgt(p,k),bx=hgt(p+vec2(e,0.),k),by=hgt(p+vec2(0.,e),k);
  vec3 N=normalize(vec3((a-bx)/e*.32,(a-by)/e*.32,1.));
  vec3 R=reflect(vec3(0.,0.,-1.),N);
  float env=smoothstep(.16,.0,abs(R.y-.42+(uM.y-.5)*.2*uH))*1.1+smoothstep(.3,.0,abs(R.y+.55))*.22+smoothstep(.12,.0,abs(R.x-.5+(uM.x-.5)*.3*uH))*.55;
  float fres=pow(1.-N.z,1.6);
  vec3 c=vec3(.016,.017,.022)+mix(GREY,vec3(.92,.94,1.),.55)*env*.3+PERI*fres*.2;
  return c*(.75+.25*a);
}
/* 3: long-exposure light trails sweeping across */
vec3 sTrails(vec2 p,float t,float T){
  vec3 c=vec3(.012,.013,.018);
  for(int i=0;i<8;i++){
    float fi=float(i);
    float y=(fi-3.5)*.085+.07*sin(p.x*1.2+fi*1.7+t*6.+T*.05)+.025*sin(p.x*3.3-fi+T*.09);
    float d=abs(p.y-y),w=.0018+.0016*fract(fi*.618);
    float head=fract(p.x*.22-T*(.035+.012*fi)+fi*.37-uS*.3);
    float streak=smoothstep(0.,.85,head)*smoothstep(1.,.93,head);
    vec3 tint=mix(GREY,PERI,fract(fi*.618+.2));
    c+=tint*(exp(-d*d/(w*w*3.))*.85+.0035/(d+.0035)*.1)*(.18+1.1*streak);
  }
  c+=PERI*.035*fb3(p*1.8+vec2(T*.01,0.));
  return c*(1.-smoothstep(.25,.6,abs(p.y)));
}
/* 4: dust turning slowly in a beam of light */
vec3 sDust(vec2 p,float t,float T,float asp){
  vec2 o=vec2(-asp*.5-.05,.62);vec2 dir=normalize(vec2(1.,-.62));
  vec2 rel=p-o;float al=dot(rel,dir),ac=abs(dir.x*rel.y-dir.y*rel.x);
  float wd=.05+al*.2;
  float beam=smoothstep(wd,wd*.15,ac)*smoothstep(0.,.25,al)*exp(-al*.45);
  beam*=.7+.3*fb3(vec2(al*2.2-T*.02,ac*7.));
  vec3 c=vec3(.011,.012,.016)+vec3(.8,.83,.95)*beam*.2;
  for(int l=0;l<3;l++){
    float fl=float(l),sc=9.+fl*9.;
    vec2 g=p*sc+vec2(T*.012*sc,T*(.004-.003*fl)*sc)+fl*7.31+vec2(0.,uS*sc*.2);
    vec2 id=floor(g),f=fract(g)-.5;
    float rnd=h(id+fl*3.7);
    vec2 off=(vec2(h(id+3.1),h(id+5.7))-.5)*.6+.12*vec2(sin(T*.4+rnd*6.28),cos(T*.3+rnd*6.28));
    float d=length(f-off),sz=.035+.05*h(id+9.);
    float soft=fl==0.?.0:.6;
    float pt=smoothstep(sz,sz*(.15+.0*soft),d)*step(.5,rnd);
    c+=vec3(.95,.96,1.)*pt*(beam*2.8+.018)*(1.-fl*.22)*(.55+.45*sin(T*1.1+rnd*30.));
  }
  return c;
}
/* 5: a sea of clouds under the first light */
vec3 sClouds(vec2 p,float t,float T){
  float hz=-.26;
  vec3 c=mix(vec3(.05,.055,.08),vec3(.012,.013,.02),smoothstep(hz,.55,p.y));
  float sun=exp(-length((p-vec2((uM.x-.5)*.15*uH,hz))*vec2(.55,2.))*2.4);
  c+=vec3(.76,.8,1.)*sun*.6+PERI*exp(-abs(p.y-hz)*10.)*.16;
  if(p.y<hz){
    float dz=hz-p.y;vec2 uv=vec2(p.x/dz,1./dz)*.3;uv.y+=T*.025+t*4.;
    float cl=fbm(uv*.9+fb3(uv*.45)*1.3);
    float lit=smoothstep(.38,.82,cl);
    vec3 cc=mix(vec3(.03,.032,.046),vec3(.66,.7,.84),lit*(.3+1.*exp(-abs(p.x)*1.5)*exp(-dz*2.)));
    c=mix(cc,c,exp(-dz*7.)*.85);
  }
  vec2 sg=p*95.;float st=h(floor(sg));
  c+=vec3(.82,.86,1.)*step(.9965,st)*smoothstep(-.05,.4,p.y)*.55*(.6+.4*sin(T*2.+st*40.));
  return c;
}
void main(){
  vec2 uv=gl_FragCoord.xy/uR;float asp=uR.x/uR.y;vec2 p=(gl_FragCoord.xy-.5*uR)/uR.y;
  float T=uT,t=uT*.0008+uS*.25;
  p*=1.-uZ*.18;
  vec2 m=(uM-.5)*vec2(asp,1.);vec2 d=p-m;float r=length(d);
  float sw=uH*.45*exp(-r*r*5.);p+=vec2(-d.y,d.x)*sw;
  /* scenes dissolve through a soft noise mask: neighbours lean opposite ways */
  float mk=(smoothstep(.3,.7,fb3(p*2.2+vec2(T*.02,0.)))-.5)*2.;
  float w0=uW[0],w1=uW[1],w2=uW[2],w3=uW[3],w4=uW[4],w5=uW[5];
  w0=clamp(w0+mk*w0*(1.-w0)*1.6,0.,1.);w1=clamp(w1-mk*w1*(1.-w1)*1.6,0.,1.);w2=clamp(w2+mk*w2*(1.-w2)*1.6,0.,1.);
  w3=clamp(w3-mk*w3*(1.-w3)*1.6,0.,1.);w4=clamp(w4+mk*w4*(1.-w4)*1.6,0.,1.);w5=clamp(w5-mk*w5*(1.-w5)*1.6,0.,1.);
  float ws=max(w0+w1+w2+w3+w4+w5,.0001);
  vec3 col=vec3(0.);
  if(uW[0]>.003)col+=w0*sRays(p,t,T);
  if(uW[1]>.003)col+=w1*sInk(p,t,T);
  if(uW[2]>.003)col+=w2*sChrome(p,t,T);
  if(uW[3]>.003)col+=w3*sTrails(p,t,T);
  if(uW[4]>.003)col+=w4*sDust(p,t,T,asp);
  if(uW[5]>.003)col+=w5*sClouds(p,t,T);
  col/=ws;
  col+=PERI*sw*.12;
  col*=1.-smoothstep(.6,1.5,length((uv-vec2(.5,.5))*vec2(1.,1.1)));
  float pocket=(.4*w0+.25*w5)/ws;
  col*=1.-pocket*exp(-pow(length((uv-vec2(.5,.58))*vec2(1.25,2.1)),2.)*2.2);
  col+=(h(gl_FragCoord.xy+fract(uT*7.)*91.)-.5)*.03;
  gl_FragColor=vec4(max(col,0.),1.);
}`;
    const sh=(t,src)=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(o));return null}return o};
    const a=sh(gl.VERTEX_SHADER,vs),b=sh(gl.FRAGMENT_SHADER,fs);
    if(a&&b){
      const pr=gl.createProgram();gl.attachShader(pr,a);gl.attachShader(pr,b);gl.linkProgram(pr);gl.useProgram(pr);
      const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
      const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
      const U=k=>gl.getUniformLocation(pr,k),uR=U('uR'),uT=U('uT'),uS=U('uS'),uH=U('uH'),uM=U('uM'),uZ=U('uZ'),uW=U('uW');
      const scenes=$$('[data-scene]').map(el=>({el,k:+el.dataset.scene}));
      /* how much each scene the scroll position asks for: sections weigh by how near their middle is to the screen's */
      const target=()=>{const mid=innerHeight/2,acc=[0,0,0,0,0,0];let sw=0;
        scenes.forEach(s=>{const r=s.el.getBoundingClientRect();const c=Math.max(r.top,Math.min(mid,r.bottom));const dist=Math.abs(c-mid)/innerHeight;const wgt=Math.exp(-dist*dist*16);sw+=wgt;acc[s.k]+=wgt});
        return sw>0?acc.map(x=>x/sw):[1,0,0,0,0,0]};
      let W=0,H=0,raf=0,t0=performance.now(),last=t0,mx=.5,my=.5,tmx=.5,tmy=.5,hov=0,thov=0,zoom=0,cur=target(),tgt=cur.slice();
      const size=()=>{const dpr=Math.min(devicePixelRatio||1,1.5)*.7;W=Math.max(1,Math.round(innerWidth*dpr));H=Math.max(1,Math.round(innerHeight*dpr));cv.width=W;cv.height=H;gl.viewport(0,0,W,H)};
      const draw=now=>{const t=(now-t0)/1000;mx+=(tmx-mx)*.06;my+=(tmy-my)*.06;hov+=(thov-hov)*.05;
        const k=1-Math.exp(-Math.min(.1,Math.max(0,(now-last)/1000))*2.6);last=now;for(let i=0;i<6;i++)cur[i]+=(tgt[i]-cur[i])*k;
        gl.uniform2f(uR,W,H);gl.uniform1f(uT,t+40.);gl.uniform1f(uS,scrollY*.0006);gl.uniform1f(uH,hov);gl.uniform2f(uM,mx,1.-my);
        gl.uniform1f(uZ,zoom);gl.uniform1fv(uW,new Float32Array(cur));gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
      const loop=now=>{raf=0;if(document.hidden)return;draw(now);raf=requestAnimationFrame(loop)};
      const start=()=>{if(!raf&&!document.hidden)raf=requestAnimationFrame(loop)};
      size();addEventListener('resize',()=>{size();if(!motion){cur=target();draw(t0+30000)}});
      if(motion){
        document.addEventListener('visibilitychange',start);
        if(matchMedia('(hover: hover) and (pointer: fine)').matches){
          addEventListener('pointermove',e=>{tmx=e.clientX/innerWidth;tmy=e.clientY/innerHeight;thov=1},{passive:true});
          document.addEventListener('pointerleave',()=>{thov=0});
        }
        const onS=()=>{tgt=target();const r=hero.getBoundingClientRect(),s=Math.min(1,Math.max(0,-r.top/(r.height*.85)));zoom=s;
          inner.style.transform='translateY('+(-s*80).toFixed(1)+'px)';inner.style.opacity=(1-s*1.25).toFixed(3);inner.style.filter=s>.01?'blur('+(s*10).toFixed(2)+'px)':'none'};
        addEventListener('scroll',()=>requestAnimationFrame(onS),{passive:true});onS();cur=tgt.slice();
        start();
      }else{
        /* still frames: the scene changes with the section, nothing moves */
        let q=0;const still=()=>{q=0;cur=target();draw(t0+30000)};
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
  addEventListener('scroll',()=>requestAnimationFrame(lay),{passive:true});addEventListener('resize',lay);
  track.addEventListener('scroll',()=>requestAnimationFrame(lay),{passive:true});lay();
  names.forEach((b,k)=>b.addEventListener('click',()=>{
    if(wide){const top=reel.getBoundingClientRect().top+scrollY,run=reel.offsetHeight-innerHeight;scrollTo({top:top+run*k/(n-1)+2,behavior:motion?'smooth':'auto'})}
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

/* copy the address */
const copyBtn=document.getElementById('copyEmail'),copyLabel=document.getElementById('copyLabel');
copyBtn.addEventListener('click',()=>{const a=copyBtn.dataset.email;const done=t=>{copyLabel.textContent=t;setTimeout(()=>copyLabel.textContent=a,2200)};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(a).then(()=>done('Copied to clipboard'),()=>done(a));else done(a)});
}
