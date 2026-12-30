# Navigation (locked)

This navigation is locked for every Kleinefy page and every Kleinefy project. Reuse it as it is: same markup, same
behaviour, same timing. Change it only when the user asks for a change to the navigation itself, and then update this
file in the same commit so it stays the one source.

## What it does

At rest there is no bar and no pill: only the Kleinefy logo, at the top left, on the page's own left edge. The logo
is the word kleinefy alone, in lower case, with no mark beside it. When the pointer enters the top band of the page
(the header is about 96px tall and spans the full width) or the logo itself, a glass pill grows out of the logo. The
pill travels to the centre and widens to at most 760px, the logo riding in at its left end. Once it has settled, the
links rise and fade in, exactly centred in the pill (the centre of the links equals the centre of the pill equals the
centre of the screen), and the call button arrives at the right end a beat later. A soft highlight glides between the
links under the pointer. When the pointer leaves the band, after a short hold of about 0.2 seconds so passing over it
does not flicker, the links fade, the pill narrows and returns to the left, and only the logo remains.

Keyboard focus anywhere inside opens it the same way (`:focus-within`). With a pointer, the bar hides while scrolling
down past the first screen and returns on scrolling up. Under reduced motion it still works, without transitions.

## Touch and narrow screens

Where there is no hover to open the pill (no hover, or 720px and below), the scroll opens it. The pill is small and
full width: the logo on the left, the call button on the right, no links. While the page scrolls down it draws back
into the logo's place: the glass slides left inside its rounded clip and fades, the logo and the button lift and
fade. When the scroll turns up, or comes to rest for about a quarter of a second, or reaches the top of the page, it
grows out of the logo's place again: glass first, then the logo, then the button a beat later. While it is drawn
back nothing of it can be tapped, and what is under it can. Keyboard focus inside brings it back. Without script, or
under reduced motion, it simply stays in place. It moves by transform and opacity alone, like the rest.

## How it moves, and why

It must never lag, so nothing in it animates layout, a shadow or a changing blur. The bar is laid out once, where the
open pill sits, and shifted left by a transform to the logo's resting place. The glass is a full-width pill slid left
inside a rounded clip (`.nav-pill`), so what shows is a pill with round ends growing out of the logo; its blur keeps
one strength and only fades with opacity. The logo, the links and the button move by transform and fade by opacity.
Those are the only two properties that change, which the browser animates without laying out or repainting, even
while the film behind is drawing. Do not add a transition on width, left, box-shadow, filter or backdrop-filter here,
and do not put opacity, a filter or a mask on `.nav`, `.nav-in` or `.nav-pill`: that would cut the glass off from the
page behind it.

## Timing

Opening: the bar, the glass and the logo move for 0.8s on the house ease `cubic-bezier(.16,1,.3,1)` with no delay;
the glass fades in over 0.3s; the links rise 6px and fade in after 0.38s, the button after 0.48s. Closing: everything
holds 0.22s, then reverses; the links and button fade out in 0.25s first.

## Markup

```html
<header class="nav" id="nav">
  <div class="nav-in">
    <span class="nav-pill" aria-hidden="true"></span>
    <a class="brand" href="#top" aria-label="Kleinefy, back to top">
      <span>kleinefy</span>
    </a>
    <nav class="nav-links" aria-label="Main">
      <span class="nav-glide" aria-hidden="true"></span>
      <a href="#work">Work</a>
      <a href="#approach">Approach</a>
      <a href="#capabilities">Capabilities</a>
    </nav>
    <a class="btn btn-light btn-sm" href="#contact">Book a call</a>
  </div>
</header>
```

## Styles

This block is the `navigation (locked)` section of `draft/style.css`, copied whole; the stylesheet is the source, and
the two must stay identical. The tokens used are the house ones: `--ease`, `--soft`, `--text`, `--mute`, `--r-pill`, and
`.btn .btn-light .btn-sm`. The page's reduced-motion rule must cover pseudo-elements too (`*,*::before,*::after`),
because the glass is one.

