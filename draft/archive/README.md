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
That second build (commit 44391d1) still drew the film only as fast as the clouds could be traced, so on a slower
device the whole film stepped. The build after it traces the clouds into a picture of their own, over several frames
where needed, and redraws that picture for the camera on every frame, so the camera stays smooth whatever the clouds
cost. That third build (commit 6b3753f) had soft lumps under a milky sky and a flat disc with a lens streak for a
light; the build after it keeps the same machinery and changes the look: rounded heaps with shadows and dark gaps, a
dark sky, the real Moon, and a wider lens on upright screens. That fourth build (commit 36b827d) still read as
separate smooth blobs over empty gaps; the build after it models the clouds on real footage of cloud tops: one
closed sea, heaps and towers on a bed of cloud, billows carved at two scales, fine steps where a ray meets the
surface, and night exposures per section.
draft/real/index.html switches to filmed footage with data-sky="real" on the html element.
