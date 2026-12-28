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
load under about 1.5 seconds, and one film behind the whole page, drawn live in a shader that plays like footage, scrubs forward with the scroll
and swirls around the pointer. Each section has its own realistic scene (light shafts through smoke, ink in water,
liquid chrome, light trails, dust in a beam, a sea of clouds) and neighbouring scenes dissolve into each other;
section titles arrive like title cards and lists wipe in like credits. The navigation is a floating pill. Products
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
