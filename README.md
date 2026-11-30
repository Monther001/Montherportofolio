# Monther Abuhajir: portfolio

Personal portfolio site. Plain HTML, CSS and JavaScript with no frameworks and no build step, ready for GitHub Pages.

Live (once Pages is on): https://monther001.github.io/Montherportofolio/

## Files

```
index.html      page content, including the two network diagrams (inline SVG)
style.css       all styles
script.js       enhancements: animated hero network, diagram zoom/pan/inspector,
                smart-lock log replay, mobile menu, copy email. The page reads fine without it
.nojekyll       tells GitHub Pages to serve the files as-is
assets/
  photo.jpg                    portrait
  Monther_Abuhajir_CV.pdf      CV served by the Download CV button
  og-image.jpg                 link preview image for LinkedIn, WhatsApp, etc.
  sites/                       walkthrough captures of the three live websites (desktop + phone, WebP)
  favicon.svg, favicon-32.png, apple-touch-icon.png
  fonts/                       Archivo + JetBrains Mono, self-hosted (SIL Open Font License)
```

## Updating

- **CV:** to update it, replace `assets/Monther_Abuhajir_CV.pdf` keeping the exact file name, then commit and push.
- **Photo:** replace `assets/photo.jpg` (square works best, e.g. 720×720). If the file is missing, the site shows a marked placeholder.
- **Different Pages address:** if the site ends up at a URL other than the one above, update the `canonical`, `og:url`, `og:image` and `twitter:image` URLs near the top of `index.html`.

## Network diagrams

The two diagrams in Projects were generated from the original Packet Tracer files
(`Testing_monther.pkt` for the GBM design, `Schooldesign.pkt` for the school design):
device positions, cables, zones and canvas notes are taken from the files. No passwords
or secrets from the device configs are shown. If you change a design, ask for the
diagram to be regenerated rather than editing the SVG by hand.

## Website walkthroughs

The previews of hakeemglass.com, hakeemdecor.com and pullnpushwll.com are full-page captures of the
live sites. They stop before each site's contact section and one personal name is blurred, so no
personal names or phone numbers appear. If a site changes, ask for the captures to be retaken.

The Bill-to-Excel walkthrough is an animated diagram of the workflow (photo, extract, Excel,
calculations), labelled on the page as an illustration rather than the real app. Swap it for real
screenshots once they are available.

## Interactive extras

- **Terminal:** the `>_ Terminal` button (or the backtick key, or Ctrl/Cmd+K) opens an interactive résumé.
  Commands: `help`, `whoami`, `about`, `skills`, `projects`, `experience`, `certs`, `education`, `contact`,
  `cv`, `scan`, `ls`, `cd <section>`, `clear`, `exit`. The text lives in `script.js` (search for "Interactive terminal").
- **Career traceroute:** the route in About lists real milestones only; update it when something new happens.

## Security notes

- Strict Content-Security-Policy: only files from this site can load. The one inline script is allowed by its SHA-256 hash.
  That inline line also makes the page always open at the top. If you edit it, regenerate the hash
  or the mobile menu falls back to the no-JS layout.
- No cookies, analytics, trackers or third-party requests.
- External links use `rel="noopener noreferrer"`.

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000
