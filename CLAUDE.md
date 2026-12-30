# Kleinefy — rules for anyone (human or Claude) working on this repository

These hold for this project and for every Kleinefy project.

The identity is locked. The style, the tokens, the components and the motion of the homepage are Kleinefy's brand
identity, and nothing about how a Kleinefy page looks or moves is decided fresh: it is looked up. The written identity
is in .claude/skills/kleinefy-design/ (references/identity.md for the logo, colours, type, spacing, surfaces and the
film's scenes; references/components.md for every component with its exact markup; references/motion.md for every
movement and its timing; references/navigation.md for the navigation). The code of record is style.css and
app.js at the root of the repository, which every Kleinefy page links whole, and brand/index.html shows every piece
running on one sheet. Build pages only from those components and tokens, with no page stylesheet, no raw colour, size, radius or
timing, and no new variant. If something is missing, say what and why and wait for a yes before adding it. When
anything locked changes, the code, its reference file and the sheet change in the same commit.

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
that straightens and holds while the products pass, light that follows the pointer on glass panels, one short entrance on
load under about 1.5 seconds, and one film behind the whole page: a continuous camera flight over a sea of physically lit volumetric clouds
that runs from night to morning, the real Moon low over the clouds where the page opens and the Sun over the cloud horizon
where it ends (light absorbed and scattered, self-shadowed, edges glowing toward the light, which always stands low and ahead
of the camera; the clouds traced into a picture of their own and redrawn for the camera on every frame for a clean, fluid
picture), raymarched live, where the scroll is the throttle and each section sets the camera's height, pitch, hour and
exposure, so the page plays as one seamless shot that the pointer turns slightly. The sunrise stays in the palette: white
light in an indigo and periwinkle sky, dark enough for white text, never orange. A footer stands on the page's dark ground, never straight on the film. Scrolling glides with soft inertia on wheel and trackpad;
section titles arrive like title cards and lists wipe in like credits. The navigation is locked for every Kleinefy page and project: the logo alone at the top left (the word kleinefy in lower case, with no mark beside it), growing on hover of
the logo or the top of the page into a centred pill with the links symmetrically centred, and shrinking back to the
logo when the pointer leaves (touch and narrow screens have a small pill with the logo and the call button, which draws back into the logo's place while the page scrolls down and grows out of it again when the scroll turns up or comes to rest). It moves by transform and opacity alone, never by layout or a changing blur, so it cannot lag. Its exact markup,
styles, script and timing are in .claude/skills/kleinefy-design/references/navigation.md; reuse it as it is and change
it only when the user asks for a change to the navigation. Products
are shown on laptops in a reel that slides with the scroll.
Product screenshots appear once on a page, never repeated in a second section. Everything pauses off screen and respects reduced motion.

Type is Geist (Google Fonts) with the system face as fallback, 17px body, 600 headings with tight tracking. Palette:
near-black #050506, white text #f4f4f6, #b4b8c2 for paragraphs over the film, greys #9a9ea8 and #62666f for quiet and
unreached text, hairlines at 6 to 22% white, and one accent, periwinkle #a8b4ff, used sparingly. The only raised surface
is glass; there are no solid cards and no light mode. No orange, amber or coral. Do not mention a city, a time zone or a local time on Kleinefy pages.

No invented numbers, testimonials, clients, team members or dates. If a fact is unknown, leave it out and say so in the
reply. Real product facts come from the live products.

Hand-written HTML, CSS and JavaScript. No frameworks, no UI kits, no effect libraries. The one exception is Three.js for
WebGL scenes, kept at a pinned version in assets/vendor/three with its licence, loaded only on pages with a scene, and
always with a plain HTML fallback for reduced motion or no WebGL. When borrowing a pattern from
another library, re-implement it in our tokens and keep the author's licence notice.

The homepage is index.html at the root. The pages of the look before the identity are not part of it and nothing is
built from them: work/alimun.html, work/quoteai.html and work/prevai.html with assets/site.css and assets/site.js, which
the homepage no longer links to, and the homepage of that look, which is the index.html of commit 75004f8.

Film versions are kept so any of them can come back. The current homepage (index.html) flies the
night-to-morning cloud flight: the mood of the saved flight (indigo sky, soft luminous clouds, light low on the horizon) on
the renderer first built for the moonlit sea, with the Moon at the start of the page and the Sun at its end, as the user
asked. Three versions are archived whole: draft/archive/cloud-flight/ (commit 908ae1b, the first physically lit cloud
flight, the one the user asked to have saved; the same film with the navigation and footer as they stand now is the page at
commit c91d884), draft/archive/cloud-flight-2/ (commit adf9595, the same with weather and billows) and
draft/archive/moonlit-sea/ (commit b101691, a flight over a moonlit cloud sea under the real Moon, which the user did not
find realistic: grey heaps under a black sky with flat light). A filmed alternative
is on draft/real/index.html, switched on by data-sky="real": real footage scrubbed by the scroll and graded to the
palette, either "flight" (the default, a flight low over cloud tops graded day for night) or "dusk" (a timelapse over a
cloud sea from dusk into night), picked with data-sky-clip. The footage and its licences are in assets/sky/. Do not delete a
version without the user asking.