```css
/* ==== navigation (locked) ==== */
/* The logo alone, growing into a centred pill on hover. Nothing here animates layout or a changing blur. The bar is
   laid out once, where the open pill sits, and shifted left by a transform to the logo's resting place. The glass is
   a full-width pill slid left inside a rounded clip, so what shows is a pill growing out of the logo; its blur keeps
   one strength and only fades. Every moving part moves by transform or opacity, which the browser animates without
   laying out or repainting. */
.brand{display:inline-flex;align-items:center;gap:10px;font-size:18px;font-weight:600;letter-spacing:-.04em}
.nav{position:fixed;inset:0 0 auto;height:96px;z-index:60;transition:transform .6s var(--ease)}
.nav.hide{transform:translateY(-110%)}
.nav .nav-in{--nw:min(760px,calc(100vw - 40px));--n0:124px;--np:20px;
  --dx:calc(max(var(--np),(100vw - 1240px) / 2 + var(--np)) - 50vw + var(--nw) / 2);
  position:absolute;top:max(18px,env(safe-area-inset-top,0px));left:calc(50% - var(--nw) / 2);width:var(--nw);height:58px;
  transform:translate3d(var(--dx),0,0);transition:transform .8s var(--ease) .22s;will-change:transform}
@media(min-width:900px){.nav .nav-in{--np:40px}}
.nav-pill{position:absolute;inset:0;border-radius:var(--r-pill);overflow:hidden;pointer-events:none;transform:translateZ(0)}
.nav-pill::before{content:"";position:absolute;inset:0;border-radius:var(--r-pill);background:rgba(16,17,22,.62);
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.1),inset 0 1px 0 rgba(255,255,255,.07);
  -webkit-backdrop-filter:blur(22px) saturate(1.5);backdrop-filter:blur(22px) saturate(1.5);
  opacity:0;transform:translate3d(calc(var(--n0) - var(--nw)),0,0);
  transition:transform .8s var(--ease) .22s,opacity .35s var(--soft) .22s;will-change:transform,opacity}
.nav .brand{position:absolute;left:0;top:0;height:100%;white-space:nowrap;transform:translate3d(0,0,0);transition:transform .8s var(--ease) .22s;will-change:transform}
.nav .nav-links{position:absolute;inset:0;width:max-content;height:max-content;margin:auto;display:flex;gap:2px}
.nav-links a{position:relative;z-index:1;padding:9px 16px;border-radius:var(--r-pill);font-size:14.5px;color:var(--mute);transition:color .25s var(--soft)}
.nav-links a:hover{color:var(--text)}
.nav-glide{position:absolute;top:0;bottom:0;left:0;width:var(--gw,60px);transform:translateX(var(--gx,0));border-radius:var(--r-pill);background:rgba(255,255,255,.08);box-shadow:inset 0 0 0 1px rgba(255,255,255,.06);opacity:0;transition:transform .5s var(--ease),width .5s var(--ease),opacity .35s var(--soft)}
.nav-links.gl .nav-glide{opacity:1}
.nav .nav-in>.btn{position:absolute;right:8px;top:calc(50% - 21px);height:42px;min-height:42px;padding:9px 20px;border-radius:var(--r-pill);white-space:nowrap}
.nav .nav-links,.nav .nav-in>.btn{opacity:0;visibility:hidden;transform:translate3d(0,6px,0);transition:opacity .25s var(--soft),transform .25s var(--soft),visibility 0s linear .25s;will-change:transform,opacity}
/* open: on hover of the top of the page or the logo, or with keyboard focus inside */
.nav:hover .nav-in,.nav:focus-within .nav-in{transform:translate3d(0,0,0);transition-delay:0s}
.nav:hover .nav-pill::before,.nav:focus-within .nav-pill::before{opacity:1;transform:translate3d(0,0,0);transition:transform .8s var(--ease),opacity .3s var(--soft)}
.nav:hover .brand,.nav:focus-within .brand{transform:translate3d(22px,0,0);transition-delay:0s}
.nav:hover .nav-links,.nav:focus-within .nav-links,.nav:hover .nav-in>.btn,.nav:focus-within .nav-in>.btn{opacity:1;visibility:visible;transform:translate3d(0,0,0);transition:opacity .5s var(--soft) .38s,transform .7s var(--ease) .38s,visibility 0s}
.nav:hover .nav-in>.btn,.nav:focus-within .nav-in>.btn{transition:opacity .5s var(--soft) .48s,transform .7s var(--ease) .48s,visibility 0s,background-color .3s var(--soft)}
/* touch and narrow screens have no hover to open the pill, so the scroll does it: a small pill with the logo and
   the call button, which draws back into the logo's place while the page scrolls down and grows out of it again
   when the scroll turns up or comes to rest. Without script it simply stays. */
@media (hover:none),(max-width:720px){
  .nav{height:auto;pointer-events:none}
  .nav.hide{transform:none}
  .nav .nav-in,.nav:hover .nav-in,.nav:focus-within .nav-in{--nw:calc(100vw - 28px);--n0:116px;left:14px;height:54px;transform:none;pointer-events:auto}
  .nav-pill::before,.nav:hover .nav-pill::before,.nav:focus-within .nav-pill::before{opacity:1;transform:translate3d(0,0,0);transition:transform .75s var(--ease),opacity .3s var(--soft)}
  .nav .brand,.nav:hover .brand,.nav:focus-within .brand{opacity:1;transform:translate3d(20px,0,0);transition:opacity .4s var(--soft) .06s,transform .6s var(--ease);will-change:transform,opacity}
  .nav .nav-links{display:none}
  .nav .nav-in>.btn,.nav:hover .nav-in>.btn,.nav:focus-within .nav-in>.btn{right:7px;opacity:1;visibility:visible;transform:translate3d(0,0,0);
    transition:opacity .45s var(--soft) .22s,transform .6s var(--ease) .22s,visibility 0s,background-color .3s var(--soft)}
  .nav.shut .nav-in{pointer-events:none}
  .nav.shut .nav-pill::before{opacity:0;transform:translate3d(calc(var(--n0) - var(--nw)),0,0);transition:transform .5s var(--ease),opacity .28s var(--soft) .14s}
  .nav.shut .brand{opacity:0;transform:translate3d(20px,-6px,0);transition:opacity .22s var(--soft),transform .4s var(--ease)}
  .nav.shut .nav-in>.btn{opacity:0;visibility:hidden;transform:translate3d(0,-6px,0);transition:opacity .2s var(--soft),transform .3s var(--ease),visibility 0s linear .3s}
}
```

