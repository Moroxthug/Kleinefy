# Identity (locked)

This is the Kleinefy brand identity: the logo, the colours, the type, the spacing, the surfaces and the film. It is
locked. Every value a Kleinefy page may use is in this file, and every one of them is a custom property or a rule in
the stylesheet of record, `draft/style.css`. Do not pick a value that is not here. If a page seems to need one, read
"When something is missing" in SKILL.md before doing anything else.

The identity sheet, `draft/brand/index.html`, shows all of this running. Open it when in doubt about how a piece looks.

## Logo

The logo is the word `kleinefy`, in lower case, in Geist at weight 600 with letter-spacing -0.04em, in `--text`. There
is no mark beside it, no tagline under it and no other lockup. In the navigation it is 18px, in the footer 16px. It is
never set in another face, colour, case or weight, never given a gradient, and never used as a large decoration at the
foot of a page.

```html
<a class="brand" href="#top" aria-label="Kleinefy, back to top"><span>kleinefy</span></a>
```

## Colour

The page is near-black and white. The film behind it brings the colour (indigo and periwinkle), and one accent is
used sparingly. There is no orange, amber or coral anywhere, and no second accent. The identity is dark only: there is
no light mode, and `color-scheme` is `dark`.

| Token | Value | Use |
|---|---|---|
| `--bg` | `#050506` | The page ground, the footer, the ground under the film, the centre of an unlit step |
| `--text` | `#f4f4f6` | Headings, primary text, the light button's fill |
| `--sub` | `#b4b8c2` | Paragraphs and secondary lines that sit over the film or on glass |
| `--mute` | `#9a9ea8` | Navigation links, the footer, captions under a product |
| `--dim` | `#62666f` | What the reader has not reached yet: an unlit step, an inactive name |
| `--ink` | `#08090c` | Text on the light button and in a selection |
| `--accent` | `#a8b4ff` | The one accent, periwinkle |
| `--accent-rgb` | `168,180,255` | The same accent for use with an alpha: `rgba(var(--accent-rgb),.14)` |
| `--accent-hi` | `#cfd6ff` | The lighter step beside the accent in the light that passes down list titles |

Where the accent appears, and nowhere else: the focus ring and the selection; the drawn line, lit nodes and comet of
the steps; the underline of the open choice in the chooser; the light that circles the call's main button and the
glow under it; the light that passes down list titles; the words of the statement as they light; the pointer's soft
glow on the page and on glass (at 10 to 11 percent); the underline of a product link on hover. A new use of the accent
is a change to the identity.

