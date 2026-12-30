# Motion (locked)

How a Kleinefy page moves, with the numbers. This is the whole vocabulary: a page uses these movements with these
timings and adds none. All of it is hand-written CSS and JavaScript in `draft/style.css` and `draft/app.js`; no GSAP,
Lenis, Framer Motion, Lottie or other effect library is installed. The film is raw WebGL2 and uses no library either.

Motion leads the page but stays elegant: long, soft and led by the scroll. Things come out of the blur, rise a little
and settle. Nothing bounces, overshoots or springs. Sections arrive like title cards, lists wipe in like credits, and
one film runs behind it all.

## Curves

| Token | Value | Use |
|---|---|---|
| `--ease` | `cubic-bezier(.16,1,.3,1)` | Anything that arrives or travels: reveals, the navigation, a panel opening, a hover that moves |
| `--soft` | `cubic-bezier(.4,0,.2,1)` | Colour, borders and plain fades |
| `linear` | | Anything driven directly by the scroll position |

Three movements have a curve of their own and keep it: the letterbox bars opening on load,
`cubic-bezier(.7,0,.2,1)`; the comet on the steps, `cubic-bezier(.45,0,.2,1)`; the light falling through the scroll
cue, `cubic-bezier(.6,0,.3,1)`. Never use ease-in for something arriving.

## What may be animated

`transform`, `opacity` and `filter` (blur, and brightness on a laptop screen). Four further properties move, each in
one place, and nowhere else: `letter-spacing` in a title card, `clip-path` in a credits row, `background-size` for
the hairline that draws in above the list, and `background-position` for the light that passes down list titles.
Never animate width, height, top, left, margin, a box shadow or a `backdrop-filter`. Never write `transition: all`.

## The entrance

One entrance, on the opening screen, on load. Nothing else on a page animates before the reader scrolls.

| Part | Starts | Lasts | Movement |
|---|---|---|---|
| Letterbox bars | .15s | 1.5s | Two black bars, 13vh each, open from the top and bottom edges |
| Headline, word by word | .1s, 55ms apart | 1.1s `--ease` | From opacity 0, blur 14px, 30% lower |
| Paragraph | .55s | 1s `--ease` | From opacity 0, blur 8px, 12px lower |
| Buttons | .7s | 1s `--ease` | The same |
| Scroll cue | 1.4s | 1s `--ease` | Fades in, then light falls through it every 2.4s |

## Arriving on scroll

Each fires once, when the element enters the view, and stays.

| Movement | Class | Timing | From |
|---|---|---|---|
| Title card | `title-card` | Opacity and blur 1.2s, rise 1.3s, tracking 1.6s, all `--ease`; 70ms between words | Opacity 0, blur 16px, tracking .06em, 18% lower |
| Scroll headline | `blur-words-scroll` | Opacity and blur 1s, rise 1.1s `--ease`; 55ms between words | Opacity 0, blur 14px, 30% lower |
| Reveal | `rv` | Opacity and blur 1s, rise 1.2s `--ease`; 90ms apart within one parent, at most five steps | Opacity 0, blur 8px, 28px lower |
| Credits | `credit` | Wipe 1.3s `--ease`, fade 1.1s `--soft`; 110ms after the row above | Clipped from the right, opacity .2 |
| List hairline | on `.cap-list` | 1.6s `--ease` | Drawn from the left as the first row arrives |

A title card triggers when it is 12 percent of the viewport above the bottom edge; a reveal at 10 percent, with 8
percent of it showing.

## Following the scroll

These follow the scroll position itself, once per frame, and hold when the reader stops.

The film: the scroll is the throttle. The camera travels with the page's progress and blends between the scenes
named by the sections nearest the middle of the screen. The pointer turns the camera slightly.

The opening: as it scrolls away the headline block lifts up to 80px and fades out a little before it has left.

The statement: each word starts at opacity .12 and lights in turn as the paragraph moves from 85 percent of the
viewport height to 30 percent, rising .22em and passing through the accent on its way to white.

