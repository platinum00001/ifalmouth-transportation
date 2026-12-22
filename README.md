# Cape Island Transport

Affordable rides between known destinations in and around Falmouth, MA, Up to 25% off other transportation services when booked 24 hours in advance. Forked in structure and polish from capeislandcafe.com (video banner, sticky header, sectioned layout, chat bubble, one-file Square link map), restyled with its own transport brand.

- **Live:** https://platinum00001.github.io/ifalmouth-transportation/
- **Stack:** static HTML/CSS/JS on GitHub Pages, no build step.
- **Backend:** Supabase project `james-sites`, tables `public.ifal_ride_requests` and `public.ifal_org_requests` (RLS on; the public can only INSERT; read them in the Supabase dashboard Table Editor).

## Policies (updated Dec 19, 2026)
- Brand: Cape Island Transport, with the navy/white wave crest logo (img/logo.svg).
- Rides are by reservation only, booked at least 24 hours in advance. No operating hours are listed.
- $10 minimum fare per ride, for listed rides and for the fare estimator (standard and 25% transportation-insecurity discount). The $10 fare is per ride, not per person, and we can take up to two people.
- Drivers can help with bags if needed, but do not provide personal assistance.
- Pricing is by distance only; the site does not mention charges based on time.

## Change things
| What | Where |
|---|---|
| Phone (774) 247-5263, text number, reservation note | `assets/config.js` |
| Logo | replace `img/logo.svg` (or `img/logo.png`) with the new logo; see below |
| Square payment link(s) | `assets/config.js` → `payUrl`, `routePayLinks` |
| Stops, routes, prices | `assets/data.js` (generated; prices = other transportation services estimate x 0.75 rounded up to $0.25, minimum $10). Ride cards in `index.html` are static copies of the same data. |
| Chatbot answers | `assets/chat.js` (rule-based, no API key) |
| Hero video | `assets/hero/` (hero-desktop.mp4/.webm 1280x720, hero-mobile.mp4 720x540, posters) |

## Swap the logo
The logo is a white curling ocean wave crest over two wave lines (lower line sea-teal) on a dark navy rounded square (#13315c to #0b2545, the site's navy palette). To change it, **replace `img/logo.svg` (or `img/logo.png`) with the new logo.**
- Easiest: save the new logo as `img/logo.svg`, overwriting the old one. Every header, footer, chat bubble and the favicon pick it up.
- PNG instead: add `img/logo.png` (square, at least 192x192, transparent background) and set `logoSrc: 'img/logo.png'` in `assets/config.js`.
- Also regenerate `img/apple-touch-icon.png` (180x180) from the new logo.

## Repo name
The brand is now Cape Island Transport. The repo and URL still say `ifalmouth-transportation` so the live link keeps working. The repo can be renamed later (GitHub redirects the repo, but the Pages URL changes, so update links when you do).

## Swap the background video
1. Export a muted 6–10 s seamless loop, 1280x720 MP4 (H.264), under ~5 MB. Optional: a WebM copy and a 4:3 mobile crop (720x540).
2. Replace `assets/hero/hero-desktop.mp4` (and `.webm`, `hero-mobile.mp4`), keeping the same file names. Update `poster-*.jpg` with a still from the video.
3. Commit and push; GitHub Pages updates in about a minute.

## Image credits
All photos and the hero video were AI-generated for this site (no stock licences needed). Logo: original SVG.
