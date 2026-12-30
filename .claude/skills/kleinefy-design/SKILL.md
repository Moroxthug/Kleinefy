---
name: kleinefy-design
description: The locked Kleinefy brand identity and house design rules - tokens, type, components, motion, navigation and copy. Use before building, restyling or reviewing any page, section, component, copy or motion in a Kleinefy project, and when the user asks for a design review or a cleanup of something that looks generated. Never guess a colour, size, component or animation for Kleinefy - read this first.
---

# Kleinefy design

This skill holds the Kleinefy brand identity and makes CLAUDE.md usable while building. CLAUDE.md wins over
everything here, and the user's own words in the current request win over both. Some reference files were adapted
from published skills, with their authors' licences kept in NOTICE.md.

## The identity is locked

The user locked the identity as it stands on the homepage: the style, the tokens, the components and the motion.
From here on nothing about how a Kleinefy page looks or moves is decided fresh. It is looked up.

| What | Where it is written | The code of record |
|---|---|---|
| Logo, colours, type scale, spacing, radii, surfaces, film scenes | `references/identity.md` | The `tokens` and `base` sections of `style.css` |
| Every component, with its exact markup | `references/components.md` | One section each in `style.css`, one block each in `app.js` |
| Every movement, with its timing | `references/motion.md` | The same two files |
| The navigation | `references/navigation.md` | The `navigation (locked)` section of `style.css` |
| All of it, running | | `brand/index.html`, the identity sheet |
| How the pieces make a page | | `index.html`, the homepage |

`style.css`, `app.js` and `index.html` are at the root of the Kleinefy repository, and the sheet is in `brand/`.

The rules of the lock:

A page links the stylesheet of record and the script of record whole and writes its markup from `components.md`. The
script does nothing on a page that lacks a component, so any page can load it. A page has no stylesheet of its own
and no `style` attribute that sets a colour, a size, a radius or a timing. (The identity sheet's small layout block,
which sets out specimens, is the one exception and no page borrows it.)

A value comes from a token. If a rule needs a colour, a line, a radius or a curve, it uses the custom property from
`identity.md`. A raw hex, a new grey, a new alpha, a new radius or a new duration is not allowed in a page.

A component is used as it is: same markup, same classes, same behaviour. Changing what one looks like or how it
moves is a change to the identity.

### When something is missing

First build it from what exists. Most needs are a section head with one existing component under it, or content set
in a glass panel with a lead line and rows.

If that truly cannot carry it, do not improvise and do not quietly add a variant. Stop and tell the user, in two or
three sentences: what is needed, why no existing piece carries it, and what you would add, described in terms of the
existing tokens and movements. Add it only when the user says yes. Then, in the same commit: write it as its own
section in `style.css` (and a guarded block in `app.js` if it needs behaviour), add it to
`components.md` with its markup and rules, add any new value to `identity.md` or `motion.md`, and show it on the
identity sheet.

The same goes for a change to anything locked: the user asks for it, and the code, the reference file and the sheet
change together, so they never disagree. When they do disagree, the code of record is what was approved; fix the
file that drifted and say so.

## What a Kleinefy page is

Precise and dark, in the manner of the best product companies: a near-black ground, hairline structure, generous
space, white type in Geist, one quiet periwinkle accent, and one film behind the whole page, a camera flight over a
sea of clouds from night to morning. Content sits straight on the film or on glass. Kleinefy is a standalone brand:
its pages never borrow the look, colours or layout of the products it built, which appear only as screenshots inside
Kleinefy's own laptop frame.

A page reads top to bottom as one shot: the opening, a few sections that each say one thing with one component, and
the call. Make one element the memorable thing on a page and keep everything around it disciplined. Before calling a
page finished, take one thing away.

## What never appears

The banned list lives in CLAUDE.md. In practice it covers anything that would look the same on any agency template:

