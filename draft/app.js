/* Kleinefy. The script of record for the Kleinefy identity. Each block serves one component of the catalogue in
   .claude/skills/kleinefy-design/references/components.md and does nothing on a page that lacks it, so any Kleinefy
   page loads this file whole. Scroll-led motion: words come out of the blur, the products pass on their laptops, the
   approach line draws, and one film runs behind it all. Work happens on scroll, once per frame. */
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
const scrub=document.getElementById('scrub'),scrubWords=scrub?splitWords(scrub):[];

/* reveals */
const groups=new Map();
$$('.rv').forEach(el=>{const n=groups.get(el.parentElement)||0;el.style.setProperty('--d',Math.min(n,5));groups.set(el.parentElement,n+1)});
const targets=$$('.rv,.blur-words-scroll');
if(motion&&'IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add(e.target.classList.contains('rv')?'on':'in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -10% 0px',threshold:.08});
  targets.forEach(el=>io.observe(el));
}else targets.forEach(el=>el.classList.add('on','in'));

/* scroll-driven pieces */
const nav=document.getElementById('nav'),steps=document.getElementById('steps'),stepItems=steps?$$('li:not(.comet-track)',steps):[];
/* where there is no hover to open the pill, the scroll does: it draws back while the page scrolls down and comes
   out again when the scroll turns up or rests */
