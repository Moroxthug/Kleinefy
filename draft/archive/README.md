# Archived versions of the draft homepage

Each folder is the homepage as it stood at one commit, self-contained (its own index.html, style.css and app.js), and
opens from its folder as it is. To return to one, copy its three files back into draft/ and change the asset paths
from ../../../ to ../ .

cloud-flight/ is commit 908ae1b: the first live, physically lit volumetric cloud flight, rendered in WebGL behind the
whole page.

cloud-flight-2/ is commit adf9595: the same flight with a weather map, billows, multiple scattering, a speed blur and
sharpening.

moonlit-sea/ is commit b101691: a different renderer, a flight over a moonlit sea of clouds under stars and the real
Moon, with the clouds traced into a picture of their own and redrawn for the camera on every frame. Its earlier builds
are in the history at commits 3e39205, 44391d1, 6b3753f and 36b827d. It needs assets/sky/moon.webp.

The page at commit c91d884 flies the cloud-flight/ film again (the user asked for the saved version back), with the
navigation, logo and footer as they stood at b101691.

The current draft/index.html is the night-to-morning flight: the cloud-flight/ mood (indigo sky, soft luminous clouds,
light low on the horizon) on the moonlit-sea/ renderer, with a smooth closed deck of cloud and towers beside the flight
path, the real Moon at the start of the page and the Sun over the cloud horizon at its end. It needs
assets/sky/moon.webp.
draft/real/index.html switches to filmed footage with data-sky="real" on the html element.
