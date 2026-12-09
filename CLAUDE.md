# Kleinefy — rules for anyone (human or Claude) working on this repository

These hold for this project and for every Kleinefy project.

Never use emojis. Anywhere: pages, copy, commits, replies.

Never add status labels or badges of the "Status: live", "Now live", "New", "Beta", "AI-powered" kind. If something is live,
the link proves it. Say what a product does, not what state a marketing page claims it is in.

No checklists or bullet lists in replies or on pages unless the user asks for one, or you ask first and they say yes.
Write in prose. A table is fine for data.

No eyebrow labels, grid backgrounds, gradient glows, "numbered pillars", italic-serif accent words, stock stat bands, or
other agency-template furniture. The reference for taste is poulo.site and its component library: system type, one grey
scale, one brand accent. Motion responds to the reader (hover, scroll into view, scroll position, pointer), plus one short
entrance sequence for the opening screen on load, under about 1.5 seconds. Everything pauses off screen and respects
reduced motion.

Type is the system face (-apple-system, SF Pro, then Segoe/Roboto), 16px/24px body, letter-spacing -0.02em, 600 for
headings. Palette: graphite ink #15171c and near-white, one grey scale, warm hairlines, mirrored dark mode. No orange. The
accent is the ink itself (near-white on dark, graphite on light), and it may fill whole bands. Colour comes from the
products: a product's own colours, sampled from the live product, may colour that product's own sections and nothing
else.

No invented numbers, testimonials, clients, team members or dates. If a fact is unknown, leave it out and say so in the
reply. Real product facts come from the live products.

Hand-written HTML, CSS and JavaScript. No frameworks, no UI kits, no effect libraries. The one exception is Three.js for
WebGL scenes, kept at a pinned version in assets/vendor/three with its licence, loaded only on pages with a scene, and
always with a plain HTML fallback for reduced motion or no WebGL. When borrowing a pattern from
another library, re-implement it in our tokens and keep the author's licence notice.