| Category | Banned |
|---|---|
| Icons and labels | Emoji, used anywhere. Status badges such as "New", "Beta", "Live", "Soon" or "AI-powered". Eyebrow labels above headings. Uppercase tracked-out labels. Tag pills. |
| Headlines | One word in a headline set in italic serif, another colour or a gradient. Gradient text as a colour treatment. |
| Backgrounds | Anything behind the page other than the film and its pointer glow: gradient washes, aurora, blurred blobs, grids. |
| Surfaces | Solid cards, tinted boxes, bordered tiles, a second glass recipe. Drop shadows on flat boxes. |
| Sections | "01 / 02 / 03" numbered pillars. Stock stat bands. Logo walls. Testimonials. Star rows. Feature cards with icons. A product screenshot shown twice. |
| Colour | Orange, amber, coral. A second accent. A product's own colours on a Kleinefy page. A light mode. |
| Copy | Hype words: seamless, supercharge, unlock, leverage, streamline, robust, cutting-edge, revolutionize. Exclamation marks. A city, a time zone or a local time. |

Before you add a structural device such as a border, a label or a divider, check that it tells the reader something
about the content. If it only decorates, leave it out.

## Facts

Never invent numbers, testimonials, clients, team members or dates. "Plausible" mock data is not allowed. Use real
copy from the live product or leave the slot out and tell the user in the reply what is missing. Product visuals are
the product: sharp screenshots of the real thing, with its real labels. Never put a "soon" label on something that
already ships. See `references/honesty.md`.

## Motion

Motion leads the page but stays elegant: long, soft and led by the scroll. `references/motion.md` is the whole
vocabulary with its numbers: one entrance on load, title cards, reveals, credits, the scroll-led pieces, the pointer,
and the short list of things allowed to loop. A page uses those and adds none. It moves by transform, opacity and
blur. Everything rests in its final state under reduced motion and without script.

Before adding any movement to a page, find it in `motion.md`. If it is not there, it is not part of the identity.

## Code

Write HTML, CSS and JavaScript by hand, with no framework, UI kit, Tailwind, CDN script or build step. No effect
library; Three.js is the one exception CLAUDE.md allows, for a WebGL scene that needs it. Use semantic elements, so a
`<button>` handles actions and an `<a>` handles navigation. Keep CSS specificity flat. In the stylesheet of record,
a component's rules stay together in its own section, values come from tokens, and no rule is left behind that
nothing uses: a leftover is something a later page might copy by mistake.

## How to work

Start with a short plan before you write code. Say what the page is for and who reads it, which components from the
catalogue carry each section and which scene each section takes, what the one memorable thing is, and where the real
content comes from. Then compare the plan with this file and with `references/slop-audit.md`. If any part of it is
the default you would produce for any similar page, change that part and say why.

Build to a floor without announcing it. The page works at 320px with no horizontal scroll. Keyboard focus is visible.
Reduced motion is respected. Text is legible over the brightest part of the film behind it. Empty, loading and error
states exist where there is anything to load. `references/accessibility.md` and
`references/states-and-surfaces.md` hold the details.

Write copy by `references/copy.md`.

Check before handing over. Render the page at desktop and phone width and look at it, with the pointer on the things
that respond to it. After any edit to the stylesheet or script of record, check that the homepage and the identity
sheet still look and behave as before: the safest proof is to compare the computed styles of every element before
and after, in several widths and states. Go through `references/slop-audit.md` group by group, fix what it finds,
then report in prose what you changed and anything you could not check, such as a real phone or a real GPU.

## References

| File | Use it for |
|---|---|
| `references/identity.md` | The logo, every colour, the type scale, spacing, radii, surfaces and the film's scenes. |
| `references/components.md` | The catalogue: every component with its markup, hooks and rules, and the page frame. |
| `references/motion.md` | Every movement and its timing. |
| `references/navigation.md` | The locked navigation: markup, styles, script and timing. |
| `references/copy.md` | Interface writing: actions, headlines, errors and empty states. |
| `references/slop-audit.md` | Signs that a page looks generated, each with its fix. This is the review pass. |
| `references/states-and-surfaces.md` | Interactive states, focus, surface separation and status colours. |
| `references/honesty.md` | Real content, real product visuals and staging honestly. |
| `references/accessibility.md` | The WCAG 2.2 AA floor and the manual checks. |
| `NOTICE.md` | Sources and licences. Keep it with any copy of this skill. |
