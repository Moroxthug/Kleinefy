# Navigation (locked)

This navigation is locked for every Kleinefy page and every Kleinefy project. Reuse it as it is: same markup, same
behaviour, same timing. Change it only when the user asks for a change to the navigation itself, and then update this
file in the same commit so it stays the one source.

## What it does

At rest there is no bar and no pill: only the Kleinefy logo, at the top left, on the page's own left edge. When the
pointer enters the top band of the page (the header is about 96px tall and spans the full width) or the logo itself,
a glass pill grows out of the logo. The pill travels to the centre and widens to at most 760px, the logo riding in at
its left end. Once it has settled, the links fade in from a soft blur, exactly centred in the pill (the centre of the
links equals the centre of the pill equals the centre of the screen), and the call button arrives at the right end a
beat later. A soft highlight glides between the links under the pointer. When the pointer leaves the band, after a
short hold of about 0.2 seconds so passing over it does not flicker, the links fade, the pill narrows and returns to
the left, and only the logo remains.

Keyboard focus anywhere inside opens it the same way (`:focus-within`). Touch screens and narrow screens (no hover, or
720px and below) never collapse it: they show a small full-width pill with the logo on the left and the call button on
the right, without the links. The bar hides while scrolling down past the first screen and returns on scrolling up.
Under reduced motion it still works; only the transitions are what the page's motion setting allows.

## Timing

Opening: left and width 0.8s on the house ease `cubic-bezier(.16,1,.3,1)` with no delay; background, ring and blur
0.5s; links fade in after 0.38s, the button after 0.48s. Closing: everything holds 0.22s, then reverses; the links and
button fade out in 0.25s first. The logo mark tilts -8 degrees while open.

## Markup

```html
<header class="nav" id="nav">
  <div class="nav-in">
    <a class="brand" href="#top" aria-label="Kleinefy, back to top">
      <svg class="brand-mark" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h4v8.2L16.4 3H21l-7.6 8.4L21.4 21H16.6l-5.6-6.9L9 16.2V21H5z"/></svg>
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

The tokens used are the house ones: `--ease`, `--soft`, `--text`, `--mute`, and `.btn .btn-light .btn-sm`.

```css
.brand{display:inline-flex;align-items:center;gap:10px;font-size:18px;font-weight:600;letter-spacing:-.04em}
.brand-mark{width:20px;height:20px;fill:currentColor}
.nav-links a{position:relative;z-index:1;padding:9px 16px;border-radius:999px;font-size:14.5px;color:var(--mute);transition:color .25s var(--soft)}
.nav-links a:hover{color:var(--text)}
.nav-glide{position:absolute;top:0;bottom:0;left:0;width:var(--gw,60px);transform:translateX(var(--gx,0));border-radius:999px;background:rgba(255,255,255,.08);box-shadow:inset 0 0 0 1px rgba(255,255,255,.06);opacity:0;transition:transform .5s var(--ease),width .5s var(--ease),opacity .35s var(--soft)}
.nav-links.gl .nav-glide{opacity:1}

/* ============ navigation: the logo alone, growing into a centred pill on hover ============ */
.nav{position:fixed;inset:0 0 auto;height:96px;padding:0;background:none;border:0;pointer-events:auto;z-index:60}
.nav.solid{background:none;-webkit-backdrop-filter:none;backdrop-filter:none}
.nav.hide{transform:translateY(-110%)}
.nav-in{--nl:max(20px,calc((100vw - 1240px) / 2 + 20px));--nw:150px;
  position:absolute;top:max(18px,env(safe-area-inset-top,0px));left:var(--nl);width:var(--nw);height:58px;display:block;padding:0;margin:0;gap:0;
  border-radius:999px;overflow:hidden;background:rgba(16,17,22,0);box-shadow:0 0 0 1px rgba(255,255,255,0),0 24px 60px -28px rgba(0,0,0,0);
  -webkit-backdrop-filter:blur(0) saturate(1);backdrop-filter:blur(0) saturate(1);
  transition:left .8s var(--ease) .22s,width .8s var(--ease) .22s,background-color .5s var(--soft) .22s,box-shadow .5s var(--soft) .22s,-webkit-backdrop-filter .5s var(--soft) .22s,backdrop-filter .5s var(--soft) .22s}
