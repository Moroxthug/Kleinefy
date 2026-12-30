# Sources and licences

This skill is Kleinefy's own text, built around CLAUDE.md. It contains material adapted from the works listed below. Each
reference file names its source at the top and says what was changed. Keep this file with any copy of the skill.

| Used in | Work | Author | Licence |
|---|---|---|---|
| `references/slop-audit.md` | unslop, "Signs of slop" (https://github.com/heydamir/unslop) | Damir Sokolovsky (@heydamir) | CC BY 4.0, https://creativecommons.org/licenses/by/4.0/ |
| `references/states-and-surfaces.md`, `references/honesty.md` | dembrandt-skills: button-states, surface-separation, status-colors-and-errors, authentic-product-representation (https://github.com/dembrandt/dembrandt-skills) | Dembrandt | MIT |
| `references/copy.md` | design-taste: taste-ux-copy (https://github.com/madebymustafa/design-taste) | Mustafa | MIT |
| `references/copy.md`, SKILL.md "How to work" | frontend-design (https://github.com/anthropics/skills) | Anthropic, PBC | Apache-2.0 |
| `references/identity.md`, surfaces on a dark page | Hallmark, dark-mode reference (https://github.com/Nutlope/hallmark) | Hallmark contributors | MIT |
| `references/accessibility.md` | agent-skills: accessibility checklist (https://github.com/addyosmani/agent-skills) | Addy Osmani | MIT |
| `references/motion.md` | skill: animate, choreograph, STANDARDS, RECIPES (https://github.com/emilkowalski/skill) | Emil Kowalski | MIT |
| `references/motion.md` | Impeccable: animate, craft-floor, typeset (https://github.com/pbakaus/impeccable) | Paul Bakaus and contributors | Apache-2.0 |
| `references/motion.md` | skills: awwwards engine, motion, patterns (https://github.com/juliobsz/skills) | Julio (juliobsz) | MIT |
| `references/motion.md` | MotionSites skill text: craft, scroll, type-and-text-motion, depth-and-interaction (https://github.com/Motionsites-AI/claude-skill) | MotionSites | MIT (skill text only; their media is not used) |
| `references/motion.md` | auteur: scroll-cinema (https://github.com/agiwhitelist/auteur) | agiwhitelist | MIT |
| `references/motion.md` | genjutsu: css-native (https://github.com/AThevon/genjutsu) | Adrien Thevon | MIT |
| `references/motion.md` | oil-motion: runtime and pattern notes (https://github.com/oil-oil/oil-motion) | Lin Zhihuang | MIT |
| `references/motion.md` | gsap-skills: ScrollTrigger notes, rebuilt without GSAP (https://github.com/greensock/gsap-skills) | GreenSock | MIT |

Three.js (https://threejs.org), Copyright 2010-2024 three.js authors, MIT, is kept unmodified at
`assets/vendor/three` with its own LICENSE file.

The film in `draft/app.js` (the live cloud flight) is written from scratch and copies no code, with two exceptions
named below. It follows published techniques: the cloud modelling (a Perlin-Worley shape volume, a weather map, detail
erosion, blending each frame with the reprojected last one) from Andrew Schneider's talks on the
clouds of Horizon Zero Dawn and Nubis (Guerrilla Games, SIGGRAPH 2015 and 2017); the energy-conserving scattering
integration from Sebastien Hillaire (Frostbite, SIGGRAPH 2016); the octave approximation of multiple scattering from
Wrenninge, Kulla and Lundqvist (SIGGRAPH 2013); interleaved gradient noise from Jorge Jimenez (SIGGRAPH 2014); and the
tone curve from Krzysztof Narkowicz's fit of the ACES filmic curve. Showing every frame by redrawing the last
finished cloud picture for the camera's current position is the idea of asynchronous reprojection from virtual
reality (John Carmack's asynchronous timewarp, Oculus, 2013), applied here with the picture's depth. The Moon's face
is NASA's Lunar Reconnaissance Orbiter map (Scientific Visualization Studio, CGI Moon Kit; not copyrighted, credited in
`assets/sky/NOTICE.md`). The shafts in the Sun's glare, summed from the cloud picture along the line from each pixel to
the Sun, follow Kenny Mitchell's "Volumetric Light Scattering as a Post-Process" (GPU Gems 3, 2007). The two exceptions: the hash is "Hash without
Sine" by Dave Hoskins, MIT; and the history filter is the Catmull-Rom texture sampling published by Matt Pettineo
(TheRealMJP), MIT, cut to five taps as Jorge Jimenez described (SIGGRAPH 2016).

`references/motion.md` also takes one idea, frame-rate-independent following, from motion-web by feitangyuan, which is
CC BY-NC 4.0. No text or code from it is copied, only the published formula. The glide in `draft/app.js`, scrolling that
eases toward a target the wheel moves, is the idea of Lenis by darkroom.engineering (MIT,
https://github.com/darkroomengineering/lenis); it is written from scratch and no code from it is copied.

The CC BY 4.0 work was adapted, and the changes are listed at the top of the file that uses it. The Apache-2.0 material
(Anthropic frontend-design, Impeccable) was paraphrased and modified. The full licence is at https://www.apache.org/licenses/LICENSE-2.0.

## MIT licence text

The MIT-licensed works above are used under the following terms, each with its own copyright line:
Copyright (c) 2026 Dembrandt; Copyright (c) 2026 Mustafa; Copyright (c) 2026 Hallmark contributors;
Copyright (c) 2025 Addy Osmani; Copyright (c) 2026 Emil Kowalski; Copyright (c) 2026 Julio (juliobsz);
Copyright (c) 2026 MotionSites; Copyright (c) 2026 agiwhitelist; Copyright (c) 2026 Adrien Thevon;
Copyright (c) 2026 Lin Zhihuang; Copyright (c) 2026 GreenSock; Copyright (c) 2014 David Hoskins;
Copyright (c) Matt Pettineo.

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
documentation files (the "Software"), to deal in the Software without restriction, including without limitation the
rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit
persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the
Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE
WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