Paragraphs over the film use `--sub`, not `--mute`: the film can be bright behind them. `--mute` is for small text on
the navigation pill, the footer's dark ground and captions. Pure white `#fff` appears only as the light button's hover
and inside lights (the comet's head, the cue).

### Hairlines

Structure is drawn with hairlines of white at low alpha, one pixel wide. There are five, each with one job.

| Token | Value | Use |
|---|---|---|
| `--line-0` | white at 6% | A seam between two sections (`.sec-line`) |
| `--line` | white at 8% | Between the rows of a list, the footer's top edge |
| `--line-2` | white at 14% | An edge: the ghost button, the unlit line of the steps, the reel's progress bar |
| `--glass-edge` | white at 16% | The edge of a glass panel |
| `--line-3` | white at 22% | An edge under the pointer, the ring of an unlit node, a product link's underline |

## Type

One family: Geist, from Google Fonts, with the system face as fallback (`--font`). No second family, no serif, no
monospace for labels. Weights: 600 for headings and the logo, 500 for buttons and terms, 400 for reading. Headings use
`text-wrap: balance`, paragraphs `text-wrap: pretty`. Tracking tightens as size grows. Sentence case everywhere; no
uppercase labels.

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@300..700&display=swap">
```

The scale is fixed. New text takes one of these roles; there is no size between them.

| Role | Size | Line | Tracking | Weight | Where it is set |
|---|---|---|---|---|---|
| Opening headline | `clamp(44px,7vw,100px)` | .98 | -.055em | 600 | `.hero h1` |
| Call headline | `clamp(44px,7vw,96px)` | 1 | -.055em | 600 | `.contact h2` |
| Statement | `clamp(32px,4.8vw,64px)` | 1.1 | -.045em | 600 | `.scrub` |
| Section title | `clamp(34px,4.6vw,60px)` | 1.04 | -.045em | 600 | `h2` |
| Choice | `clamp(28px,3vw,42px)` | 1.05 | -.045em | 600 | `.who-t` |
| Lead | `clamp(20px,1.9vw,26px)` | 1.2 | -.03em | 600 | `.lead` |
| Product name | `clamp(22px,2vw,28px)` | inherited | -.035em | 600 | `.reel-cap h3` |
| Heading | 22px | inherited | -.03em | 600 | `h3` |
| Opening and call paragraph | `clamp(17px,1.5vw,20px)`, call to 19px | 1.55, call 1.6 | body | 400 | `.hero-sub`, `.contact-in>p` |
| Body | 17px | 1.6 | -.011em | 400 | `body` |
| Term | 16px | inherited | -.02em | 500 | `.rows dt` |
| Secondary | 15.5px | 1.6 | body | 400 | `.steps p`, `.cap-list p`, `.who-s` (line 1.5) |
| Detail | 15px | 1.55 | body | 400 | `.rows dd`, `.reel-cap p` |
| Button | 15px, small 14px, large 16px | inherited | -.01em | 500 | `.btn`, `.btn-sm`, `.btn-lg` |
| Navigation link | 14.5px | inherited | body | 400 | `.nav-links a` |
| Small | 14px | inherited | body | 400 | `.foot-links a`, `.foot-copy`, `.reel-link` |
| Name in an index | 13.5px, 12.5px at 560px and below | inherited | body | 400 | `.reel-names button` |

Measures: the opening headline holds to 13ch, the call headline to 14ch, the statement to 22ch, a lead to 24ch, the
line beside a section title to 46ch (40ch beside a list), the opening paragraph to 58ch and the call's to 54ch.

## Space and layout

The column is `.wrap`: at most 1240px wide, with a gutter of 20px that becomes 40px from 900px up, and safe-area
insets respected. A section is `.sec`: its vertical padding is `--sec`, `clamp(96px,12vw,160px)`. The statement and
the call stand in more air, `clamp(120px,16vw,220px)` and `clamp(120px,15vw,200px)`; the opening is a full viewport
tall. A section title sits `clamp(40px,5vw,64px)` above its content.

Layouts split the column in two with hairlines and space, never with cards: a title and its line at 7 to 5, a sticky
head and a list at 5 to 7, a term and its detail at 4 to 7 or 4 to 8, the chooser's statements and panel at 44 to 56.
Everything stacks into one column below its breakpoint.

| Breakpoint | What changes |
|---|---|
| 560px | Rows inside a panel go from stacked to term beside detail; index names grow |
| 700px | List rows go from stacked to title beside text |
| 720px and below, or no hover | The navigation is the small pill that the scroll opens and closes |
| 900px | Gutter 40px; the steps go from a vertical line to a horizontal one |
| 1000px | Section heads and the list go to two columns; the reel pins; with hover, the chooser opens panels beside the statements |

Pages work from 320px wide with no horizontal scroll.

### Radii

| Token | Value | Use |
|---|---|---|
| `--r-xs` | 8px | The focus ring |
| `--r-sm` | 10px | The small button, the skip link |
| `--r-md` | 12px | The button |
| `--r-lg` | 14px | The large button |
| `--r-xl` | 22px | A glass panel |
| `--r-pill` | 999px | The navigation pill, its links and its button |

The laptop's own corners belong to its drawing and are not tokens.

## Surfaces

There are four, and no others.

| Surface | What it is |
|---|---|
| The film | One fixed canvas behind the whole page. Content sits straight on it. |
| Glass panel | `.glass`: a dark gradient at 30 to 26 percent, a blur of 22px at saturation 1.25 that never changes, an edge of `--glass-edge`, a highlight along the top, radius `--r-xl`, a soft shadow below, and a periwinkle light that follows the pointer |
| Glass pill | The navigation's own glass: `rgba(16,17,22,.62)`, blur 22px at saturation 1.5, an inset ring of white at 10% |
| Dark ground | The footer: `rgba(5,5,6,.86)`, with the film fading into it above |

There are no solid cards, no tinted boxes, no bordered tiles and no second glass recipe. Content is grouped by space
and hairlines. Depth comes from the film, from glass and from the laptop's drawn shadow, not from drop shadows on
flat boxes: on a dark page a drop shadow reads as a smudge, so a raised surface is marked by its edge and a highlight.
A glass surface never animates its blur or its size; it arrives by transform and opacity.

## The film

The film is part of the identity: a continuous camera flight over a sea of volumetric clouds, from night under the
Moon where the page opens to the Sun over the cloud horizon where it ends. CLAUDE.md describes it and names the saved
versions. A page takes it by including the film markup and the script of record (see `components.md`), and steers it
by giving each section a scene with `data-scene`. The scroll is the throttle; each scene sets the camera's height,
pitch, hour and exposure, and the film blends between the scenes nearest the middle of the screen.

| `data-scene` | Hour | What it shows | On the homepage |
|---|---|---|---|
| `0` | 0, night's start | High over the deck, the Moon low on the right | Opening |
| `1` | .18 | Night, the Moon lower | Statement |
| `2` | .4 | Low over the clouds as the Moon sets | Work and reel |
| `6` | .54 | The deep of the night, camera low and looking up | Chooser |
| `3` | .66 | The first light gathering | Approach |
| `4` | .76 | Before sunrise | Capabilities |
| `5` | 1, morning | High again, the Sun over the cloud horizon | Call |

A page opens on scene `0` and closes on scene `5`, and its sections in between take the scenes in the order of the
table, so the night always runs forward. Several sections may share a scene. Do not add, retune or reorder scenes, and
do not change the renderer, unless the user asks for a change to the film.

## Voice

Copy follows `copy.md`. Three things are fixed: the main action is always named "Book a call"; the address is
`hello@kleinefy.com`; and a page never mentions a city, a time zone or a local time.
