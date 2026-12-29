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

/* the film: one continuous flight through volumetric clouds, rendered the way film and game skies are. Light is
   absorbed and scattered through the cloud (Beer-Lambert transmittance, a two-lobe Henyey-Greenstein phase so edges
   glow toward the sun, a powder term for dark cores), each sample marches toward the sun for self-shadowing, and the
   sky lights the shadows from above. Every frame jitters its rays and blends into the last, so the picture settles
   clean and moves fluidly; a full-resolution pass adds light shafts and a lens streak when the sun shows through, and
   fine grain. The scroll is the throttle; each section sets height, pitch, sun, exposure and colour. */
if(d.dataset.sky!=='real'){
  const cv=document.getElementById('film'),hero=document.querySelector('.hero'),inner=document.querySelector('.hero-in');
  const gl=cv&&cv.getContext('webgl',{antialias:false,premultipliedAlpha:false,alpha:false,powerPreference:'high-performance'});
  if(gl){
    const vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fsC=`precision highp float;
uniform vec2 uR,uL,uJ;uniform float uT,uBlend,uRoll;uniform sampler2D uN,uPrev;uniform vec3 uCam,uSky,uLit;uniform vec4 uK;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec3 x){vec3 p=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  vec2 uv=p.xy+vec2(37.,17.)*p.z+f.xy;vec2 rg=texture2D(uN,(uv+.5)/256.).yx;return mix(rg.x,rg.y,f.z);}
float hg(float c,float g){float g2=g*g;return .0795775*(1.-g2)/pow(1.+g2-2.*g*c,1.5);}
const float BOT=0.,TOP=2.4;
vec3 wind(vec3 p){return p+vec3(uT*.03,0.,-uT*.06);}
float remap(float v,float lo,float hi){return clamp((v-lo)/max(hi-lo,1e-3),0.,1.);}
/* a weather map decides, column by column, how much sky is covered and how tall the clouds grow: open gaps, a
   rolling sea, and towering cumulus where coverage is high. The shape is carved from it and the edges are eroded by
   fine, swirling detail near the camera. */
float dens(vec3 p,float detail){
  float hh=clamp((p.y-BOT)/(TOP-BOT),0.,1.);
  vec3 q=wind(p);
  float wc=.65*noise(vec3(q.xz*.085,1.7))+.35*noise(vec3(q.xz*.21,4.1));
  float cov=smoothstep(.3,.72,wc);
  float ctop=mix(.42,1.,smoothstep(.45,.8,wc));
  float grad=smoothstep(0.,.06,hh)*smoothstep(ctop,ctop*.45,hh);
  if(grad<=0.)return 0.;
  float shape=.5*noise(q*.42)+.3*noise(q*.93)+.2*noise(q*1.9);
  /* billows: rounded cauliflower lobes over the whole cloud, strongest on the tops */
  float bl=1.-abs(noise(q*2.6+vec3(0.,uT*.015,0.))*2.-1.);shape+=(bl-.55)*.16*(.4+hh);
  float d=remap(shape*grad,.6-cov*.48,1.);
  if(d<=0.)return 0.;
  if(detail>0.){vec3 w=q*4.+vec3(noise(q*2.1),0.,noise(q*2.1+7.))*1.4;
    float de=.62*noise(w+vec3(0.,uT*.03,0.))+.38*noise(w*2.2);d=remap(d,(1.-de)*.38*detail,1.);}
  return clamp(d*2.,0.,1.);
}
vec3 skyb(vec3 rd){
  vec3 s=uSky*mix(.05,.0018,smoothstep(0.,.5,rd.y));
  s+=uSky*.8*exp(-abs(rd.y-.01)*10.);
  return mix(s,uSky*.09+uLit*.006,smoothstep(-.02,-.35,rd.y));
}
vec3 skyc(vec3 rd,vec3 sun){
  float sd=clamp(dot(rd,sun),0.,1.);
  vec3 s=uSky*mix(.05,.0018,smoothstep(0.,.5,rd.y));
  s+=uSky*.8*exp(-abs(rd.y-.01)*10.)+vec3(.35,.3,.9)*.01*exp(-abs(rd.y-.16)*4.);
  s=mix(s,uSky*.09+uLit*.006,smoothstep(-.02,-.35,rd.y));
  s+=uLit*(pow(sd,2600.)*2.6+hg(dot(rd,sun),.8)*.012+pow(sd,7.)*.03);
  return s;
}
void main(){
  vec2 fc=gl_FragCoord.xy+uJ;
  vec2 p=(2.*fc-uR)/uR.y;vec2 uv=gl_FragCoord.xy/uR;
  float rl=uRoll;p=mat2(cos(rl),-sin(rl),sin(rl),cos(rl))*p;
  float yaw=uL.x*.09,pit=uCam.z+uL.y*.05;
  vec3 ro=vec3(sin(uT*.04)*.2,uCam.y,uCam.x);
  vec3 fw=normalize(vec3(sin(yaw),sin(pit),cos(yaw)));
  vec3 rt=normalize(cross(vec3(0.,1.,0.),fw)),up=cross(fw,rt);
  vec3 rd=normalize(p.x*rt+p.y*up+1.7*fw);
  vec3 sun=normalize(vec3(.62,uK.x,1.));
  float cosT=dot(rd,sun);
  vec3 sky=skyc(rd,sun);
  vec3 L=vec3(0.);float T=1.,dsum=0.,wsum=0.;
  float t0=0.,t1=16.;
  if(abs(rd.y)>1e-4){float ta=(BOT-ro.y)/rd.y,tb=(TOP-ro.y)/rd.y;t0=max(min(ta,tb),0.);t1=min(max(ta,tb),16.);}
  else if(ro.y<BOT||ro.y>TOP)t1=-1.;
  if(t1>t0){
    float dt=clamp((t1-t0)/44.,.035,.4);
    float t=t0+dt*hash(fc*1.37+fract(uT*1.7)*53.);
    for(int i=0;i<60;i++){
      if(t>t1||T<.015)break;
      vec3 pos=ro+rd*t;
      float d=dens(pos,t<5.?1.:0.);
      if(d>.002){
        float ld=0.,ls=.12;vec3 lp=pos;
        for(int k=0;k<5;k++){lp+=sun*ls;ld+=dens(lp,0.)*ls;ls*=1.7;}
        /* multiple scattering, approximated in octaves: each one lets light reach deeper and scatters it more evenly;
           the first carries a sharp forward lobe, the silver rim on edges facing the sun */
        vec3 Ls=vec3(0.);float oa=1.,ob=1.,oc=1.;
        for(int o=0;o<3;o++){float ph=mix(hg(cosT,.68*oc),hg(cosT,-.22*oc),.3)+(o==0?.18*hg(cosT,.93):0.);Ls+=vec3(oa*exp(-ld*6.*ob)*ph);oa*=.5;ob*=.4;oc*=.5;}
        float powder=1.-exp(-d*10.);
        float hh=clamp((pos.y-BOT)/(TOP-BOT),0.,1.);
        vec3 amb=uSky*mix(.5,2.4,hh)*1.25+vec3(.012);
        vec3 S=(uLit*(Ls*20.+.25*exp(-ld*3.))*mix(.5,1.,powder)+amb)*d;
        float ext=d*6.;
        float Ts=exp(-ext*dt);
        vec3 Si=(S-S*Ts)/max(ext,1e-4);
        L+=T*Si;dsum+=t*T*(1.-Ts);wsum+=T*(1.-Ts);T*=Ts;
      }
      t+=dt;
    }
  }
  float depth=wsum>0.?dsum/wsum:16.;
  vec3 col=L+T*sky;
  vec3 haze=skyb(normalize(vec3(rd.x,max(rd.y,.0)*.3,rd.z)))+uLit*pow(clamp(cosT,0.,1.),7.)*.03;
  col=mix(col,haze,(1.-exp(-uK.w*depth*depth))*(1.-T*.6));
  col*=uK.y;
  col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14);
  col=pow(clamp(col,0.,1.),vec3(.4545));
  vec3 prev=clamp(texture2D(uPrev,uv).rgb,col-.045,col+.045);
  gl_FragColor=vec4(mix(prev,col,uBlend),1.);
}`;
    const fsB=`precision highp float;
uniform vec2 uR,uSun,uSz;uniform float uT,uFlare,uPocket,uSpd;uniform sampler2D uC;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){
  vec2 uv=gl_FragCoord.xy/uR;
  vec3 c=texture2D(uC,uv).rgb;
  /* recover crispness lost to the lower internal resolution */
  vec2 tx=1./uSz;vec3 nb=texture2D(uC,uv+vec2(tx.x,0.)).rgb+texture2D(uC,uv-vec2(tx.x,0.)).rgb+texture2D(uC,uv+vec2(0.,tx.y)).rgb+texture2D(uC,uv-vec2(0.,tx.y)).rgb;
  c=max(c+(c-nb*.25)*.3,0.);
  /* speed: a zoom blur toward the horizon when the scroll pushes the camera forward fast */
  if(uSpd>.004){vec2 dir=(uv-vec2(.5,.46))*uSpd*.075;vec3 a=c;
    for(int i=1;i<7;i++)a+=texture2D(uC,uv-dir*float(i)/6.).rgb;c=a/7.;}
  if(uFlare>.002){
    float vis=smoothstep(.25,.75,dot(texture2D(uC,clamp(uSun,0.,1.)).rgb,vec3(.333)));
    float f=uFlare*vis;
    if(f>.002){
      vec2 dl=(uv-uSun)/18.;vec2 s=uv-dl*hash(gl_FragCoord.xy+fract(uT)*13.);float dec=1.;vec3 acc=vec3(0.);
      for(int i=0;i<18;i++){s-=dl;acc+=max(texture2D(uC,s).rgb-.55,0.)*dec;dec*=.9;}
      c+=acc*.05*f*vec3(.92,.94,1.);
      vec2 d=uv-uSun;d.x*=uR.x/uR.y;
      c+=vec3(.55,.63,1.)*exp(-abs(d.y)*110.)*exp(-abs(d.x)*1.6)*.1*f;
      c+=vec3(.6,.66,1.)*exp(-length(d+d*1.6)*18.)*.05*f+vec3(.5,.55,1.)*exp(-length(d*-1.+vec2(0.,0.)+d*2.2)*30.)*.03*f;
    }
  }
  c*=1.-smoothstep(.55,1.5,length((uv-.5)*vec2(1.,1.15)));
  c*=1.-uPocket*exp(-pow(length((uv-vec2(.5,.56))*vec2(1.3,2.2)),2.)*2.);
  c+=(hash(gl_FragCoord.xy+fract(uT*7.)*91.)-.5)*.02;
  gl_FragColor=vec4(max(c,0.),1.);
}`;
    const sh=(t,src)=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(o));return null}return o};
    const mk=fs=>{const a=sh(gl.VERTEX_SHADER,vs),b=sh(gl.FRAGMENT_SHADER,fs);if(!a||!b)return null;const pr=gl.createProgram();gl.attachShader(pr,a);gl.attachShader(pr,b);gl.bindAttribLocation(pr,0,'p');gl.linkProgram(pr);return gl.getProgramParameter(pr,gl.LINK_STATUS)?pr:null};
    const PC=mk(fsC),PB=mk(fsB);
    if(PC&&PB){
      const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
      /* noise table: random red, green is red shifted by (37,17): one bilinear lookup gives two z-slices */
      const N=256,R=new Uint8Array(N*N),tex=new Uint8Array(N*N*4);let sd=1337;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
      for(let i=0;i<N*N;i++)R[i]=rnd()*256|0;
      for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4;tex[i]=R[y*N+x];tex[i+1]=R[((y-17)&255)*N+((x-37)&255)];tex[i+3]=255}
      const mkTex=(w,h,type,data)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,type,data||null);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        const wrap=data?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap);return t};
      const noiseTex=mkTex(N,N,gl.UNSIGNED_BYTE,tex);
      /* accumulation targets: half float where the device can render and filter it, bytes otherwise */
      const hf=gl.getExtension('OES_texture_half_float'),hfl=gl.getExtension('OES_texture_half_float_linear');
      let accType=gl.UNSIGNED_BYTE;
      if(hf&&hfl){const t=mkTex(4,4,hf.HALF_FLOAT_OES),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
        if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE)accType=hf.HALF_FLOAT_OES;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteTexture(t);gl.deleteFramebuffer(f)}
      let tgts=[];
      const UC=k=>gl.getUniformLocation(PC,k),UB=k=>gl.getUniformLocation(PB,k);
      const c={R:UC('uR'),L:UC('uL'),J:UC('uJ'),T:UC('uT'),Bl:UC('uBlend'),Ro:UC('uRoll'),N:UC('uN'),P:UC('uPrev'),Cam:UC('uCam'),Sky:UC('uSky'),Lit:UC('uLit'),K:UC('uK')};
      const bU={R:UB('uR'),Sun:UB('uSun'),T:UB('uT'),F:UB('uFlare'),Po:UB('uPocket'),C:UB('uC'),Sz:UB('uSz'),Spd:UB('uSpd')};
      /* camera keys per section: height, pitch, sun elevation, exposure, darkening behind text, haze, sky tint, light tint */
      const KEYS=[[2.0,-.2,.035,.36,.42,.0045,.10,.12,.40,1,.95,1.08],[1.3,-.04,.08,.28,.1,.014,.09,.10,.34,.95,.95,1.1],[.85,-.02,.13,.15,0,.04,.03,.13,.24,.82,.96,1.1],[-.6,.17,.2,.3,0,.016,.17,.08,.36,1,.9,1.12],[.5,.02,.22,.14,0,.05,.05,.09,.24,.85,.92,1.1],[2.3,-.1,.04,.42,.3,.0045,.22,.2,.58,1.05,1,1.12]];
      const scenes=$$('[data-scene]').map(el=>({el,k:+el.dataset.scene}));
      const target=()=>{const mid=innerHeight/2,acc=new Array(12).fill(0);let sw=0;
        scenes.forEach(s=>{const r=s.el.getBoundingClientRect();const cc=Math.max(r.top,Math.min(mid,r.bottom));const dist=Math.abs(cc-mid)/innerHeight;const w=Math.exp(-dist*dist*14);sw+=w;KEYS[s.k].forEach((v,i)=>acc[i]+=v*w)});
        return sw>0?acc.map(x=>x/sw):KEYS[0].slice()};
      let W=0,H=0,CW=0,CH=0,raf=0,t0=performance.now(),last=t0,lx=0,ly=0,tlx=0,tly=0,pose=target(),travel=0,scale=innerWidth<700?.55:.72,ema=16,accT=0,cur=0,fresh=true,frame=0,spd=0;
      const size=()=>{const dpr=Math.min(devicePixelRatio||1,2);CW=Math.round(innerWidth*dpr);CH=Math.round(innerHeight*dpr);cv.width=CW;cv.height=CH;
        W=Math.max(2,Math.round(innerWidth*scale));H=Math.max(2,Math.round(innerHeight*scale));
        tgts.forEach(g=>{gl.deleteTexture(g.t);gl.deleteFramebuffer(g.f)});
        tgts=[0,1].map(()=>{const t=mkTex(W,H,accType),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f}});
        gl.bindFramebuffer(gl.FRAMEBUFFER,null);fresh=true};
      const progress=()=>{const m=document.documentElement.scrollHeight-innerHeight;return m>0?scrollY/m:0};
      const heroFade=()=>{const r=hero.getBoundingClientRect(),s=clamp(-r.top/(r.height*.85),0,1);
        inner.style.transform='translate3d(0,'+(-s*80).toFixed(1)+'px,0)';inner.style.opacity=(1-s*1.25).toFixed(3);inner.style.filter=s>.01?'blur('+(s*10).toFixed(2)+'px)':'none'};
      const HAL=[[.5,.333],[.25,.667],[.75,.111],[.125,.444],[.625,.778],[.375,.222],[.875,.556],[.0625,.889]];
      const draw=(now,still)=>{const dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;
        const tg=target(),k=still?1:1-Math.exp(-dt*2.2),before=pose.slice(0,3);for(let i=0;i<12;i++)pose[i]+=(tg[i]-pose[i])*k;
        const tt=progress()*20,pt=travel;travel+=still?tt-travel:(tt-travel)*(1-Math.exp(-dt*4));
        lx+=(tlx-lx)*(1-Math.exp(-dt*3));ly+=(tly-ly)*(1-Math.exp(-dt*3));
        const time=still?30:(now-t0)/1000+30;
        /* the opening shot: the camera starts tilted up into the dark sky and tilts down onto the cloud sea as the light comes up */
        const io=still?1:ease(clamp((now-t0)/3200,0,1));
        const camY=pose[0]+(1-io)*.5+(still?0:Math.sin(time*.13)*.04),pitch=pose[1]+(1-io)*.42+(still?0:Math.sin(time*.07)*.012),expo=pose[3]*(.15+.85*io);
        const roll=(still?0:Math.sin(time*.09)*.03)+lx*.025;
        const motionAmt=Math.abs(travel-pt)*3+Math.abs(pose[0]-before[0])*6+Math.abs(pose[1]-before[1])*20+(1-io)*.3;
        const blend=fresh||still?1:clamp(.2+motionAmt*2.5,.2,.85);fresh=false;
        spd+=((still||dt<=0?0:clamp(Math.abs(travel-pt)/dt/7,0,1))-spd)*(1-Math.exp(-dt*6));
        const j=HAL[frame++%8];
        /* pass one: clouds into the accumulation target, blended with the previous frame */
        const src=tgts[cur],dst=tgts[1-cur];
        gl.bindFramebuffer(gl.FRAMEBUFFER,dst.f);gl.viewport(0,0,W,H);gl.useProgram(PC);
        gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,noiseTex);gl.uniform1i(c.N,0);
        gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,src.t);gl.uniform1i(c.P,1);
        gl.uniform2f(c.R,W,H);gl.uniform2f(c.L,lx,ly);gl.uniform2f(c.J,still?0:j[0]-.5,still?0:j[1]-.5);gl.uniform1f(c.T,time);gl.uniform1f(c.Bl,blend);gl.uniform1f(c.Ro,roll);
        gl.uniform3f(c.Cam,travel+time*.14,camY,pitch);gl.uniform3f(c.Sky,pose[6],pose[7],pose[8]);gl.uniform3f(c.Lit,pose[9],pose[10],pose[11]);
        gl.uniform4f(c.K,pose[2],expo,pose[4],pose[5]);
        gl.drawArrays(gl.TRIANGLE_STRIP,0,4);cur=1-cur;
        /* where the sun lands on screen, for the shafts and the streak */
        const yaw=lx*.09,pit=pitch+ly*.05,fw=[Math.sin(yaw),Math.sin(pit),Math.cos(yaw)],fl=Math.hypot(...fw);fw.forEach((v,i)=>fw[i]=v/fl);
        const rt=[fw[2],0,-fw[0]],rl=Math.hypot(...rt);rt.forEach((v,i)=>rt[i]=v/rl);
        const upv=[fw[1]*rt[2]-fw[2]*rt[1],fw[2]*rt[0]-fw[0]*rt[2],fw[0]*rt[1]-fw[1]*rt[0]];
        const sn=[.62,pose[2],1],sl=Math.hypot(...sn);sn.forEach((v,i)=>sn[i]=v/sl);
        const dz=sn[0]*fw[0]+sn[1]*fw[1]+sn[2]*fw[2];let flare=0,su=[.5,.5];
        if(dz>.05){const qx=(sn[0]*rt[0]+sn[1]*rt[1]+sn[2]*rt[2])/dz*1.7,qy=(sn[0]*upv[0]+sn[1]*upv[1]+sn[2]*upv[2])/dz*1.7;
          const cr=Math.cos(roll),sr=Math.sin(roll),px=cr*qx-sr*qy,py=sr*qx+cr*qy;
          su=[(px*(H/W)+1)/2,(py+1)/2];flare=clamp(1.4-Math.max(Math.abs(su[0]-.5),Math.abs(su[1]-.5))*2,0,1)*io}
        /* pass two: full resolution, light shafts, streak, vignette, grain */
        gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,CW,CH);gl.useProgram(PB);
        gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tgts[cur].t);gl.uniform1i(bU.C,0);
        gl.uniform2f(bU.R,CW,CH);gl.uniform2f(bU.Sun,su[0],su[1]);gl.uniform1f(bU.T,time);gl.uniform1f(bU.F,flare);gl.uniform1f(bU.Po,pose[4]);gl.uniform2f(bU.Sz,W,H);gl.uniform1f(bU.Spd,spd);
        gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
      /* keep the frame rate: the internal resolution follows the measured frame time */
      const adapt=dt=>{ema+=(dt-ema)*.08;accT+=dt;if(accT<1200)return;accT=0;
        const ns=ema>24?Math.max(.4,scale-.06):ema<13?Math.min(innerWidth<700?.7:.9,scale+.05):scale;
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

/* the real sky: filmed footage in place of the rendered flight. Two clips: "flight" (default), a real flight low
   over cloud tops graded day for night, and "dusk", a timelapse over a cloud sea from dusk into night
   (data-sky-clip picks). Each is kept as a sequence of stills so the scroll can scrub it exactly (each frame crossfades into the next, so
   the motion is fluid between stills). At rest the footage keeps drifting a little around where the scroll left
   it. A grade turns the warm horizon toward the house periwinkle and lifts the blacks to the page ground; the
   frame sits slightly oversized and leans with the pointer; vignette and fine grain on top. Footage: Pexels and Mixkit, free
   licence, see assets/sky/NOTICE.md. */
if(d.dataset.sky==='real'){
  const cv=document.getElementById('film'),hero=document.querySelector('.hero'),inner=document.querySelector('.hero-in');
  const film=cv&&cv.parentNode;
  const CLIPS={dusk:{n:93,night:0,drift:0,k:1},flight:{n:120,night:1,drift:7,k:.8}};
  const clip=d.dataset.skyClip in CLIPS?d.dataset.skyClip:'flight',C=CLIPS[clip];
  const N=C.n,base=d.dataset.skyBase||'../assets/',src=i=>base+'sky/'+clip+'/f'+String(i+1).padStart(3,'0')+'.webp';
  if(film){film.style.backgroundImage='linear-gradient(rgba(5,5,6,.35),rgba(5,5,6,.6)),url('+src(0)+')';film.style.backgroundSize='cover';film.style.backgroundPosition='center'}
  const gl=cv&&motion&&cv.getContext('webgl',{antialias:false,alpha:false,premultipliedAlpha:false});
  if(gl){
    const vs='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
    const fs=`precision highp float;varying vec2 v;
uniform sampler2D uA,uB;uniform float uM,uT,uK,uIn,uN;uniform vec2 uR,uI,uP;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){
  vec2 uv=v;float ar=uR.x/uR.y,ia=uI.x/uI.y;
  vec2 s=ar>ia?vec2(1.,ia/ar):vec2(ar/ia,1.);
  float z=1.1-.035*uIn;
  uv=(uv-.5)*s/z+.5+uP*vec2(.014,.01)+vec2(sin(uT*.05)*.004,cos(uT*.04)*.003);
  uv.y=1.-uv.y;
  vec3 c=mix(texture2D(uA,uv).rgb,texture2D(uB,uv).rgb,uM);
  c=pow(c,vec3(2.2));
  float l=dot(c,vec3(.2126,.7152,.0722));
  float warm=smoothstep(.0,.35,(c.r-c.b)/(l+.015));
  c=mix(c,l*vec3(.7,.74,1.08)*1.1,warm*.92);
  c=mix(vec3(l),c,.82)*vec3(.9,.93,1.06);
  /* day for night: the sky falls away, the clouds keep a cool moonlit edge */
  vec3 c0=mix(texture2D(uA,uv).rgb,texture2D(uB,uv).rgb,uM);
  float skyM=smoothstep(.15,.45,(c0.b-c0.r)/(dot(c0,vec3(.333))+.02));
  float ln=pow(l,2.6);vec3 nite=(ln*vec3(.5,.56,.95)*.5+pow(l,8.)*vec3(.6,.65,1.)*.25)*mix(1.,.08,skyM);
  c=mix(c,nite,uN);
  c*=uK;
  vec2 q=v-.5;c*=1.-dot(q,q)*1.15;
  c*=1.-.5*exp(-pow((v.y-.5)*2.,2.))*smoothstep(.7,.0,abs(v.x-.5));
  c=pow(max(c,0.),vec3(1./2.2));
  c=c*.96+vec3(.018,.018,.022);
  c+=(h(v*uR+fract(uT*7.3))-.5)*.02;
  gl_FragColor=vec4(c,1.);
}`;
    const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};
    const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,vs));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(P);
    if(gl.getProgramParameter(P,gl.LINK_STATUS)){
      gl.useProgram(P);
      const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
      const loc=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
      const U={};['uA','uB','uM','uT','uK','uIn','uN','uR','uI','uP'].forEach(n=>U[n]=gl.getUniformLocation(P,n));
      gl.uniform1i(U.uA,0);gl.uniform1i(U.uB,1);gl.uniform1f(U.uN,C.night);
      const mk=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
        [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(w=>gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE));
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);return t};
      const tex=[mk(),mk()],held=[-1,-1];
      /* stills load in order of need: the first at once, then the rest spread across the clip */
      const imgs=new Array(N),ok=new Array(N).fill(false);let iw=1600,ih=900;
      const load=i=>{if(imgs[i])return;const im=new Image();im.decoding='async';im.onload=()=>{ok[i]=true;iw=im.naturalWidth;ih=im.naturalHeight;need=true};im.src=src(i);imgs[i]=im};
      load(0);const order=[];for(let st=16;st>=1;st>>=1)for(let i=0;i<N;i+=st)if(!order.includes(i))order.push(i);
      let qi=0;const feed=()=>{let n=0;while(qi<order.length&&n<6){load(order[qi++]);n++}if(qi<order.length)setTimeout(feed,120)};setTimeout(feed,200);
      const near=i=>{for(let r=0;r<N;r++){if(i-r>=0&&ok[i-r])return i-r;if(i+r<N&&ok[i+r])return i+r}return -1};
      const bind=(unit,i)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex[unit]);
        if(held[unit]!==i&&i>=0){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,imgs[i]);held[unit]=i}};
      /* scroll sets the place in the clip; sections set exposure */
      const secs=[...document.querySelectorAll('[data-scene]')];
      const EXPO=[.8,.72,.7,.6,.62,.78];
      const progress=()=>clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight),0,1);
      const expoT=()=>{let ws=0,e=0;const c=innerHeight/2;for(const s of secs){const r=s.getBoundingClientRect(),m=r.top+r.height/2;
        const w=Math.exp(-Math.pow((m-c)/(innerHeight*.9),2));ws+=w;e+=w*EXPO[+s.dataset.scene||0]}return ws?e/ws:1};
      let pos=0,expo=EXPO[0],px=0,py=0,tpx=0,tpy=0,last=performance.now(),t0=last,raf=0,need=true,W=1,H=1;
      const size=()=>{const r=Math.min(devicePixelRatio||1,1.5);W=cv.width=Math.round(innerWidth*r);H=cv.height=Math.round(innerHeight*r);gl.viewport(0,0,W,H);need=true};
      const heroFade=()=>{if(!hero||!inner)return;const r=hero.getBoundingClientRect(),s=clamp(-r.top/(r.height*.85),0,1);
        inner.style.transform='translate3d(0,'+(-s*80).toFixed(1)+'px,0)';inner.style.opacity=(1-s*1.25).toFixed(3);inner.style.filter=s>.01?'blur('+(s*10).toFixed(2)+'px)':'none'};
      const draw=now=>{const dt=Math.min(.1,(now-last)/1000);last=now;const t=(now-t0)/1000;
        const ahead=C.drift*(1-Math.exp(-t/14)),target=progress()*(N-1.001-C.drift)+ahead+(C.drift?Math.sin(t*.4)*.25:Math.sin(t*.35)*.6+.6);
        pos+=(clamp(target,0,N-1.001)-pos)*(1-Math.exp(-dt*3.2));
        expo+=(expoT()-expo)*(1-Math.exp(-dt*2));
        px+=(tpx-px)*(1-Math.exp(-dt*2.5));py+=(tpy-py)*(1-Math.exp(-dt*2.5));
        const f=Math.floor(pos),a=near(f),bb=near(Math.min(N-1,f+1));if(a<0)return;
        bind(0,a);bind(1,bb<0?a:bb);
        const ein=ease(clamp(t/1.6,0,1));
        gl.uniform1f(U.uM,bb===a?0:pos-f);gl.uniform1f(U.uT,t);gl.uniform1f(U.uK,expo*C.k*(.25+.75*ein));gl.uniform1f(U.uIn,ein);
        gl.uniform2f(U.uR,W,H);gl.uniform2f(U.uI,iw,ih);gl.uniform2f(U.uP,px,py);
        gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
      const loop=now=>{raf=0;if(document.hidden)return;heroFade();draw(now);raf=requestAnimationFrame(loop)};
      const start=()=>{if(!raf&&!document.hidden){last=performance.now();raf=requestAnimationFrame(loop)}};
      size();addEventListener('resize',size);document.addEventListener('visibilitychange',start);
      if(matchMedia('(hover: hover) and (pointer: fine)').matches){
        addEventListener('pointermove',e=>{tpx=e.clientX/innerWidth*2-1;tpy=e.clientY/innerHeight*2-1},{passive:true});
        document.addEventListener('pointerleave',()=>{tpx=tpy=0});
      }
      start();d.classList.add('has-film');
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