## Script

The glide that follows the pointer between links, and the scroll rules: with a pointer, add
`.hide` when scrolling down past 0.8 of the viewport, unless focus is inside the nav; on touch and narrow screens, add
`.shut` while the page scrolls down and remove it when the scroll turns up, rests for 240ms or is at the top:

```js
/* the pill navigation: a soft glide follows the pointer between links */
{
  const links=document.querySelector('.nav-links'),glide=links&&links.querySelector('.nav-glide');
  if(glide)$$('a',links).forEach(a=>a.addEventListener('pointerenter',()=>{glide.style.setProperty('--gx',a.offsetLeft+'px');glide.style.setProperty('--gw',a.offsetWidth+'px');links.classList.add('gl')}));
  if(links)links.addEventListener('pointerleave',()=>links.classList.remove('gl'));
}

/* where there is no hover to open the pill, the scroll does: it draws back while the page scrolls down and comes
   out again when the scroll turns up or rests */
const scrollNav=matchMedia('(hover:none),(max-width:720px)');
let lastY=scrollY,navRest=0;
if(nav)nav.addEventListener('focusin',()=>nav.classList.remove('shut'));

/* in the page's scroll handler, once a frame */
const y=scrollY,dy=y-lastY;
if(motion&&nav){
  if(scrollNav.matches){
    if(y<12||dy<-1)nav.classList.remove('shut');else if(dy>1&&!nav.contains(document.activeElement))nav.classList.add('shut');
    clearTimeout(navRest);navRest=setTimeout(()=>nav.classList.remove('shut'),240)}
  else nav.classList.toggle('hide',y>lastY&&y>innerHeight*.8&&!nav.contains(document.activeElement))}
lastY=y;
```

Reference implementation: `draft/index.html`, `draft/style.css`, `draft/app.js` in the Kleinefy repository.
