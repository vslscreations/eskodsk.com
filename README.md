# eskodsk.com

Static website for EskoDSK. Plain HTML, CSS and JavaScript — no build step, no dependencies.
Hosted on GitHub Pages from the `main` branch (custom domain in `CNAME`).

## Structure

| Path | Page |
| --- | --- |
| `index.html` | Home |
| `software/index.html` | Software (product list — add future products as another `product-card`) |
| `software/medical-courier/index.html` | EskoDSK Medical Courier Smart Portal |
| `about/index.html` | About |
| `contact/index.html` | Request a Demo |
| `404.html` | Not found |
| `book-demo.html`, `pricing.html` | Redirects for old links |
| `assets/site.css`, `assets/site.js`, `assets/icons.svg` | Shared styles, behaviour and icons |
| `images/product/` | Real product screens, taken from the promotional video |
| `images/og/` | Social sharing images (1200×630) |

The header and footer are repeated in every page. If you change them, change them in every page.

## Interactive demos

The **Try an Interactive Demo** buttons and the footer's **Interactive demos** link go to `https://demo.eskodsk.com/`
(the demo center) and `https://demo.eskodsk.com/medical-courier/` (the Northstar demo). The demos are hosted by
Cloudflare Pages, not here: they're built from the private portal repository (`demo/build-center.mjs`). The
subdomain needs one DNS record at Wix, `demo` CNAME to the Cloudflare Pages address. This site's hosting, its
`CNAME` file and the email records don't change.

Publish this branch only after demo.eskodsk.com answers, so the buttons never lead to a missing page.

## Preview locally

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

Then open http://localhost:8765/. Pages use root-relative links, so open the site from the server, not as files.

## Demo request form

The form posts to the existing Formspree endpoint `https://formspree.io/f/meeyvenl` (no keys in the page).
It shows "received" only when Formspree confirms it accepted the message; otherwise it offers a pre-filled email
to hello@eskodsk.com. Check in the Formspree dashboard that this form's recipient is hello@eskodsk.com.

## Publish

Merge the work branch into `main` and push. GitHub Pages rebuilds eskodsk.com within a few minutes.

```bash
git switch main
git merge --ff-only rebrand/software-company
git push origin main
```

## Recovery

The site before the rebrand is tagged `checkpoint/pre-rebrand-2026-12-14` (also branch `backup/pre-rebrand-2026-12-14`).
To restore it on the live site:

```bash
git switch main
git revert --no-edit checkpoint/pre-rebrand-2026-12-14..main
git push origin main
```
