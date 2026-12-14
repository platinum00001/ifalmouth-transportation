# iFalmouth Transportation

Affordable door-to-door rides between known destinations in and around Falmouth, MA, priced up to 25% below the standard Town of Falmouth taxi meter. Forked in structure and polish from capeislandcafe.com (video banner, sticky header, sectioned layout, chat bubble, one-file Square link map), restyled with its own transport brand.

- **Live:** https://platinum00001.github.io/ifalmouth-transportation/
- **Stack:** static HTML/CSS/JS on GitHub Pages, no build step.
- **Backend:** Supabase project `james-sites`, tables `public.ifal_ride_requests` and `public.ifal_org_requests` (RLS on; the public can only INSERT; read them in the Supabase dashboard Table Editor).

## Change things
| What | Where |
|---|---|
| Phone, text number, hours (PLACEHOLDERS) | `assets/config.js` |
| Square payment link(s) | `assets/config.js` → `payUrl`, `routePayLinks` |
| Stops, routes, prices | `assets/data.js` (generated; prices = Falmouth meter x 0.75 rounded up to $0.25). Ride cards in `index.html` are static copies of the same data. |
| Chatbot answers | `assets/chat.js` (rule-based, no API key) |
| Hero video | `assets/hero/` (hero-desktop.mp4/.webm 1280x720, hero-mobile.mp4 720x540, posters) |

## Swap the background video
1. Export a muted 6–10 s seamless loop, 1280x720 MP4 (H.264), under ~5 MB. Optional: a WebM copy and a 4:3 mobile crop (720x540).
2. Replace `assets/hero/hero-desktop.mp4` (and `.webm`, `hero-mobile.mp4`), keeping the same file names. Update `poster-*.jpg` with a still from the video.
3. Commit and push; GitHub Pages updates in about a minute.

## Image credits
All photos and the hero video were AI-generated for this site (no stock licences needed). Logo: original SVG.
