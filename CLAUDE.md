# Kleinefy — rules for anyone (human or Claude) working on this repository

These hold for this project and for every Kleinefy project.

Never use emojis. Anywhere: pages, copy, commits, replies.

Never add status labels or badges of the "Status: live", "Now live", "New", "Beta", "AI-powered" kind. If something is live,
the link proves it. Say what a product does, not what state a marketing page claims it is in.

No checklists or bullet lists in replies or on pages unless the user asks for one, or you ask first and they say yes.
Write in prose. A table is fine for data.

No eyebrow labels, grid backgrounds, "numbered pillars", italic-serif accent words, stock stat bands, tag pills, or other
agency-template furniture. Kleinefy is a standalone brand: its pages never borrow the look, colours or layout of the
products it built; product screens appear as screenshots inside Kleinefy's own frames. The style is precise and dark, in
the manner of the best product companies: near-black ground, hairline structure, generous space, one quiet accent.
Motion leads the page but stays elegant: long, soft, scroll-led reveals (blur to sharp, rise, draw), a product window
that straightens and holds while the products pass, light that follows the pointer on cards, one short entrance on
load under about 1.5 seconds, and one film behind the whole page: a continuous camera flight over a moonlit sea of clouds under stars and the real Moon (its near side from NASA's Lunar Reconnaissance Orbiter map, with a soft bloom and no lens streak), with
physically lit volumetric clouds (one closed sea, as real cloud tops are: heaps and towers with billows at every scale, standing on a bed of cloud that fills the hollows, cut from baked cloud noise by a weather map, light absorbed and scattered,
shadowed by themselves and by each other, edges glowing toward the light, shadowed cloud in the hollows and never empty gaps or smooth blobs, under a dark sky, never a milky haze, exposed like a night photograph so the words over it stay readable; the clouds are traced into a picture of their own, blended with the
one before it, and on every frame a light pass redraws that picture for where the camera is now, with the sky, the
stars and the light crisp behind it, so the camera moves at the display's full rate whatever the clouds cost; the
picture's size, the number of frames it is traced over and the canvas size are set by timing the device at start,
so the page never waits on the film), raymarched live, where the scroll is the throttle (a hard flick is flown at a top speed and caught up with) and each section sets the camera's height, pitch, light and exposure, so the page plays
as one seamless shot that the pointer turns slightly. On an upright screen the lens widens so the clouds keep their scale, and the film darkens a little behind the words. A footer stands on the page's dark ground, never straight on the film. Scrolling glides with soft inertia on wheel and trackpad;
section titles arrive like title cards and lists wipe in like credits. The navigation is locked for every Kleinefy page and project: the logo alone at the top left (the word kleinefy in lower case, with no mark beside it), growing on hover of
the logo or the top of the page into a centred pill with the links symmetrically centred, and shrinking back to the
logo when the pointer leaves (touch and narrow screens have a small pill with the logo and the call button, which draws back into the logo's place while the page scrolls down and grows out of it again when the scroll turns up or comes to rest). It moves by transform and opacity alone, never by layout or a changing blur, so it cannot lag. Its exact markup,
styles, script and timing are in .claude/skills/kleinefy-design/references/navigation.md; reuse it as it is and change
it only when the user asks for a change to the navigation. Products
are shown on laptops in a reel that slides with the scroll.
Product screenshots appear once on a page, never repeated in a second section. Everything pauses off screen and respects reduced motion.

Type is Geist (Google Fonts) with the system face as fallback, 17px body, 600 headings with tight tracking. Palette:
near-black #050506, white text #f4f4f6, greys from #9a9ea8 down, hairlines at 8 to 22% white, and one accent, periwinkle
#a8b4ff, used sparingly. No orange, amber or coral. Do not mention a city, a time zone or a local time on Kleinefy pages.

No invented numbers, testimonials, clients, team members or dates. If a fact is unknown, leave it out and say so in the
reply. Real product facts come from the live products.

Hand-written HTML, CSS and JavaScript. No frameworks, no UI kits, no effect libraries. The one exception is Three.js for
WebGL scenes, kept at a pinned version in assets/vendor/three with its licence, loaded only on pages with a scene, and
always with a plain HTML fallback for reduced motion or no WebGL. When borrowing a pattern from
another library, re-implement it in our tokens and keep the author's licence notice.

Film versions are kept so any of them can come back. The current homepage (draft/index.html) is the moonlit
cloud sea. The two rendered flights before it are archived whole: draft/archive/cloud-flight/ (commit 908ae1b, the first
physically lit flight) and draft/archive/cloud-flight-2/ (commit adf9595, the same with weather and billows). A filmed alternative
is on draft/real/index.html, switched on by data-sky="real": real footage scrubbed by the scroll and graded to the
palette, either "flight" (the default, a flight low over cloud tops graded day for night) or "dusk" (a timelapse over a
cloud sea from dusk into night), picked with data-sky-clip. The footage and its licences are in assets/sky/. Do not delete a
version without the user asking.