const scrollNav=matchMedia('(hover:none),(max-width:720px)');
let lastY=scrollY,ticking=false,navRest=0;
if(nav)nav.addEventListener('focusin',()=>nav.classList.remove('shut'));
const frame=()=>{ticking=false;const y=scrollY,vh=innerHeight,dy=y-lastY;
  if(motion&&nav){
    if(scrollNav.matches){
      if(y<12||dy<-1)nav.classList.remove('shut');else if(dy>1&&!nav.contains(document.activeElement))nav.classList.add('shut');
      clearTimeout(navRest);navRest=setTimeout(()=>nav.classList.remove('shut'),240)}
    else nav.classList.toggle('hide',y>lastY&&y>vh*.8&&!nav.contains(document.activeElement))}
  lastY=y;
  if(!motion){return}
  /* statement: each word rises and lights up in turn */
  const cr=scrub&&scrub.getBoundingClientRect();
  if(cr&&cr.bottom>0&&cr.top<vh){const a=vh*.85,b=vh*.3,p=clamp((a-cr.top)/((a-b)+cr.height*.6),0,1),n=scrubWords.length;
    scrubWords.forEach((w,i)=>{const s=i/n-.06,e=i/n+.08,t=clamp((p-s)/(e-s),0,1);w.style.opacity=(.12+.88*t).toFixed(3);w.style.transform=t>=1?'none':'translate3d(0,'+((1-t)*.22).toFixed(3)+'em,0)';w.style.color=t>.02&&t<1?'color-mix(in oklab,#a8b4ff '+Math.round(Math.sin(t*Math.PI)*100)+'%,#f4f4f6)':''})}
  /* approach: the line draws and each step lights as it passes */
  const tr=steps&&steps.getBoundingClientRect();
  if(tr&&tr.bottom>0&&tr.top<vh){const p=clamp((vh*.75-tr.top)/(tr.height+vh*.2),0,1);steps.style.setProperty('--sp',p.toFixed(4));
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

/* the film: one continuous flight over a sea of clouds, from a night under the Moon to the morning's Sun, rendered
   live. The page opens under a full Moon low on the right; the Moon sets as the page goes on, the night holds
   through the middle, a glow gathers on the left, and at the end the Sun stands over the cloud horizon. The hour is
   one number each section sets, and the light, the sky, the stars and the exposure all follow it.
   The cloud shapes are cut from a baked Perlin-Worley volume by a weather map: one closed deck of cloud, smooth and
   gently swelling, and towers that stand on it away from the flight path and rise above the horizon, their surface
   carved into billows by fine Worley detail read at two scales, the finer one near the camera (after Andrew
   Schneider's talks on the clouds of Horizon Zero Dawn and Nubis, written from scratch). The flight path winds
   through a valley between the towers, so the camera always has a view. Light is absorbed and scattered through the
   cloud in octaves with a dual-lobe phase, so edges glow toward the light, which always stands low and ahead of the
   camera; five looks toward the light give each point its shadow, the two near ones with the fine detail in them so
   billows shade themselves, the three far ones read with their own weather so clouds lay long, soft shadows on each
   other, and two looks upward tell how much sky reaches a hollow; the sky lights the shadows from above
   (integration after Sebastien Hillaire, octaves after Wrenninge, Kulla and Lundqvist).
   The clouds are traced into a picture of their own, with their depth, and blended with the picture before it. What
   reaches the screen every frame is a cheap pass that looks each pixel up in that picture through the camera's
   motion since it was traced, and draws the sky, the stars and the Moon or the Sun crisply behind it (the Moon's
   face is the near side as NASA's Lunar Reconnaissance Orbiter mapped it, see assets/sky/NOTICE.md; the Sun's glare
   is cut into shafts by the cloud between each pixel and the disc, read from the cloud picture along the line to
   the Sun, a pattern after Kenny Mitchell's volumetric light scattering as a post-process, written from scratch), tone-mapped
   (Krzysztof Narkowicz's ACES fit) and grained. So the camera moves at the display's full rate whatever the clouds
   cost: on a fast device the picture is traced whole every frame, on a slow one a strip at a time over several
   frames, aimed at where the camera is about to be. The cost is set by measurement: at start one cloud picture and
   one screen pass are timed on this device, and the picture's size, the number of strips and the canvas size are
   chosen to fit a small share of a frame. Shaders compile off the main thread where the browser allows. The scroll
   is the throttle; each section sets height, pitch, light and exposure. Hash by Dave Hoskins (MIT); Catmull-Rom
   history filter after Matt Pettineo (MIT) and Jorge Jimenez; dither after Jorge Jimenez.
   A rule for these shaders: nothing that is undefined on real drivers. No pow of a base that can be negative, no
   smoothstep with its edges reversed, no normalize or division that can meet zero. */
if(d.dataset.sky!=='real'){
  const cv=document.getElementById('film'),hero=document.querySelector('.hero'),inner=document.querySelector('.hero-in');
  const gl=cv&&cv.getContext('webgl2',{antialias:false,alpha:false,depth:false,stencil:false,premultipliedAlpha:false,powerPreference:'high-performance'});
  if(gl){
    const vsh='#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const H33='vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}';
    /* bakes the noise once, on the GPU: mode 0 the cloud shape (Perlin-Worley, eroded by Worley octaves), mode 1 the
       fine detail (Worley octaves), mode 2 the weather map (cover, cells, height). The constants spread each one
       over the whole range of a byte. */
    const fsG=`#version 300 es
precision highp float;uniform float uZ,uRes;uniform int uMode;out vec4 o;
${H33}
float gd(vec3 i,vec3 w,vec3 c,float fr){return dot(h33(mod(i+c,fr))*2.-1.,w-c);}
float gn(vec3 x,float fr){vec3 i=floor(x),w=fract(x),u=w*w*w*(w*(w*6.-15.)+10.);
  return mix(mix(mix(gd(i,w,vec3(0,0,0),fr),gd(i,w,vec3(1,0,0),fr),u.x),mix(gd(i,w,vec3(0,1,0),fr),gd(i,w,vec3(1,1,0),fr),u.x),u.y),
    mix(mix(gd(i,w,vec3(0,0,1),fr),gd(i,w,vec3(1,0,1),fr),u.x),mix(gd(i,w,vec3(0,1,1),fr),gd(i,w,vec3(1,1,1),fr),u.x),u.y),u.z);}
float pfbm(vec3 p,float fr,int oct){float a=1.,n=0.;for(int k=0;k<oct;k++){n+=a*gn(p*fr,fr);fr*=2.;a*=.555;}return n;}
float wor(vec3 uv,float fr){vec3 id=floor(uv*fr),f=fract(uv*fr);float m=4.;
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 c=vec3(x,y,z),dd=c+h33(mod(id+c,fr))-f;m=min(m,dot(dd,dd));}
  return 1.-m;}
float wfbm(vec3 p,float fr){float s=0.,a=.625;for(int k=0;k<3;k++){s+=wor(p,fr)*a;fr*=2.;a*=k==0?.4:.5;}return s;}
void main(){
  vec3 p=vec3(gl_FragCoord.xy/uRes,uZ);
  if(uMode==0){
    float pf=abs(pfbm(p,4.,7));
    float g=wfbm(p,4.),b=wfbm(p,8.),a=wfbm(p,16.);
    float pw=g+pf*(1.-g),lo=g*.625+b*.25+a*.125;
    o=vec4(clamp(((pw-(lo-1.))/(2.-lo)-.62)*2.78,0.,1.));
  }else if(uMode==1){
    o=vec4(clamp((wfbm(p,2.)*.625+wfbm(p,4.)*.25+wfbm(p,8.)*.125-.38)*1.85,0.,1.));
  }else{
    float cv=pfbm(vec3(p.xy,.37),3.,5),cl=wfbm(vec3(p.xy,.71),5.),ty=pfbm(vec3(p.xy+.31,.13),2.,4);
    o=vec4(clamp(vec3(.5+cv*.75,(cl-.45)*2.13,.5+ty*.75),0.,1.),1.);
  }
}`;
    /* the sky: deep indigo overhead, a band of light along the horizon, and a glow that gathers on the horizon under
       the light: the moon's by night, the coming sun's before it is up */
    const SKY=`vec3 skyc(vec3 rd){
  float y=rd.y,hz=exp(-max(y,0.)*uGl.x);
  vec3 s=uSky*(.045+.22*hz+.6*hz*hz*hz);
  float az=max(dot(rd.xz/max(length(rd.xz),1e-4),uSunH),0.),a2=az*az;
  s+=uGc*a2*(mix(a2*az,1.,uGl.y)*mix(hz*hz,hz,uGl.y)+a2*hz*hz*hz*uGl.y*2.);
  return s*mix(.4,1.,smoothstep(-.3,-.03,y));
}`;
    const fsC=`#version 300 es
precision highp float;precision highp sampler3D;
uniform vec2 uR,uJ,uSunH,uGl;uniform float uT,uFr,uF;uniform vec3 uRo,uWind,uSun,uSky,uLit,uGc;uniform mat3 uM;uniform vec4 uK;
uniform sampler3D uS,uD;uniform sampler2D uW;
layout(location=0) out vec4 o;layout(location=1) out vec4 o2;
const float BOT=0.,TOP=3.,FAR=26.,SIG=18.,SL=7.;
float gH,gK;
${SKY}
float hg(float c,float g){float g2=g*g,q=max(1.+g2-2.*g*c,1e-4);return .0795775*(1.-g2)/(q*sqrt(q));}
/* the flight path: a winding line the towers keep clear of */
float path(float z){return 1.5*sin(z*.19)+.7*sin(z*.43+1.3);}
/* the weather for a column: how high the deck of cloud swells there, how much of a tower stands on it, and the
   ceiling the two set. Along the flight path the deck lies low and no tower stands */
vec3 wx(vec3 p){
  vec3 w=textureLod(uW,(p.xz+uWind.xz)*(1./52.),0.).rgb;
  float open=smoothstep(.9,3.4,abs(p.x-path(p.z)));
  float deck=.28+(.2+.42*open)*w.r+.1*w.g*open,tw=smoothstep(.42,.8,w.b)*open;
  return vec3(deck,tw,deck+.21+(TOP-BOT-deck-.21)*tw);
}
/* the body of the clouds, before any fine detail: how far the shape volume stands above the threshold of this
   place and height. The deck is one closed sea, solid below its top and swelling gently through a band around it;
   towers stand on it where the weather grows them, thinning toward their tops. The fine detail only ever takes
   away, so where this is not positive there is no cloud, and the march strides on it alone */
float base(vec3 p,vec3 w,float lod){
  float y=p.y-BOT;
  gH=y/w.z;gK=smoothstep(w.x,w.x+.5,y);
  if(y<=0.||gH>=1.)return -1.;
  float c=max(1.25*(1.-smoothstep(w.x-.15,w.x+.2,y)),(.55+.35*w.y)*pow(1.-gH,.45)*smoothstep(0.,.2,w.y))*smoothstep(0.,.03,y);
  if(c<.02)return -1.;
  vec3 q=p+uWind;
  return textureLod(uS,vec3(q.x*.19+q.z*.05,q.y*.12,q.z*.13-q.x*.035),lod+.8*smoothstep(.6,.95,gH)*gK).r-1.+c;
}
/* the surface: the fine volume carves billows into the body, deep into the towers and lightly into the deck, and
   near the camera a second, finer reading carves smaller billows into those. Towers are crisp, the deck is soft */
float dens(vec3 p,float e,float t,float fz){
  vec3 q=p+uWind;
  float hf=textureLod(uD,q*1.25+vec3(0.,-uT*.02,0.),clamp(log2(t*.17),0.,4.)).r;
  e-=(1.-hf)*mix(.2,.34,gK);
  if(e<=0.)return 0.;
  float fa=fz*clamp(1.7-t*.35,0.,1.),h2=.42;
  if(fa>0.)h2=mix(h2,1.-textureLod(uD,q*4.3+vec3(.37,-uT*.035,.61),clamp(log2(t*.52),0.,4.)).r,fa);
  e-=h2*.1;
  return clamp(e/(mix(.16,.06,gK*smoothstep(.15,.6,gH))+.09*smoothstep(.8,1.,gH)),0.,1.);
}
/* the body's density without its fine detail, for looks too far off to need it */
float soft(float e){return clamp((e-.17)/.14,0.,1.);}
/* how deep inside a body a far look toward the light ends up: shadows that grow with depth and are soft at their edges */
float deep(float e){return smoothstep(.02,.5,e);}
void main(){
  vec2 fc=gl_FragCoord.xy;
  vec3 rd=normalize(uM*vec3((2.*(fc+uJ)-uR)/uR.y,uF));
  float cosT=dot(rd,uSun);
  vec3 L=vec3(0.);float T=1.,ds=0.,ws=0.;
  float t0=0.,t1=FAR;
  if(abs(rd.y)>1e-4){float ta=(BOT-uRo.y)/rd.y,tb=(TOP-uRo.y)/rd.y;t0=max(min(ta,tb),0.);t1=min(max(ta,tb),FAR);}
  else if(uRo.y<BOT||uRo.y>TOP)t1=-1.;
  if(t1>t0){
    vec3 hz=skyc(normalize(vec3(rd.x,.035,rd.z)));
    float n=fract(52.9829189*fract(dot(fc,vec2(.06711056,.00583715)))+uFr*.61803399);
    /* the phase terms of the scattering octaves, once for the ray */
    float pA=hg(cosT,.94)*.1+mix(hg(cosT,.72),hg(cosT,-.22),.32),pB=.5*mix(hg(cosT,.36),hg(cosT,-.11),.32),pC=.25*mix(hg(cosT,.18),hg(cosT,-.055),.32);
    float t=t0+max(.1,t0*.05)*n;
    /* long strides through clear air, longer still well above the tops. When a stride lands inside a body the
       place it went in is searched for; from there the steps are fine, through whatever the detail has carved
       away, until the first cloud, and that crossing is closed in on, so the first sample sits on the surface
       and not wherever the dither put it. Through the cloud the steps start as fine as the picture can show and
       lengthen as the light of the ray is used up: the samples sit where the picture is made */
    int gap=9;float last=0.,st=0.,lf=-1.,am=1.,emp=0.;
    for(int i=0;i<110;i++){
      if(t>t1||T<.03)break;
      vec3 pos=uRo+rd*t;
      float tt=max(t,.05),lod=clamp(log2(tt*.14),0.,3.),sf=max(.022,t*.009);
      vec3 w=wx(pos);
      float e=base(pos,w,lod);
      if(e<=0.){
        st=0.;emp=0.;
        float s=sf*1.6;
        if(++gap>3){
          s=max(.1,t*.05);
          float cl=pos.y-BOT-w.z-.05;
          if(cl>0.)s=max(s,min(rd.y<0.?cl*.6/max(-rd.y,.1):.6,.6));
        }
        last=s;t+=s;continue;
      }
      if(gap>3){
        float a=t-last,bq=t;
        for(int k=0;k<4;k++){float m=.5*(a+bq);vec3 pm=uRo+rd*m;if(base(pm,wx(pm),lod)>0.)bq=m;else a=m;}
        t=max(a,t0);gap=0;last=0.;st=0.;emp=0.;continue;
      }
      gap=0;
      float d=dens(pos,e,tt,1.);
      if(d<=.002){st=0.;last=sf*(1.+.35*emp);emp=min(emp+1.,8.);t+=last;continue;}
      if(st==0.){
        if(last>0.){float a=t-last,bq=t;
          for(int k=0;k<2;k++){float m=.5*(a+bq);vec3 pm=uRo+rd*m;float em=base(pm,w,lod);if(em>0.&&dens(pm,em,tt,1.)>.002)bq=m;else a=m;}
          t=bq;}
        st=sf*.7;t+=.5*st;last=0.;emp=0.;lf=-1.;continue;
      }
      float hr=clamp(gH,0.,1.);
      if(lf<0.){
        /* once for this stretch of cloud: three looks far toward the light, each read with its own weather, for
           the shadows that clouds lay on each other, and two looks straight up for how much sky reaches here */
        vec3 p3=pos+uSun*.42,p4=pos+uSun,p5=pos+uSun*2.4;
        lf=deep(base(p3,wx(p3),lod+1.))*.5+deep(base(p4,wx(p4),lod+2.))*.8+deep(base(p5,wx(p5),lod+3.))*1.1;
        am=exp(-(soft(base(pos+vec3(0.,.2,0.),w,lod+1.))*.3+soft(base(pos+vec3(0.,.55,0.),w,lod+2.))*.5)*3.2);
      }
      /* at every step, two looks close toward the light with the fine detail in them: the billows shade themselves */
      vec3 p1=pos+uSun*.05,p2=pos+uSun*.15;
      float e1=base(p1,w,lod),e2=base(p2,w,lod);
      float ld=lf+(e1>0.?dens(p1,e1,tt,1.):0.)*.09+(e2>0.?dens(p2,e2,tt,0.):0.)*.13;
      float Ls=exp(-ld*SL)*pA+exp(-ld*SL*.36)*pB+exp(-ld*SL*.13)*pC;
      /* the moon's or the sun's light through the cloud, the light the lit clouds all around throw back into the shadows, the glow of the coming day, and
         the sky's own blue from above, which reaches a little deeper into the hollows on a night with no moon */
      vec3 lum=uLit*(Ls*6.5+.16*mix(.55,1.,am))+mix(uSky,vec3(dot(uSky,vec3(.3,.5,.2))),.3)*((am*(.34+.8*hr)+.07+.1*uK.w)*uK.z)+uGc*(am*.3)+vec3(.002);
      lum=mix(lum,hz,1.-exp(-uK.y*t*t));
      float Ts=exp(-d*SIG*st),wg=T*(1.-Ts);
      L+=wg*lum;ds+=wg*t;ws+=wg;T*=Ts;
      float sn=min(st*1.35,max(.08,t*.04));t+=.5*(st+sn);st=sn;
    }
  }
  o=vec4(sqrt(min(max(L,0.),8.)/8.),clamp(T,0.,1.));
  o2=vec4(sqrt(clamp((ws>1e-3?ds/ws:FAR)/FAR,0.,1.)));
  if(any(isnan(o))||any(isnan(o2))){o=vec4(0.,0.,0.,1.);o2=vec4(1.);}
}`;
    /* the resolve: each pixel of the new picture looks up where its piece of cloud was in the picture before and
       blends that with the new ray, held inside the range of the new rays around it. It also keeps the depth of the
       nearest cloud around each pixel, which is what the screen pass moves the picture by. It works a strip at a
       time and never reads outside its strip. */
    const fsR=`#version 300 es
precision highp float;
uniform vec2 uR;uniform ivec2 uY;uniform float uBlend,uF,uSoft;uniform vec3 uRo,uPRo,uWd;uniform mat3 uM,uPM;
uniform sampler2D uCur,uDep,uPrev;
layout(location=0) out vec4 o;layout(location=1) out vec4 o2;
const float FAR=26.;
/* history, sampled with a Catmull-Rom kernel in five taps so repeated reprojection does not soften it */
vec4 hist(vec2 uv){
  vec2 ps=uv*uR,c=floor(ps-.5)+.5,f=ps-c;
  vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f);
  vec2 w12=w1+w2,t0=(c-1.)/uR,t3=(c+2.)/uR,t12=(c+w2/w12)/uR;
  float a=w12.x*w0.y,b=w0.x*w12.y,m=w12.x*w12.y,e=w3.x*w12.y,g=w12.x*w3.y;
  vec4 s=textureLod(uPrev,vec2(t12.x,t0.y),0.)*a+textureLod(uPrev,vec2(t0.x,t12.y),0.)*b+textureLod(uPrev,t12,0.)*m+textureLod(uPrev,vec2(t3.x,t12.y),0.)*e+textureLod(uPrev,vec2(t12.x,t3.y),0.)*g;
  return s/(a+b+m+e+g);
}
void main(){
  vec2 fc=gl_FragCoord.xy;
  ivec2 ip=ivec2(fc),lo=ivec2(0,uY.x),hi=ivec2(textureSize(uCur,0).x-1,uY.y);
  vec4 c0=texelFetch(uCur,ip,0),mn=c0,mx=c0,av=vec4(0.);
  /* the range of the rays around this pixel, and the nearest cloud among them: edges move with the cloud in front.
     Each ray starts at its own dithered depth, laid out so that any nine neighbours cover the whole step between
     them: their weighted mean is the picture without the dither's weave, and it is what a pixel gets where the
     picture before cannot vouch for it */
  float de=texelFetch(uDep,ip,0).r;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    ivec2 q=clamp(ip+ivec2(x,y),lo,hi);
    vec4 s=texelFetch(uCur,q,0);mn=min(mn,s);mx=max(mx,s);av+=s*float((2-abs(x))*(2-abs(y)));de=min(de,texelFetch(uDep,q,0).r);}
  av*=.0625;c0=mix(c0,av,uSoft);
  o=av;
  if(uBlend<1.){
    float dp=de*de*FAR;
    vec3 rc=normalize(uM*vec3((2.*fc-uR)/uR.y,uF)),cp=transpose(uPM)*(uRo+rc*dp+uWd-uPRo);
    if(cp.z>.01){
      vec2 nd=cp.xy/cp.z*uF,pu=vec2(nd.x*uR.y/uR.x,nd.y)*.5+.5;
      if(pu.x>0.&&pu.x<1.&&pu.y>0.&&pu.y<1.){vec4 hi4=hist(pu);if(!any(isnan(hi4)))o=mix(clamp(hi4,mn,mx),c0,uBlend);}
    }
  }
  o=clamp(o,0.,1.);o2=vec4(clamp(de,0.,1.));
}`;
    /* the screen pass, every frame at full resolution: two lookups into the cloud picture, and the sky behind it */
    const fsB=`#version 300 es
precision highp float;
uniform vec2 uR,uP,uSunUV,uSunH,uGl;uniform float uT,uFlare,uPocket,uExpo,uUp,uA,uF,uFT,uBi,uStar,uBody,uHz;uniform mat3 uM,uSI,uH;uniform vec3 uD,uSky,uBc,uGc;uniform sampler2D uC,uZ,uMoon;in float vVis;out vec4 o;
${H33}
${SKY}
const float FAR=26.,MR=.03,SR=.016;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
/* where a point, given in the space of the camera the picture was traced from, lands in the picture */
vec2 prj(vec3 q){return vec2(q.x/uA,q.y)*(uFT*.5/max(q.z,1e-3))+.5;}
/* the cloud picture is smaller than the screen: where the device has the time it is enlarged with a Catmull-Rom
   kernel in five taps, which keeps the edges of the clouds crisp where plain interpolation would soften them */
vec4 pic(vec2 uv){
  vec2 ps=uv*uP,c=floor(ps-.5)+.5,f=ps-c;
  vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f);
  vec2 w12=w1+w2,t0=(c-1.)/uP,t3=(c+2.)/uP,t12=(c+w2/w12)/uP;
  float a=w12.x*w0.y,b=w0.x*w12.y,m=w12.x*w12.y,e=w3.x*w12.y,g=w12.x*w3.y;
  vec4 s=textureLod(uC,vec2(t12.x,t0.y),0.)*a+textureLod(uC,vec2(t0.x,t12.y),0.)*b+textureLod(uC,t12,0.)*m+textureLod(uC,vec2(t3.x,t12.y),0.)*e+textureLod(uC,vec2(t12.x,t3.y),0.)*g;
  return clamp(s/(a+b+m+e+g),0.,1.);
}
void main(){
  vec2 fc=gl_FragCoord.xy,uv=fc/uR;
  vec3 rd=normalize(uM*vec3((2.*fc-uR)/uR.y,uF));
  /* the picture was traced from where the camera was, or was about to be: find this pixel in it by its direction,
     read how far the cloud there is, and look again from the point that far along this pixel's own ray. How far the
     second look may move is held to a share of the cloud's distance, so a camera far ahead of its picture bends
     the near clouds a little instead of tearing them open */
  float dz=textureLod(uZ,prj(uSI*rd),0.).r;dz=dz*dz*FAR;
  vec2 pu=prj(uSI*(rd*dz+uD*min(1.,dz*.15/max(length(uD),1e-4))));vec4 c;
  if(uBi>.5)c=pic(pu);else c=textureLod(uC,pu,0.);
  c.rgb=c.rgb*c.rgb*8.;
  float T=clamp(c.a,0.,1.);
  vec3 s=skyc(rd);
  vec2 dd=(uv-uSunUV)*vec2(uR.x/uR.y,1.);float rr=length(dd),aa=1.2/uR.y;
  if(T>.004&&uStar>.01){
    /* stars: one per cell of a grid on the sky sphere, at least a pixel wide, fading into the glow */
    if(rd.y>.04){
      vec3 sp=rd*150.,sh=h33(floor(sp));
      float sr=max(.08,1.15/(uR.y*uF*.5/150.)),hzn=exp(-rd.y*6.);
      float mg=fract(sh.x*7.31+sh.y),m3=max(mg-.93,0.)/.07,st=(1.-smoothstep(0.,sr,length(fract(sp)-.5-(sh-.5)*.7)))*step(.93,mg);
      s+=vec3(.75,.82,1.)*st*st*(.7+.3*sin(uT*1.7+sh.z*60.))*smoothstep(.04,.4,rd.y)*(1.-hzn)*(.25+m3*m3*m3*3.)*smoothstep(MR*1.2,MR*4.,rr)*uStar;
    }
  }
  vec3 col=c.rgb+T*s;
  /* a faint veil of light in the air around the moon or the sun */
  col+=(uBc*.5+uSky)*exp(-rr*3.2)*.09*uFlare*uHz*mix(.35,1.,T);
  /* a darker pocket behind the words, taken off the exposure so the light itself stays white. On an upright screen
     the words run the full width and sit over the clouds, so the pocket widens to the edges and deepens a little */
  float asp=min(uR.x/uR.y,1.);vec2 pv=(uv-vec2(.5,.35))*vec2(asp,2.8);
  float pk=1.-min(uPocket*mix(1.3,1.,asp),.9)*exp(-dot(pv,pv)*2.);
  col=max(col,0.)*uExpo*pow(max(pk,.01),2.2);
  /* the moon and the sun are exposed for themselves, whatever the section's exposure, and sink into the haze at
     the horizon */
  float hcl=smoothstep(-.016,.004,rd.y);
  if(uBody<.5){
    /* the moon: the near side as the Lunar Reconnaissance Orbiter mapped it, so its face keeps its seas; a soft
       bloom around it, which goes out with the disc when a cloud stands before it, and a wide thin halo */
    float disc=(1.-smoothstep(MR-aa,MR+aa,rr))*hcl,alb=textureLod(uMoon,dd/(MR*2.)+.5,log2(max(96./(MR*uR.y),1.))).r,g=max(rr-MR,0.)/MR;
    col+=uBc*(disc*(.16+1.5*alb*alb)*(.8+.2*sqrt(max(1.-rr*rr/(MR*MR),0.)))*T+((1.-disc)*(exp(-g*2.4)*.34+exp(-g*.75)*.07)*mix(.3,1.,T)*mix(.08,1.,vVis)+exp(-rr*6.)*.03*T)*uHz)*uUp;
  }else{
    /* the sun: a small white disc, and its glare, which is cut into shafts by the cloud between each pixel and the
       sun. The glare turns from white to the sky's own colour as it widens, and the lens draws a thin streak
       through the disc, as wide as the screen allows. The bright heart of the glare and the streak are there only
       as far as the disc shows; while the sun is still behind the clouds only the wide glow is, and only in the sky */
    float disc=(1.-smoothstep(SR-aa,SR+aa,rr))*hcl,g=max(rr-SR,0.),ry=1.;
    float gw=max(length(dd*vec2(.6,1.))-SR,0.),ax=abs(dd.x)/min(uR.x/uR.y,1.),ay=abs(dd.y),tc=mix(.5,1.,T);
    /* the shafts are looked for only where the glare is bright enough to show them */
    if(uFlare>.01&&gw<.4){
      vec3 q0=uH*vec3((2.*fc-uR)/uR.y,uF),q1=uH*vec3((2.*uSunUV-1.)*vec2(uR.x/uR.y,1.),uF);
      float n=fract(52.9829189*fract(dot(fc,vec2(.06711056,.00583715)))),acc=0.;
      for(int i=0;i<6;i++)acc+=textureLod(uC,prj(mix(q0,q1,(float(i)+n)*.1666667)),0.).a;
      ry=mix(acc*.1666667,1.,smoothstep(.25,.4,gw));
    }
    float core=(exp(-g*60.)*1.9+exp(-g*22.)*.42+exp(-ay*240.)*exp(-ax*4.5)*.17+exp(-ay*70.)*exp(-ax*9.)*.09)*vVis*tc;
    float wide=(exp(-gw*8.)*.1+exp(-gw*2.6)*.03*ry)*mix(.3,1.,vVis)*mix(T,tc,vVis);
    col+=(uBc*disc*5.*T+mix(uBc,uSky*2.+uBc*.3,1.-exp(-g*9.))*(core+wide)*mix(.4,1.,ry)*uHz)*uUp;
  }
  col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14);
  col=pow(clamp(col,0.,1.),vec3(.4545));
  col=mix(vec3(dot(col,vec3(.2126,.7152,.0722))),col,1.05);
  col*=1.-smoothstep(.55,1.5,length((uv-.5)*vec2(1.,1.15)));
  col+=(h21(fc+fract(uT*7.)*91.)-.5)*.018;
  if(any(isnan(col)))col=vec3(0.);
  o=vec4(clamp(col,0.,1.),1.);
}`;
    /* compile without stalling the page where the browser can: nothing is asked of a program until it is done */
    const par=gl.getExtension('KHR_parallel_shader_compile');
    const vsB='#version 300 es\nin vec2 p;uniform sampler2D uC;uniform vec3 uSunP;out float vVis;void main(){vec2 r=vec2(.006,.01),c=uSunP.xy;vVis=uSunP.z*(textureLod(uC,c,0.).a*.4+(textureLod(uC,c+r,0.).a+textureLod(uC,c-r,0.).a+textureLod(uC,c+vec2(r.x,-r.y),0.).a+textureLod(uC,c+vec2(-r.x,r.y),0.).a)*.15);gl_Position=vec4(p,0.,1.);}';
    const mk=(fs,vs)=>{const pr=gl.createProgram();[[gl.VERTEX_SHADER,vs||vsh],[gl.FRAGMENT_SHADER,fs]].forEach(([t,src])=>{const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);gl.attachShader(pr,s)});
      gl.bindAttribLocation(pr,0,'p');gl.linkProgram(pr);return pr};
    const PG=mk(fsG),PC=mk(fsC),PR=mk(fsR),PB=mk(fsB,vsB),progs=[PG,PC,PR,PB];
    const compiled=()=>!par||progs.every(p=>gl.getProgramParameter(p,par.COMPLETION_STATUS_KHR));
    const linked=()=>progs.every(p=>{const ok=gl.getProgramParameter(p,gl.LINK_STATUS);
      if(!ok)console.warn(gl.getProgramInfoLog(p),...(gl.getAttachedShaders(p)||[]).map(s=>gl.getShaderInfoLog(s)));return ok});
    const boot=()=>{
      const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
      const U=(P,s)=>{const o={};s.split(' ').forEach(n=>o[n]=gl.getUniformLocation(P,'u'+n));return o};
      const g=U(PG,'Z Res Mode'),c=U(PC,'R J SunH T Fr F Ro Wind Sun Sky Lit Gc Gl M K S D W'),r=U(PR,'R Y Blend F Soft Ro PRo Wd M PM Cur Dep Prev'),bU=U(PB,'R P SunUV SunH T Flare Pocket Expo Up A F FT Bi M SI H D Sky Bc Gc Gl Star Body Hz SunP C Z Moon');
      /* the noise volumes and the weather map, baked a few slices a frame so the page never stalls */
      const vol=n=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_3D,t);gl.texStorage3D(gl.TEXTURE_3D,Math.log2(n)+1,gl.R8,n,n,n);
        gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R].forEach(w=>gl.texParameteri(gl.TEXTURE_3D,w,gl.REPEAT));return t};
      const shapeT=vol(128),detT=vol(32),wT=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,wT);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,256,256);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      /* the moon's face: the near side, from NASA's map of the Moon. A plain grey stands in until it has loaded */
      const moonT=gl.createTexture();let redraw=null;
      gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,moonT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([190,190,190,255]));
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.activeTexture(gl.TEXTURE0);
      if(cv.dataset.moon){const im=new Image();im.onload=()=>{if(gl.isContextLost())return;
        gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,moonT);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
        gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.activeTexture(gl.TEXTURE0);if(redraw)redraw()};
        im.src=cv.dataset.moon}
      const gfb=gl.createFramebuffer(),jobs=[[2,wT,256,-1]];
      for(let z=0;z<32;z++)jobs.push([1,detT,32,z]);for(let z=0;z<128;z++)jobs.push([0,shapeT,128,z]);
      let ready=false,dead=false;
      const bake=count=>{gl.useProgram(PG);gl.bindFramebuffer(gl.FRAMEBUFFER,gfb);
        while(count-->0&&jobs.length&&!dead){const [m,t,n,z]=jobs.shift();
          if(z<0)gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);else gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,t,0,z);
          if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){dead=true;break}
          gl.viewport(0,0,n,n);gl.uniform1i(g.Mode,m);gl.uniform1f(g.Z,z<0?0:(z+.5)/n);gl.uniform1f(g.Res,n);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
        gl.bindFramebuffer(gl.FRAMEBUFFER,null);
        if(!jobs.length&&!dead){[shapeT,detT].forEach(t=>{gl.bindTexture(gl.TEXTURE_3D,t);gl.generateMipmap(gl.TEXTURE_3D)});return true}return false};
      /* render targets: half float where the device can render it, bytes otherwise */
      const fl=gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float');
      const mkT=(w,h,f,wr)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
        if(fl)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wr||gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wr||gl.CLAMP_TO_EDGE);return t};
      const fbo=ts=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);
        ts.forEach((t,i)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,t,0));gl.drawBuffers(ts.map((t,i)=>gl.COLOR_ATTACHMENT0+i));return f};
      const BOTH=[gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1],EMPTY=new Float32Array([0,0,0,1]),FARZ=new Float32Array([1,1,1,1]);
      /* a cloud picture: colour with what it lets through, and its depth; it starts as clear sky. Past its edges it
         mirrors, so a look that lands just outside finds more cloud and not a smear of the last row */
      let W=0,H=0;
      const mkP=()=>{const t=mkT(W,H,gl.LINEAR,gl.MIRRORED_REPEAT),z=mkT(W,H,gl.LINEAR,gl.MIRRORED_REPEAT),f=fbo([t,z]);gl.clearBufferfv(gl.COLOR,0,EMPTY);gl.clearBufferfv(gl.COLOR,1,FARZ);return{t,z,f}};
      let tgts=[],A=null;
      /* camera keys per section: height, pitch, the hour (0 the night's start, 1 the morning), exposure, darkening
         behind text, haze, sky tint, light tint. A section names its key with data-scene. Keys 0 to 5 are the hero,
         the statement, the work, the approach, the capabilities and the contact; key 6 is the section for who the
         work is for, which sits between the work and the approach, in the deep of the night */
      const KEYS=[[2.2,-.06,0,.22,.45,.004,.10,.12,.40,.74,.84,1.14],[1.8,-.09,.18,.22,.3,.006,.10,.12,.40,.74,.84,1.14],[1.25,-.03,.4,.24,.3,.012,.10,.12,.42,.74,.84,1.14],
        [1.3,.08,.66,.24,.35,.01,.115,.13,.45,1,.97,1],[1.15,.03,.76,.22,.35,.014,.13,.14,.48,1.03,1,.98],[2.3,-.05,1,.2,.5,.004,.17,.17,.54,1.04,1,.98],
        [1.3,.07,.54,.24,.3,.01,.105,.122,.43,.9,.93,1.06]],NK=12;
      /* the hour sets the light. The moon rides low on the right and sets before the middle of the page; the sun comes
         up on the left near the end. Each lights the clouds only while it is over the horizon, and before the sun is
         up its glow already gathers where it will rise. The stars go out as the day comes. On an upright screen the
         words fill the middle from edge to edge, so there the moon and the sun stand higher, in the sky above them;
         on a wide one the sun stands a little further out to the side, clear of the closing words */
      const sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
      const light=(p,tall)=>{const h=p[2],day=h>.5,e0=day?-.11+.158*sm(.5,1,h):.185-.3*sm(0,.5,h),el=e0+tall*(day?.34:.28)*sm(-.02,.04,e0),I=sm(-.03,.05,el),dawn=sm(.5,.8,h),dy=sm(.55,1,h);
        const sky=[p[6],p[7],p[8]],tint=[p[9],p[10],p[11]];
        return{day,el,side:day?-1:1,amb:1+.7*dy,dark:1-I,lit:tint.map(v=>v*I*(.4+.6*sm(0,.3,el))*(day?1.5:1.15)),
          gc:day?sky.map((v,i)=>(v*.3+[.5,.56,.95][i]*(.55+.25*I))*dawn):sky.map((v,i)=>(v*.6+tint[i]*.4)*.3*sm(-.12,.03,el)),
          gl:[5.5-.5*dy,dawn*.5],star:1-sm(.5,.85,h),hz:sm(-.07,.015,el),body:tint}};
      const scenes=$$('[data-scene]').map(el=>({el,k:+el.dataset.scene}));
      const target=()=>{const mid=innerHeight/2,acc=new Array(NK).fill(0);let sw=0;
        scenes.forEach(s=>{const b=s.el.getBoundingClientRect();const cc=Math.max(b.top,Math.min(mid,b.bottom));const dist=Math.abs(cc-mid)/innerHeight;const w=Math.exp(-dist*dist*14);sw+=w;KEYS[s.k].forEach((v,i)=>acc[i]+=v*w)});
        return sw>0?acc.map(x=>x/sw):KEYS[0].slice()};
      /* the three sizes the measurement sets: how many rays the cloud picture holds, over how many frames it is
         traced, and how many pixels the canvas has */
      const coarse=matchMedia('(pointer: coarse)').matches,MINR=3e4,MAXR=9e5;
      /* the lens: 1.7 on a wide screen, wider on a tall one so a phone sees a sweep of cloud and not a narrow slice. The
         cloud picture is traced through a slightly wider lens still, so a turn of the camera finds picture at the edges */
      let rays=coarse?1e5:16e4,bands=1,capPx=2.1e6,calR=rays,calB=1,calC=capPx,calS=1,sharp=1,msT=0,msF=0,lens=1.7;
      let CW=0,CH=0,raf=0,t0=performance.now(),last=t0,lx=0,ly=0,tlx=0,tly=0,pose=target(),travel=0,vz=.14,fdt=1/60,cur=0,fresh=true,frame=0,band=0,snap=null,hist=null,mix=1;
      const size=()=>{const dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(capPx/Math.max(1,innerWidth*innerHeight))),cw=Math.round(innerWidth*dpr),ch=Math.round(innerHeight*dpr),same=cw===CW&&ch===CH;
        CW=cw;CH=ch;if(cv.width!==CW||cv.height!==CH){cv.width=CW;cv.height=CH}
        const ln=1.7*(.68+.32*clamp((CW/CH-.5)/.7,0,1));if(ln!==lens){lens=ln;fresh=true}
        const a=CW/CH,h=Math.max(64,Math.min(CH,Math.round(Math.sqrt(rays/a)))),w=Math.max(64,Math.min(CW,Math.round(h*a)));if(w===W&&h===H)return;
        const old=tgts,ow=W,oh=H;W=w;H=h;band=0;
        tgts=[mkP(),mkP()];
        if(A){gl.deleteTexture(A.c);gl.deleteTexture(A.z);gl.deleteFramebuffer(A.f)}
        A={c:mkT(W,H,gl.NEAREST),z:mkT(W,H,gl.NEAREST)};A.f=fbo([A.c,A.z]);
        /* a change of cloud resolution alone carries the picture and its depth over, so nothing pops */
        if(same&&old.length&&hist&&!fresh){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,old[cur].f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,tgts[0].f);
          BOTH.forEach((at,i)=>{gl.readBuffer(at);gl.drawBuffers(i?[gl.NONE,at]:[at,gl.NONE]);gl.blitFramebuffer(0,0,ow,oh,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.LINEAR)});
          gl.readBuffer(gl.COLOR_ATTACHMENT0);gl.drawBuffers(BOTH);cur=0}else fresh=true;
        old.forEach(x=>{gl.deleteTexture(x.t);gl.deleteTexture(x.z);gl.deleteFramebuffer(x.f)});
        gl.bindFramebuffer(gl.FRAMEBUFFER,null)};
      const progress=()=>{const m=document.documentElement.scrollHeight-innerHeight;return m>0?scrollY/m:0};
      const heroFade=()=>{if(!hero||!inner)return;const b=hero.getBoundingClientRect(),s=clamp(-b.top/(b.height*.85),0,1);
        inner.style.transform='translate3d(0,'+(-s*80).toFixed(1)+'px,0)';inner.style.opacity=(1-s*1.25).toFixed(3)};
      const HAL=[[.5,.333],[.25,.667],[.75,.111],[.125,.444],[.625,.778],[.375,.222],[.875,.556],[.0625,.889]];
      const unit=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]};
      /* the flight path, the same line the shader keeps clear, with its slope and its bend */
      const path=z=>1.5*Math.sin(z*.19)+.7*Math.sin(z*.43+1.3),slope=z=>.285*Math.cos(z*.19)+.301*Math.cos(z*.43+1.3),bend=z=>-.05415*Math.sin(z*.19)-.12943*Math.sin(z*.43+1.3);
      /* the camera as three columns: right, up, forward, with the roll turned in */
      const basis=(yaw,pit,roll)=>{const fw=unit([Math.sin(yaw),Math.sin(pit),Math.cos(yaw)]),rt=unit([fw[2],0,-fw[0]]);
        const up=[fw[1]*rt[2]-fw[2]*rt[1],fw[2]*rt[0]-fw[0]*rt[2],fw[0]*rt[1]-fw[1]*rt[0]],cr=Math.cos(roll),sr=Math.sin(roll);
        return[...rt.map((v,i)=>cr*v-sr*up[i]),...rt.map((v,i)=>sr*v+cr*up[i]),...fw]};
      /* a view is a camera and a moment: where it is, how it is turned, where the light is, the time, the section's
         light. Rows y0 to y1 of the cloud picture are traced from a view... */
      const trace=(s,y0,y1)=>{const hl=Math.hypot(s.sn[0],s.sn[2])||1,p=s.pose;
        gl.useProgram(PC);gl.bindFramebuffer(gl.FRAMEBUFFER,A.f);gl.viewport(0,y0,W,y1-y0);
        gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_3D,shapeT);gl.uniform1i(c.S,0);
        gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_3D,detT);gl.uniform1i(c.D,1);
        gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,wT);gl.uniform1i(c.W,2);
        gl.uniform2f(c.R,W,H);gl.uniform2f(c.J,s.j[0]-.5,s.j[1]-.5);gl.uniform2f(c.SunH,s.sn[0]/hl,s.sn[2]/hl);gl.uniform1f(c.T,s.time);gl.uniform1f(c.Fr,s.n%64);gl.uniform1f(c.F,lens/1.06);
        gl.uniform3fv(c.Ro,s.ro);gl.uniformMatrix3fv(c.M,false,s.M);gl.uniform3f(c.Wind,s.time*.03,0,-s.time*.06);
        gl.uniform3fv(c.Sun,s.sl);gl.uniform3f(c.Sky,p[6],p[7],p[8]);gl.uniform3fv(c.Lit,s.L.lit);gl.uniform3fv(c.Gc,s.L.gc);gl.uniform2fv(c.Gl,s.L.gl);gl.uniform4f(c.K,.55,p[5],s.L.amb,s.L.dark);
        gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
      /* ...and blended into the next picture with the picture before it, which was traced from the view h */
      const resolve=(s,h,y0,y1,blend)=>{const wd=s.time-h.time;
        gl.useProgram(PR);gl.bindFramebuffer(gl.FRAMEBUFFER,tgts[1-cur].f);gl.viewport(0,y0,W,y1-y0);
        gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,tgts[cur].t);gl.uniform1i(r.Prev,3);
        gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,A.c);gl.uniform1i(r.Cur,4);
        gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,A.z);gl.uniform1i(r.Dep,5);
        gl.uniform2f(r.R,W,H);gl.uniform2i(r.Y,y0,y1-1);gl.uniform1f(r.Blend,blend);gl.uniform1f(r.Soft,clamp((blend-.12)*5,.25,1));gl.uniform1f(r.F,lens/1.06);
        gl.uniform3fv(r.Ro,s.ro);gl.uniformMatrix3fv(r.M,false,s.M);gl.uniform3fv(r.PRo,h.ro);gl.uniformMatrix3fv(r.PM,false,h.M);gl.uniform3f(r.Wd,wd*.03,0,-wd*.06);
        gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
        /* the targets leave their texture units before they are drawn into again */
        [gl.TEXTURE3,gl.TEXTURE4,gl.TEXTURE5].forEach(u=>{gl.activeTexture(u);gl.bindTexture(gl.TEXTURE_2D,null)})};
      /* the screen pass: the finished picture, traced from the view h, seen from the view v */
      const ax=(M,i)=>[M[3*i],M[3*i+1],M[3*i+2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
      const screen=(v,h,expo,flare,su,up)=>{const hl=Math.hypot(v.sn[0],v.sn[2])||1,wd=v.time-h.time,m=h.M,p=v.pose,L=v.L,Hm=[],ft=lens/1.06;
        for(let j=0;j<3;j++)for(let i=0;i<3;i++)Hm.push(dot(ax(m,i),ax(v.M,j)));
        const qz=dot(ax(m,2),v.sn),k=qz>.05?ft*.5/qz:0;
        gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,CW,CH);gl.useProgram(PB);
        gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,tgts[cur].t);gl.uniform1i(bU.C,3);
        gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,tgts[cur].z);gl.uniform1i(bU.Z,4);
        gl.uniform2f(bU.R,CW,CH);gl.uniform2f(bU.P,W,H);gl.uniform1f(bU.A,W/H);gl.uniform1f(bU.F,lens);gl.uniform1f(bU.FT,lens/1.06);gl.uniform1f(bU.Bi,sharp&&CW<W*3.2?1:0);gl.uniform1i(bU.Moon,6);gl.uniform2f(bU.SunUV,su[0],su[1]);gl.uniform2f(bU.SunH,v.sn[0]/hl,v.sn[2]/hl);gl.uniform1f(bU.T,v.time);gl.uniform1f(bU.Flare,flare);
        gl.uniform1f(bU.Pocket,p[4]);gl.uniform1f(bU.Expo,expo);gl.uniform1f(bU.Up,up);
        gl.uniformMatrix3fv(bU.M,false,v.M);gl.uniformMatrix3fv(bU.SI,false,[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]]);
        gl.uniform3f(bU.D,v.ro[0]-h.ro[0]+wd*.03,v.ro[1]-h.ro[1],v.ro[2]-h.ro[2]-wd*.06);
        gl.uniform3f(bU.Sky,p[6],p[7],p[8]);gl.uniform3fv(bU.Bc,L.body);gl.uniform3fv(bU.Gc,L.gc);gl.uniform2fv(bU.Gl,L.gl);gl.uniform1f(bU.Star,L.star);gl.uniform1f(bU.Body,L.day?1:0);gl.uniform1f(bU.Hz,L.hz);
        gl.uniformMatrix3fv(bU.H,false,Hm);gl.uniform3f(bU.SunP,dot(ax(m,0),v.sn)*k*H/W+.5,dot(ax(m,1),v.sn)*k+.5,k>0?1:0);
        gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
        [gl.TEXTURE3,gl.TEXTURE4].forEach(u=>{gl.activeTexture(u);gl.bindTexture(gl.TEXTURE_2D,null)})};
      /* mode 0 is the running film; 1 a single still frame; 2 refines that still with more passes */
      const draw=(now,mode)=>{const still=mode>0,dt=clamp((now-last)/1000,0,.1);last=now;
        const tg=target(),k=still?1:1-Math.exp(-dt*2.2);for(let i=0;i<NK;i++)pose[i]+=(tg[i]-pose[i])*k;
        /* the scroll is the throttle, not the camera: a hard flick of the page is flown at a top speed and caught up
           with after, as a real aircraft would */
        const tt=progress()*20,pt=travel;travel+=still?tt-travel:clamp((tt-travel)*(1-Math.exp(-dt*9)),-6.5*dt,6.5*dt);
        lx+=(tlx-lx)*(1-Math.exp(-dt*3));ly+=(tly-ly)*(1-Math.exp(-dt*3));
        const time=still?30:(now-t0)/1000+30;
        if(!still&&dt>0){vz+=((travel-pt)/dt+.14-vz)*(1-Math.exp(-dt*8));fdt+=(dt-fdt)*.1}
        /* the opening shot: the camera starts tilted up into the dark sky and tilts down onto the cloud sea as the light comes up */
        const io=still?1:ease(clamp((now-t0)/3200,0,1));
        const camY=pose[0]+(1-io)*.5+(still?0:Math.sin(time*.13)*.04),pitch=pose[1]+(1-io)*.42+(still?0:Math.sin(time*.07)*.012),expo=pose[3]*(.15+.85*io);
        /* the camera rides the path, turns a little with it and banks into its bends; the light keeps its place
           right of the heading, closer in on a narrow screen so it stays in the picture */
        const sway=still?0:Math.sin(time*.04)*.12,roll=(still?0:Math.sin(time*.09)*.03)+lx*.025,az0=Math.atan(.62*clamp(CW/CH/1.6,.25,1));
        const L=light(pose,1-clamp((CW/CH-.5)/.7,0,1)),view=(z,tm)=>{const yw=Math.atan(slope(z))*.35,az=L.side*az0*(L.day?1+.24*clamp((CW/CH-.8)/.8,0,1):1)+yw,sx=Math.sin(az),sz=Math.cos(az);return{ro:[path(z)+sway,camY,z],M:basis(yw+lx*.09,pitch+ly*.05,roll+bend(z)*.25),sn:unit([sx,L.el,sz]),sl:unit([sx,Math.max(L.el,.02),sz]),L,time:tm,pose:pose.slice(),j:HAL[frame%8],n:frame}};
        const z=travel+time*.14,v=view(z,time);
        if(still||fresh||!hist){
          /* nothing to build on yet: a whole picture at once */
          for(let n=0,N=mode===2?5:1;n<N;n++){const s=view(z,time),h=mode===2&&hist?hist:s;trace(s,0,H);resolve(s,h,0,H,mode===2&&hist?1/(n+2):1);cur=1-cur;hist=s;frame++}
          band=0;fresh=false}
        else if(pause!==1){
          /* the running film: the next strip of the picture in progress. A picture traced over several frames is
             aimed at where the camera will be when it is first shown, so the camera is never behind its picture.
             The further the camera moved between two pictures, the less the older one is trusted */
          if(band===0){const lead=bands>1?bands*fdt:0;snap=view(z+vz*lead,time+lead);
            mix=clamp(Math.max(Math.min(.3,1-Math.exp(-(snap.time-hist.time)*3)),Math.hypot(snap.ro[0]-hist.ro[0],snap.ro[1]-hist.ro[1],snap.ro[2]-hist.ro[2])*2.2),.12,1)}
          const y0=Math.floor(band*H/bands),y1=Math.floor((band+1)*H/bands);
          if(y1>y0){trace(snap,y0,y1);resolve(snap,hist,y0,y1,mix)}
          if(++band>=bands){band=0;cur=1-cur;hist=snap;frame++}}
        /* where the Moon lands on screen, for its disc and the glow around it */
        const M=v.M,sn=v.sn,cz=sn[0]*M[6]+sn[1]*M[7]+sn[2]*M[8];let flare=0,su=[.5,.5];
        if(cz>.05){const nx=(sn[0]*M[0]+sn[1]*M[1]+sn[2]*M[2])/cz*lens,ny=(sn[0]*M[3]+sn[1]*M[4]+sn[2]*M[5])/cz*lens;
          su=[(nx*(CH/CW)+1)/2,(ny+1)/2];flare=clamp(1.4-Math.max(Math.abs(su[0]-.5),Math.abs(su[1]-.5))*2,0,1)*io}
        screen(v,hist,expo,flare,su,cz>.05?io:0)};
      /* the display's own pace: the time between page frames, taken while the noise bakes and refined while the
         film runs. The film's share of a frame is measured against it. */
      let fi=16.7;const pre=[];
      const pace=x=>{fi=clamp(x,4,16.7)};
      /* measure this device before the first frame. One whole cloud picture is timed on a demanding view (reading a
         pixel back waits for the GPU to finish; a slow device is timed once, not three times). If the picture can
         be traced whole in about a seventh of a frame it is, at up to three times the first guess; if not, it is
         traced in strips over up to six frames, and made smaller only when that is still not enough. Then the
         screen pass is timed the same way and the canvas made smaller if that pass takes more than its share. */
      const calibrate=()=>{
        try{const sd=unit([-.62,.1,1]),s={ro:[path(3),1.2,3],M:basis(0,0,0),sn:sd,sl:sd,L:light(KEYS[5],0),time:30,pose,j:[.5,.5],n:0},one=new Uint8Array(4);
          gl.bindFramebuffer(gl.FRAMEBUFFER,A.f);gl.readBuffer(gl.COLOR_ATTACHMENT0);
          const ty=gl.getParameter(gl.IMPLEMENTATION_COLOR_READ_TYPE),fm=gl.getParameter(gl.IMPLEMENTATION_COLOR_READ_FORMAT);
          const px=ty===gl.FLOAT?new Float32Array(4):ty===gl.UNSIGNED_BYTE?new Uint8Array(4):new Uint16Array(4);
          const rdA=()=>{gl.bindFramebuffer(gl.FRAMEBUFFER,A.f);gl.readBuffer(gl.COLOR_ATTACHMENT0);gl.readPixels(0,0,1,1,fm,ty,px)};
          const rdS=()=>{gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,one)};
          const timed=(run,read)=>{run();read();let best=1e9;for(let i=0;i<3&&(i<1||best<20);i++){const a=performance.now();run();read();best=Math.min(best,performance.now()-a)}
            const a=performance.now();read();return Math.max(best-(performance.now()-a),.2)};
          while(gl.getError()!==gl.NO_ERROR);
          const ms=timed(()=>trace(s,0,H),rdA);
          if(gl.getError()===gl.NO_ERROR&&ms<1e4){const per=ms/rays,bt=clamp(fi*.15,1,2.5),want=coarse?2.2e5:3e5,nmax=clamp(Math.round(130/fi),4,16);let n=1;
            while(n<nmax&&bt*n/per<want)n++;
            bands=n;rays=clamp(bt*n/per,MINR,Math.min(MAXR,rays*4));msT=per*rays;size()}
          const shot=()=>screen(s,s,0,1,[.3,.7],1),ct=clamp(fi*.12,.8,2);let cs=timed(shot,rdS);
          if(cs>ct){sharp=0;cs=timed(shot,rdS)}
          msF=cs;
          if(gl.getError()===gl.NO_ERROR&&cs>ct&&cs<1e4){capPx=Math.max(6e5,capPx*ct/cs);msF=cs*capPx/2.1e6;size()}
          gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.clearColor(.02,.02,.024,1);gl.clear(gl.COLOR_BUFFER_BIT);
        }catch(e){}
        calR=rays;calB=bands;calC=capPx;calS=sharp;fresh=true;hist=null;band=0;gl.bindFramebuffer(gl.FRAMEBUFFER,null)};
      /* a readout for looking into a slow device; it stays off unless Shift and D are pressed */
      let statsEl=null,avgF=16.7;
      const gpu=(()=>{try{const e=gl.getExtension('WEBGL_debug_renderer_info');return String(gl.getParameter(e?e.UNMASKED_RENDERER_WEBGL:gl.RENDERER)).slice(0,96)}catch(e){return''}})();
      const show=()=>{statsEl.textContent='clouds '+W+'x'+H+' over '+bands+(bands>1?' frames':' frame')+' | canvas '+CW+'x'+CH+(sharp?' sharp':'')+' | measured at start: cloud picture '+msT.toFixed(1)+' ms, screen pass '+msF.toFixed(1)+' ms | page frame '+avgF.toFixed(1)+' ms, display '+fi.toFixed(1)+' ms | '+gpu};
      addEventListener('keydown',e=>{if(!e.shiftKey||e.ctrlKey||e.metaKey||e.altKey||e.code!=='KeyD')return;
        if(statsEl){statsEl.remove();statsEl=null}
        else{statsEl=document.createElement('div');statsEl.style.cssText='position:fixed;left:12px;bottom:12px;z-index:99;max-width:calc(100vw - 24px);padding:8px 10px;border-radius:8px;background:rgba(5,5,6,.85);color:#9a9ea8;font:12px/1.45 ui-monospace,Menlo,Consolas,monospace;pointer-events:none';document.body.appendChild(statsEl);show()}});
      /* a safety net after the measurement. When page frames run long it first finds out whether the film is the
         cause, without changing how the film looks: for a moment the clouds are not retraced, and if that changes
         nothing the film is drawn on every second frame. If neither makes frames shorter the pace is set elsewhere
         (a display or a power mode running at half rate, or the page itself) and the film is left alone for a
         while. If one does, that part gets cheaper a step at a time: the cloud picture is traced over more frames
         and then made smaller, or the canvas is made smaller. It climbs back slowly, only as far as the measured
         sizes, and a climb that brings long frames back is undone at once. */
      let probe=null,cause=0,best=0,pause=0,hold=0,holdLen=12e4,upWait=3e4,upFrom=null,good=0,warm=1200,accT=0,accN=0;
      const state=()=>({rays,bands,capPx,sharp}),put=s=>{rays=s.rays;bands=s.bands;capPx=s.capPx;sharp=s.sharp;band=0;size()};
      const cheaper=()=>{
        if(cause===1){const bm=clamp(Math.round(200/fi),8,24);if(bands<bm)bands=Math.min(bm,Math.ceil(bands*1.6));else if(rays>MINR*1.01)rays=Math.max(MINR,rays*.6);else return false}
        else if(sharp)sharp=0;else if(capPx>6.1e5)capPx=Math.max(6e5,capPx*.7);else return false;
        band=0;size();return true};
      const adapt=dt=>{if(warm>0){warm-=dt;return}accT+=dt;accN++;if(accT<1500)return;
        const avg=accT/accN,t=accT;accT=accN=0;avgF=avg;if(statsEl)show();
        if(probe){const pr=probe;probe=null;pause=0;
          if(avg<=pr.avg*.9){cause=pr.stage;best=avg;cheaper()}
          else if(pr.stage===1){probe={stage:2,avg:pr.avg};pause=2}
          else{hold=holdLen;holdLen*=2}
          return}
        if(avg<fi*.97)pace(avg);
        if(hold>0){hold-=t;return}
        if(avg>fi*1.26){good=0;
          if(upFrom){put(upFrom);upFrom=null;upWait*=2;return}
          if(cause===1&&avg>best*1.1&&cheaper())return;
          if(cause===2&&cheaper())return;
          if(cause===1){cause=0;probe={stage:2,avg};pause=2}
          else if(cause===2){cause=0;hold=holdLen}
          else{probe={stage:1,avg};pause=1;band=0}}
        else{cause=0;upFrom=null;
          if(avg<fi*1.06&&(rays<calR*.99||bands>calB||capPx<calC*.99||sharp<calS)&&(good+=t)>upWait){good=0;upFrom=state();
            if(rays<calR*.99)rays=Math.min(calR,rays/.6);else if(bands>calB)bands=Math.max(calB,Math.floor(bands/1.6));else if(capPx<calC*.99)capPx=Math.min(calC,capPx/.7);else sharp=calS;
            band=0;size()}}};
      let prev=t0,odd=0;
      const loop=now=>{raf=0;if(document.hidden||dead)return;heroFade();
        if(!ready){pre.push(now-prev);prev=now;if(bake(12)){pre.sort((a,b)=>a-b);if(pre.length>5)pace(pre[pre.length>>1]);calibrate();ready=true;t0=last=prev=now;d.classList.add('has-film')}}
        else{adapt(now-prev);prev=now;if(pause!==2||(odd^=1))draw(now,0)}
        raf=requestAnimationFrame(loop)};
      const start=()=>{if(!raf&&!document.hidden&&!dead){prev=last=performance.now();raf=requestAnimationFrame(loop)}};
      cv.addEventListener('webglcontextlost',e=>{e.preventDefault();dead=true;d.classList.remove('has-film')});
      size();
      if(motion){
        addEventListener('resize',size);
        document.addEventListener('visibilitychange',start);
        if(matchMedia('(hover: hover) and (pointer: fine)').matches){
          addEventListener('pointermove',e=>{tlx=e.clientX/innerWidth*2-1;tly=-(e.clientY/innerHeight*2-1)},{passive:true});
          document.addEventListener('pointerleave',()=>{tlx=tly=0});
        }
        heroFade();start();
      }else{
        /* reduced motion: a still frame for wherever the page rests, one pass while it moves and more once it stops */
        while(!bake(64)&&!dead);
        if(!dead){calibrate();ready=true;d.classList.add('has-film');
          let q=0,rf=0;const still=()=>{q=0;draw(performance.now(),1);clearTimeout(rf);rf=setTimeout(()=>{if(!dead)draw(performance.now(),2)},160)};
          addEventListener('scroll',()=>{if(!q)q=requestAnimationFrame(still)},{passive:true});
          addEventListener('resize',()=>{size();still()});redraw=still;still()}
      }
    };
    const wait=()=>{if(!compiled()){requestAnimationFrame(wait);return}if(linked())boot()};
    wait();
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
      const EXPO=[.8,.72,.7,.6,.62,.78,.64];
      const progress=()=>clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight),0,1);
      const expoT=()=>{let ws=0,e=0;const c=innerHeight/2;for(const s of secs){const r=s.getBoundingClientRect(),m=r.top+r.height/2;
        const w=Math.exp(-Math.pow((m-c)/(innerHeight*.9),2));ws+=w;e+=w*EXPO[+s.dataset.scene||0]}return ws?e/ws:1};
      let pos=0,expo=EXPO[0],px=0,py=0,tpx=0,tpy=0,last=performance.now(),t0=last,raf=0,need=true,W=1,H=1;
      const size=()=>{const r=Math.min(devicePixelRatio||1,1.5);W=cv.width=Math.round(innerWidth*r);H=cv.height=Math.round(innerHeight*r);gl.viewport(0,0,W,H);need=true};
      const heroFade=()=>{if(!hero||!inner)return;const r=hero.getBoundingClientRect(),s=clamp(-r.top/(r.height*.85),0,1);
        inner.style.transform='translate3d(0,'+(-s*80).toFixed(1)+'px,0)';inner.style.opacity=(1-s*1.25).toFixed(3)};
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
if(document.getElementById('reelTrack')){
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

/* who it is for: pointing at a statement opens its panel beside it, and the pointer can travel into the panel. Leaving
   the stage closes it, unless a click has kept it open. On touch and narrow screens a tap opens and closes the panel
   under its statement. Keyboard focus opens a panel as the pointer does, and Escape closes it */
{
  const stage=document.getElementById('whoStage');
  if(stage){
    const opts=$$('.who-opt',stage),pans=$$('.who-pan',stage),fine=matchMedia('(hover:hover) and (min-width:1000px)');
    let open=-1,pin=-1,timer=0;
    const set=i=>{if(i===open)return;open=i;
      opts.forEach((b,k)=>{b.setAttribute('aria-expanded',k===i?'true':'false');b.classList.toggle('on',k===i)});
      pans.forEach((p,k)=>p.classList.toggle('on',k===i));stage.classList.toggle('has-open',i>=0)};
    const later=(i,ms)=>{clearTimeout(timer);timer=setTimeout(()=>set(i),ms)};
    opts.forEach((b,i)=>{
      b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&fine.matches)later(i,open<0?0:80)});
      b.addEventListener('focus',()=>{if(fine.matches)later(i,0)});
      b.addEventListener('click',()=>{clearTimeout(timer);if(fine.matches){pin=pin===i?-1:i;set(i)}else set(open===i?-1:i)})});
    stage.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&fine.matches)later(pin,180)});
    stage.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&fine.matches&&open>=0)clearTimeout(timer)});
    stage.addEventListener('focusout',e=>{if(fine.matches&&!stage.contains(e.relatedTarget))later(pin,0)});
    stage.addEventListener('keydown',e=>{if(e.key==='Escape'&&open>=0){pin=-1;clearTimeout(timer);const b=opts[open];set(-1);if(b)b.blur()}});
    fine.addEventListener('change',()=>{pin=-1;clearTimeout(timer);set(-1)});
  }
}

/* glass: a light follows the pointer across every panel */
$$('.glass').forEach(p=>p.addEventListener('pointermove',e=>{const r=p.getBoundingClientRect();p.style.setProperty('--mx',(e.clientX-r.left).toFixed(0)+'px');p.style.setProperty('--my',(e.clientY-r.top).toFixed(0)+'px')}));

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
if(copyBtn)copyBtn.addEventListener('click',()=>{const a=copyBtn.dataset.email;const done=t=>{copyLabel.textContent=t;setTimeout(()=>copyLabel.textContent=a,2200)};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(a).then(()=>done('Copied to clipboard'),()=>done(a));else done(a)});
}