The reel, from 1000px: the section is one viewport plus 255vh tall and its stage is sticky. Arriving, the laptops
rise 90px and their lids open from 62 degrees closed; the screens come on at the end of the arrival. Then the row
slides one laptop per step of scroll, the ones beside the centre turned up to 24 degrees, set back 220px and dimmed.
Below 1000px it is a row with scroll snap that the reader swipes.

The steps: the line starts to draw when the top of the list is three quarters of the way down the viewport; each step lights when the line
reaches it, its title and text rising 14px out of a 4px blur over 1s, the text .12s after the title.

Depth: a section head with `data-par` drifts by that fraction of its distance from the middle of the screen, so it
moves a little slower than the page. Factors are .05 to .08.

## The pointer

| Movement | Timing |
|---|---|
| Navigation pill opening and closing | In `navigation.md`; .8s `--ease` |
| Highlight gliding between navigation links | .5s `--ease` |
| The page's glow following the pointer | Eases 9 percent of the remaining distance each frame; fades in over .8s |
| Light across a glass panel | Follows the pointer directly; fades in over .6s `--soft` |
| Chooser panel opening | Fade .5s `--soft`, settle .85s `--ease`, from 26px left, 10px low and 97 percent; its rows follow 55ms apart over .9s from 110ms |
| Chooser panel closing | Fade .3s `--soft`, .5s `--ease`; it closes 180ms after the pointer leaves the stage |
| Chooser statement | Shifts 12px right when open; the others fade to .36 over .5s; an accent underline draws in .9s |
| Button | Colour .3s `--soft`; the arrow slides 3px in .4s `--ease`; press scales to .98 |
| List row | Title and text lean 6px in .6s `--ease`; a white underline draws in .8s; text brightens in .4s |
| Laptop screen | The screenshot grows to 1.015 over 1.4s `--ease` |
| Product link | Its arrow moves 2px up and right in .4s; its underline takes the accent in .3s |
| Footer and navigation links | Colour .25s `--soft` |

Hover never scales a block, never lifts it with a shadow, and never moves the hovered element's own edge by more
than the 12px of the chooser.

## Loops

Seven things move without the reader, and no others may: the film; the laptops in the reel floating 7px over 7s, out
of step with each other; the comet on the drawn part of the steps' line every 3.4s; the ring breathing out of a lit
node every 2.8s; the light passing down the list titles every 9s, .55s apart; the light circling the call's main
button every 4s; and the light falling through the scroll cue. A new loop is a change to the identity.

## Scrolling

On a device with a fine pointer and hover, wheel and trackpad scrolling glides: the wheel moves a target and the real
scroll position eases toward it by `1 - exp(-7.5 * dt)` each frame, so it settles softly and feels the same at any
refresh rate. The page keeps its native scroll: keyboard, scrollbar, touch and find-in-page are untouched, and a key
press hands control straight back. Links to a place on the same page glide there. Touch devices scroll natively.

## At rest

The page is complete at rest. Every hidden starting state sits behind `.motion`, which the page sets only when
reduced motion is off, so without script, and under `prefers-reduced-motion: reduce`, every piece stands in its final
state: headlines sharp, the steps' line drawn and every step lit, every chooser panel reachable, the film a still
frame. One rule at the end of the stylesheet removes all animation and transition under reduced motion, pseudo
elements included. The film stops while the tab is hidden.

## Sources

The scroll-lit statement follows Motionsites' `type-and-text-motion`; the sticky stage follows juliobsz's `patterns`
and Motionsites' `scroll`; the curves and the rule against ease-in for arrivals follow Emil Kowalski's `animate` and
`choreograph`; `text-wrap`, tracking and the themed selection and focus ring follow Impeccable's `craft-floor` and
`typeset`; frame-rate-independent easing is the published formula from feitangyuan's motion-web, with no text or code
taken; the glide is the idea of Lenis by darkroom.engineering, written from scratch. NOTICE.md has the licences.
