# Launch notes

## Pages
`index.html` at the root is the home. It links `style.css` and `app.js`, the stylesheet and script of record of the
Kleinefy identity (CLAUDE.md and `.claude/skills/kleinefy-design/` say what that is). `brand/index.html` is the identity
sheet. It is marked noindex, nothing links to it and it is not served.

`draft/real/index.html` is the filmed alternative of the home and `draft/archive/` holds the earlier versions of the
film. All of them are marked noindex and none is linked from the home.

`work/alimun.html`, `work/quoteai.html` and `work/prevai.html`, with `assets/site.css` and `assets/site.js`, belong to
the look before the identity. The home no longer links to them. The home of that look is the `index.html` of commit
75004f8.

## Hosting
The site is the Vercel project `kleinefy`, linked to this repository. A push to the default branch deploys to
production. `.vercelignore` keeps everything but the home and `assets/` out of the deployment: the identity sheet, the
drafts, the pages under `work/`, the notes in `docs/` and the project rules stay in the repository and are not served.
To serve one of them, take its line out of `.vercelignore`.

## The call
Every "Book a call" on the home leads to the call at the foot of the page. Its main button opens an email to
hello@kleinefy.com with the subject filled in, and the address beside it copies to the clipboard. There is no booking
calendar. To use one, point the main button of `#contact` in `index.html` at the calendar's link.

## Before going live
Point `kleinefy.com` at the Vercel project in the domain's DNS and confirm `hello@kleinefy.com`; the home names
`https://kleinefy.com/` as its canonical address. Still missing: a favicon and an Open Graph image (the identity defines neither yet, so the home names none), `sitemap.xml`
and `robots.txt`, Search Console and a privacy-respecting analytics (Plausible or Umami).

## Product screens
The four screenshots on the laptops are `assets/hero/{alimun,quoteai,prevai,pronto}.webp`, taken from the live
products. Recapture them when a product changes its home page. The clips `assets/{alimun,quoteai,prevai}.mp4` and
`.webm` are used only by the three pages under `work/`.
