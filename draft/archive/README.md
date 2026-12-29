# Archived versions of the draft homepage

cloud-flight/ is the homepage as it stood at commit 908ae1b: the live, physically lit volumetric cloud flight
rendered in WebGL behind the whole page. It is self-contained (its own index.html, style.css and app.js) and opens
from this folder as it is. To return to it, copy the three files back into draft/ and change the asset paths from
../../../ to ../ .

The current draft/app.js still carries this renderer too: draft/index.html uses it, and draft/real/index.html
switches to filmed footage with data-sky="real" on the html element.