@media(min-width:900px){.nav-in{--nl:max(40px,calc((100vw - 1240px) / 2 + 40px))}}
.nav .brand{position:absolute;left:0;top:50%;transform:translateY(-50%);margin:0;white-space:nowrap;transition:left .8s var(--ease) .22s}
.nav .nav-links{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);margin:0;display:flex}
.nav .nav-in>.btn{position:absolute;right:8px;top:50%;transform:translateY(-50%);white-space:nowrap}
.nav .nav-links,.nav .nav-in>.btn{opacity:0;visibility:hidden;filter:blur(6px);transition:opacity .25s var(--soft),filter .25s var(--soft),visibility 0s linear .25s}
/* open: on hover of the top of the page or the logo, or with keyboard focus inside */
.nav:hover .nav-in,.nav:focus-within .nav-in{--nl:calc(50% - min(380px,(100vw - 40px) / 2));--nw:min(760px,calc(100vw - 40px));
  background:rgba(16,17,22,.62);box-shadow:0 0 0 1px rgba(255,255,255,.1),inset 0 1px 0 rgba(255,255,255,.07),0 24px 60px -28px rgba(0,0,0,.95);
  -webkit-backdrop-filter:blur(22px) saturate(1.5);backdrop-filter:blur(22px) saturate(1.5);transition-delay:0s}
.nav:hover .brand,.nav:focus-within .brand{left:22px;transition-delay:0s}
.nav:hover .nav-links,.nav:focus-within .nav-links,.nav:hover .nav-in>.btn,.nav:focus-within .nav-in>.btn{opacity:1;visibility:visible;filter:none;transition:opacity .5s var(--soft) .38s,filter .6s var(--ease) .38s,visibility 0s}
.nav:hover .nav-in>.btn,.nav:focus-within .nav-in>.btn{transition-delay:.48s}
.nav:hover .brand-mark{transform:rotate(-8deg)}
.brand-mark{transition:transform .6s var(--ease)}
/* touch screens have no hover: a small pill with the logo and the call button */
@media (hover:none),(max-width:720px){
  .nav{height:auto}
  .nav-in,.nav:hover .nav-in{--nl:14px;--nw:calc(100vw - 28px);background:rgba(16,17,22,.62);box-shadow:0 0 0 1px rgba(255,255,255,.1),inset 0 1px 0 rgba(255,255,255,.07);
    -webkit-backdrop-filter:blur(22px) saturate(1.5);backdrop-filter:blur(22px) saturate(1.5);height:54px}
  .nav .brand,.nav:hover .brand{left:20px}
  .nav .nav-links{display:none}
  .nav .nav-in>.btn{opacity:1;visibility:visible;filter:none;right:7px}
}
```

## Script

The glide that follows the pointer between links, and the hide-on-scroll rule (add `.solid` past 20px and `.hide` when
scrolling down past 0.8 of the viewport, unless focus is inside the nav):

```js
/* the pill navigation: a soft glide follows the pointer between links */
{
  const links=document.querySelector('.nav-links'),glide=links&&links.querySelector('.nav-glide');
  if(glide)$$('a',links).forEach(a=>a.addEventListener('pointerenter',()=>{glide.style.setProperty('--gx',a.offsetLeft+'px');glide.style.setProperty('--gw',a.offsetWidth+'px');links.classList.add('gl')}));
  if(links)links.addEventListener('pointerleave',()=>links.classList.remove('gl'));
}

/* in the page's scroll handler */
nav.classList.toggle('solid',scrollY>20);
if(motion)nav.classList.toggle('hide',scrollY>lastY&&scrollY>innerHeight*.8&&!nav.contains(document.activeElement));
```

Reference implementation: `draft/index.html`, `draft/style.css`, `draft/app.js` in the Kleinefy repository.
