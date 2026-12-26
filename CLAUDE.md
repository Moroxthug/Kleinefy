# Kleinefy — rules for anyone (human or Claude) working on this repository

These hold for this project and for every Kleinefy project.

Never use emojis. Anywhere: pages, copy, commits, replies.

Never add status labels or badges of the "Status: live", "Now live", "New", "Beta", "AI-powered" kind. If something is live,
the link proves it. Say what a product does, not what state a marketing page claims it is in.

No checklists or bullet lists in replies or on pages unless the user asks for one, or you ask first and they say yes.
Write in prose. A table is fine for data.

No eyebrow labels, grid backgrounds, gradient glows, "numbered pillars", italic-serif accent words, stock stat bands, or
other agency-template furniture. The style is colour-led and playful: each product's section is a full-bleed field in
that product's own colour (Alimun lime, quoteAI violet, prevAI teal, ProntoCurriculum cobalt), stacked like sheets with
rounded tops, with rounded cards and pill buttons on a warm off-white page. Motion responds to the reader (hover, scroll
into view, scroll position, pointer), plus one short entrance sequence for the opening screen on load, under about 1.5
seconds; hovers may lift and tilt with a gentle overshoot. Everything pauses off screen and respects reduced motion.

Type is the system face (-apple-system, SF Pro, then Segoe/Roboto), 17px body, chunky 800 headings with tight tracking.
Palette: graphite ink #15171c, off-white #f6f6f3, mirrored dark mode, and the four product colours sampled from the live
products, which may also colour the hero cards, the services cards and the call band. No orange, no amber, no coral.

No invented numbers, testimonials, clients, team members or dates. If a fact is unknown, leave it out and say so in the
reply. Real product facts come from the live products.

Hand-written HTML, CSS and JavaScript. No frameworks, no UI kits, no effect libraries. The one exception is Three.js for
WebGL scenes, kept at a pinned version in assets/vendor/three with its licence, loaded only on pages with a scene, and
always with a plain HTML fallback for reduced motion or no WebGL. When borrowing a pattern from
another library, re-implement it in our tokens and keep the author's licence notice.
