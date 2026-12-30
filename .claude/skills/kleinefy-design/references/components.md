# Components (locked)

A Kleinefy page is assembled from the components below and from nothing else. Each has one section in the stylesheet
of record, `style.css`, under a heading of the form `/* ==== name ==== */`, and where it needs behaviour, one
block in the script of record, `app.js`. A page links both files whole and writes the markup shown here. Do not
copy rules out of the stylesheet into a page, do not restyle a component in a page, and do not write a new one:
read "When something is missing" in SKILL.md.

The identity sheet, `brand/index.html`, runs every component on one page; `index.html` is the homepage and
the reference for how they are composed. Class names and ids below are the contract with the stylesheet and the
script. Several components are found by id, so they appear once on a page.

## Page frame

Every page starts from this. The inline script sets `js` (script runs) and `motion` (reduced motion is off) on the
root before the stylesheet loads; every hidden starting state in the stylesheet sits behind `.motion`, so the page is
complete without script and under reduced motion.

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Page title</title>
<meta name="description" content="One sentence that says what the page is.">
<meta name="theme-color" content="#050506">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@300..700&display=swap">
<script>(function(d){d.classList.add('js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('motion')})(document.documentElement)</script>
<link rel="stylesheet" href="style.css">
</head>
<body>
<div class="film" aria-hidden="true"><canvas id="film" data-moon="assets/sky/moon.webp"></canvas><i class="bars bars-t"></i><i class="bars bars-b"></i></div>
<div class="glow" id="glow" aria-hidden="true"></div>
<a class="skip" href="#main">Skip to content</a>

<header class="nav" id="nav">(the navigation, from navigation.md)</header>

<main id="main">
  (the opening, then sections, then the call)
</main>

<footer class="foot">(the footer)</footer>

<script src="app.js"></script>
</body>
</html>
```

The paths to `style.css`, `app.js` and the Moon's picture are relative to the page. The homepage, at the root of the
repository beside `style.css` and `app.js`, uses the paths shown; a page one folder down uses `../style.css`,
`../app.js` and `../assets/sky/moon.webp`, as the identity sheet does.

## Film and scenes

`.film` holds the one canvas and the two letterbox bars that open on load. `.glow` is the soft light that follows the
pointer. Neither takes content. Each section of the page names its scene with `data-scene`, from the table in
`identity.md`: the page opens on `0`, closes on `5`, and runs through `1`, `2`, `6`, `3`, `4` in that order between
them. Without WebGL the page stands on the dark ground with a faint gradient. Under reduced motion the film draws one
still frame for the section in view.

## Navigation

Locked on its own. The markup, styles, script and timing are in `navigation.md`. Only the three link labels and their
targets change from page to page; the button is always "Book a call" and points at the page's call.

## Section and section head

A section is `<section class="sec" data-scene="N" id="…" aria-labelledby="…">` with a `.wrap` inside. Add `sec-line`
for a seam above it, which every section after the reel carries except the chooser. A section opens with a section
head: a title card and one line beside it. `data-par` makes the head drift a little slower than the page; use `.06`,
or `.05` to `.08` as the homepage does.

```html
<section class="sec sec-line" data-scene="3" id="approach" aria-labelledby="approach-h">
  <div class="wrap">
    <div class="sec-head" data-par=".06">
      <h2 id="approach-h" class="title-card">From an idea to something that earns</h2>
      <p class="rv">Whatever you bring, a brand, a process or an idea on a napkin, it goes the same way.</p>
    </div>
    (one component)
  </div>
</section>
```

One section holds one component. A title is about twelve words or fewer; the line beside it is one or two sentences.
There is no label above a title and no number beside it.

## Buttons

Two kinds, three sizes. `.btn-light` is the main action and is always "Book a call". `.btn-ghost` is the second
action. Sizes are the default (44px tall), `.btn-sm` (36px) and `.btn-lg` (54px, used in the call). A button that
leads somewhere on the page may end with the arrow; it slides 3px on hover.

```html
<a class="btn btn-light" href="#contact">Book a call</a>
<a class="btn btn-ghost" href="#work">See the work<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg></a>
```

At most one light button and one ghost button stand together. Never two light buttons side by side, never three
buttons in a row. A button's label says what happens and has no full stop. Do not put `.rv` on a button; wrap the
button in an element that carries it.

## Opening

The first screen: one headline that comes out of the blur word by word on load, one paragraph, at most two buttons,
and the scroll cue. It is a full viewport tall and centred. It is the only place that animates on load.

```html
<section class="hero" data-scene="0" id="top" aria-labelledby="hero-h">
  <div class="wrap hero-in">
    <h1 id="hero-h" class="blur-words">We build what we design, and we run what we build.</h1>
    <p class="hero-sub">One paragraph.</p>
    <div class="hero-cta">
      <a class="btn btn-light" href="#contact">Book a call</a>
      <a class="btn btn-ghost" href="#work">See the work<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg></a>
    </div>
  </div>
  <span class="cue" aria-hidden="true"><i></i></span>
</section>
```

## Statement

One sentence, or two short ones, set large, whose words light in turn as the reader scrolls through it. Once per
page, on words worth reading slowly. The script finds it by `id="scrub"`.

```html
<section class="statement" data-scene="1" aria-label="How we work">
  <div class="wrap">
    <p class="scrub" id="scrub">Before we promise you anything, you can use what we made for ourselves.</p>
  </div>
</section>
```

## Reel and laptop

Products are shown as sharp screenshots of the live product on laptops drawn in CSS. From 1000px the section pins
and the laptops slide past with the scroll, lids opening as they arrive; below that it is a row to swipe. A product
screenshot appears once on a page. The screenshot is the product as it is: Kleinefy's frame around it, never the
product's colours or layout on the Kleinefy page itself.

```html
<section class="reel" data-scene="2" id="reel" aria-label="Our products">
  <div class="reel-pin">
    <div class="reel-track" id="reelTrack">
      <article class="reel-item" aria-label="Alimun">
        <a class="laptop" href="https://alimun.com" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">
          <span class="lid"><span class="cam"></span><span class="screen"><img src="assets/hero/alimun.webp" alt="The Alimun home page" width="2400" height="1500"></span></span>
          <span class="base"><i></i></span>
        </a>
        <div class="reel-cap">
          <h3>Alimun</h3>
          <p>One sentence that says what the product does.</p>
          <a class="reel-link" href="https://alimun.com" target="_blank" rel="noopener">alimun.com <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 11 11 5M6 5h5v5"/></svg></a>
        </div>
      </article>
      (one article per product)
    </div>
    <div class="reel-index" id="reelIndex">
      <span class="reel-bar"><i id="reelBar"></i></span>
      <div class="reel-names">
        <button type="button" data-k="0">Alimun</button>
        (one button per product, in order)
      </div>
    </div>
  </div>
</section>
```

The first screenshot takes `fetchpriority="high"`; the others `loading="lazy" decoding="async"`. Screenshots are 16
to 10. A single laptop may stand alone outside a reel, as `<span class="laptop">` with the same lid and base; it does
not float there.

## Glass panel

The one raised surface. Use it for anything that opens over the page: the detail behind a choice, a popup, a sheet.
It holds one lead line, rows of term and detail, and at most one action. A light follows the pointer across it; the
script does this for every `.glass` on the page.

```html
<div class="glass">
  <p class="lead">Less admin in your week, more jobs in your calendar.</p>
  <dl class="rows">
    <div><dt>Website</dt><dd>Hand-coded and fast, built to turn a visit into an enquiry.</dd></div>
    <div><dt>Visibility</dt><dd>Found on Google, and cited when people ask ChatGPT, Perplexity or Gemini.</dd></div>
  </dl>
  <a class="btn btn-light" href="#contact">Book a call<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg></a>
</div>
```

Whatever opens or closes a panel moves it by `transform` and `opacity` only. Never transition its `backdrop-filter`,
width or height, and never put `opacity`, a filter or a mask on an ancestor that stays, or the glass loses the page
behind it. Do not nest a panel in a panel. `.lead` and `.rows` are also the way to set a lead line and a list of
terms outside a panel.

## Chooser

Statements in the reader's own voice; pointing at one opens a glass panel beside it that says exactly what Kleinefy
provides. The pointer can travel into the panel; leaving closes it; a click keeps it open; keyboard focus opens it
and Escape closes it. On touch and below 1000px a tap opens the panel under its statement and a second tap closes it.
Without script every panel is open. The script finds it by `id="whoStage"`.

```html
<div class="who-head" data-par=".05">
  <h2 id="who-h" class="title-card">See what we would build for you.</h2>
  <p class="rv"><span class="who-hover">Point at</span><span class="who-touch">Tap</span> the one that sounds like you.</p>
</div>
<div class="who-stage" id="whoStage">
  <div class="who-item rv">
    <button class="who-opt" type="button" id="who-b0" aria-expanded="false" aria-controls="who-p0">
      <span class="who-t">I have an idea</span>
      <span class="who-s">One person, a product in mind, no team yet.</span>
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>
    </button>
    <div class="who-pan glass" id="who-p0" role="region" aria-labelledby="who-b0" style="--i:0">
      <p class="lead who-in" style="--r:0">From one sentence to a product people pay for.</p>
      <dl class="rows">
        <div class="who-in" style="--r:1"><dt>First version</dt><dd>The idea cut down to what is small enough to launch.</dd></div>
        (up to five rows, --r counting up)
      </dl>
      <div class="who-in" style="--r:6"><a class="btn btn-light" href="#contact">Book a call<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg></a></div>
    </div>
  </div>
  (two or three items; --i is the item's index, ids count up with it)
</div>
```

`--i` places the point a panel grows from; `--r` staggers what is inside it, 55ms apart. The stage is 540px tall
from 1000px so three statements and the tallest panel fit; keep to three statements and five rows. Each statement is
one line the reader would say about themselves, with one plain line under it.

## Steps

A real sequence, joined by a line that draws as the reader scrolls: a comet runs along the drawn part, each node
lights as the line reaches it, and its text rises in. Four steps, horizontal from 900px and vertical below. Use it
only where the content is a sequence; it is not a way to lay out features. The script finds it by `id="steps"`; the
first `li` is the comet's track and takes no content.

```html
<ol class="steps" id="steps">
  <li class="comet-track" aria-hidden="true"><i class="comet"></i></li>
  <li><span class="node" aria-hidden="true"></span><h3>Design</h3><p>One or two sentences.</p></li>
  <li><span class="node" aria-hidden="true"></span><h3>Build</h3><p>One or two sentences.</p></li>
  <li><span class="node" aria-hidden="true"></span><h3>Get found</h3><p>One or two sentences.</p></li>
  <li><span class="node" aria-hidden="true"></span><h3>Run</h3><p>One or two sentences.</p></li>
</ol>
```

There are no numbers on the steps. Without motion the whole line is drawn and every step is lit.

## List

A head that stays in place on the left while a list scrolls past on the right. Each row is a title and one or two
sentences, wipes in like a line of credits, and leans 6px toward the pointer with a white underline drawing across
it. A light passes down the titles in turn. This is how Kleinefy lists what it offers; there are no feature cards and
no icons.

```html
<section class="sec sec-line" data-scene="4" id="capabilities" aria-labelledby="caps-h">
  <div class="wrap caps-in">
    <div class="caps-head" data-par=".08">
      <h2 id="caps-h" class="title-card">What we build</h2>
      <p class="rv">One or two sentences.</p>
    </div>
    <ul class="cap-list">
      <li class="credit"><h3>Websites</h3><p>One or two sentences.</p></li>
      <li class="credit"><h3>Automations</h3><p>One or two sentences.</p></li>
    </ul>
  </div>
</section>
```

`.credit` is counted across the whole page for its delay, so a page has one such list.

## Call

The closing invitation, in the morning light of scene `5`: the call headline coming out of the blur, one paragraph,
the large light button with a thin light circling it, and the address as a ghost button that copies itself. Every
page ends with it, and the navigation's button points at it. The script finds the address button by
`id="copyEmail"` and its label by `id="copyLabel"`.

```html
<section class="contact" data-scene="5" id="contact" aria-labelledby="contact-h">
  <div class="wrap contact-in" data-par=".05">
    <h2 id="contact-h" class="blur-words-scroll">Tell us what you want to build.</h2>
    <p class="rv">Thirty minutes. You describe the website you want, the process that eats your week or the product in
      your head. We tell you what we would build, how long it takes and what it costs.</p>
    <div class="contact-cta rv">
      <a class="btn btn-light btn-lg" href="mailto:hello@kleinefy.com?subject=Call%20with%20Kleinefy">Book a call</a>
      <button class="btn btn-ghost btn-lg" id="copyEmail" type="button" data-email="hello@kleinefy.com"><span id="copyLabel">hello@kleinefy.com</span></button>
    </div>
  </div>
</section>
```

The circling light belongs to this one button. No other button on any page has it.

## Footer

On the page's dark ground, never straight on the film: the film fades into the ground above it. The logo, the page's
links with the address, and the copyright line. Nothing else: no large wordmark, no columns of links, no social
icons unless the user supplies real accounts.

```html
<footer class="foot">
  <div class="wrap foot-in">
    <a class="brand" href="#top"><span>kleinefy</span></a>
    <nav class="foot-links" aria-label="Footer">
      <a href="#work">Work</a><a href="#approach">Approach</a><a href="#capabilities">Capabilities</a><a href="mailto:hello@kleinefy.com">hello@kleinefy.com</a>
    </nav>
    <p class="foot-copy">&copy; 2026 Kleinefy Inc.</p>
  </div>
</footer>
```

## Reveals

How things arrive. These are classes on the elements above, not components of their own; the timings are in
`motion.md`.

| Class or attribute | On | What it does |
|---|---|---|
| `blur-words` | The opening headline | Words come out of the blur on load |
| `blur-words-scroll` | The call headline | The same, when scrolled into view |
| `title-card` | Every section title | Words come out of the blur while their tracking closes in |
| `rv` | Paragraphs and blocks under a title | Blur to sharp with a rise, staggered in the order they appear within one parent |
| `credit` | Rows of the list | A wipe from the left, each a beat after the one above |
| `data-par=".06"` | A section head | Drifts a little slower than the page |

The script splits the words of a headline into spans and puts the full text in `aria-label`, so write plain text
inside these headings, with no markup. Do not put `rv` on an element that has a hover transition of its own (a
button, a panel): wrap it. Everything on a page that is not the film, the navigation or a headline arrives by `rv`,
so a page never shows a block popping in unannounced.
