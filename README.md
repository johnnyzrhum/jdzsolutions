# JDZ Solutions landing page

Static website for JDZ Solutions (HTML, CSS and JavaScript, no build step), published with GitHub Pages.

## Files

- `index.html` — page structure and copy
- `styles.css` — responsive layout and visual design
- `script.js` — mobile navigation, reveal animations and current year
- `CNAME` — custom domain for GitHub Pages
- `assets/jdz-solutions-logo.png` — supplied JDZ Solutions logo
- `assets/tron-globe.svg` — original Tron-inspired globe illustration
- `assets/circuit-bg.svg` — circuit background graphic
- `assets/favicon.svg` — browser icon

## Publish with GitHub Pages

1. Create a public GitHub repository, such as `jdzsolutions`.
2. Upload all files and folders from this package to the repository root.
3. In GitHub, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Choose `main` and `/ (root)`, then save.
6. GitHub will publish the site.

## Domain

The `CNAME` file contains `www.jdzsolutions.co`, so the site is served at `https://www.jdzsolutions.co`. The apex `jdzsolutions.co` redirects to `www`. DNS is at Porkbun; use the values shown in the repository's **Settings → Pages** if they change.

## Contact forms

All forms post to the live Formspree endpoint `https://formspree.io/f/xpqvvvor` (homepage, `demo-assessment.html`, `beta.html`, `agencies.html` and `hello/index.html`). `form-ajax.js` submits them in the background and either opens `thank-you.html` or, on `/hello`, shows the thank-you in place. Formspree's spam filter can catch real messages: check its Spam tab.

## Campaign page

`/hello` (`hello/index.html`) is the postcard campaign page: noindex, not in the sitemap, not linked from the site. `?ref=<agency>` is carried into the form. `/hello/agencies` and any `agencies.html?ref=...` link redirect to `/hello/` with the ref kept.

## Edit text

All visible text is in `index.html`. The colors are defined near the top of `styles.css` under `:root`.
