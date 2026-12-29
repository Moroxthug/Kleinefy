# Archived versions of the draft homepage

Each folder is the homepage as it stood at one commit, self-contained (its own index.html, style.css and app.js), and
opens from its folder as it is. To return to one, copy its three files back into draft/ and change the asset paths
from ../../../ to ../ .

cloud-flight/ is commit 908ae1b: the first live, physically lit volumetric cloud flight, rendered in WebGL behind the
whole page.

cloud-flight-2/ is commit adf9595: the same flight with a weather map, billows, multiple scattering, a speed blur and
sharpening.

The current draft/index.html replaced both with a new renderer, a flight over a moonlit cloud sea. Its first build
(commit 3e39205) traced a quarter of the rays each frame at a resolution tied to the screen and was too heavy on real
hardware; the build after it traces every ray at a resolution it measures the device for, keeps the clouds fixed
while the page scrolls, and flies a path the towers stay clear of. The first build is in the history at that commit.
draft/real/index.html switches to filmed footage with data-sky="real" on the html element.
