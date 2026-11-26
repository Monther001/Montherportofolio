# Monther Abuhajir: portfolio

Personal portfolio site. Plain HTML, CSS and JavaScript with no frameworks and no build step, ready for GitHub Pages.

Live (once Pages is on): https://monther001.github.io/Montherportofolio/

## Files

```
index.html      page content
style.css       all styles
script.js       small enhancements (mobile menu, active nav, copy email); the page works without it
.nojekyll       tells GitHub Pages to serve the files as-is
assets/
  photo.jpg                    portrait
  Monther_Abuhajir_CV.pdf      PLACEHOLDER, replace with the real CV (same file name)
  og-image.jpg                 link preview image for LinkedIn, WhatsApp, etc.
  favicon.svg, favicon-32.png, apple-touch-icon.png
  fonts/                       Archivo + JetBrains Mono, self-hosted (SIL Open Font License)
```

## Updating

- **CV:** replace `assets/Monther_Abuhajir_CV.pdf` with your CV, keeping the exact file name, then commit and push.
- **Photo:** replace `assets/photo.jpg` (square works best). If the file is missing, the site shows a marked placeholder.
- **Different Pages address:** if the site ends up at a URL other than the one above, update the `canonical`, `og:url`, `og:image` and `twitter:image` URLs near the top of `index.html`.

## Security notes

- Strict Content-Security-Policy: only files from this site can load. The one inline script is allowed by its SHA-256 hash.
  If you edit that inline line in `<head>`, regenerate the hash or the mobile menu falls back to the no-JS layout.
- No cookies, analytics, trackers or third-party requests.
- External links use `rel="noopener noreferrer"`.

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000
