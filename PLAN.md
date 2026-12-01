# 17-Day Holiday Advent Calendar — Plan

## Context
Rob wants an interactive, festive and inclusive holiday advent calendar for e-commerce. It runs for 17 days, **Dec 2 – Dec 18, 2026**. A new product door unlocks at **12:01 AM US Eastern** each day. Clicking an open door shows the product, and a "Shop now" button goes straight to its Shopify product page. Doors from past days stay open and shoppable. Rob reaches it from the menu of their WordPress site.

**Timing warning:** today is Dec 1, so Door 1 unlocks in under 24 hours. The site has to be live tonight with at least Day 1's product filled in. Later products can be added any time before their unlock day.

## Recommendation: GitHub + Netlify, linked from WordPress
| Option | Verdict |
|---|---|
| **GitHub repo → Netlify, on `advent.yourdomain.com`** | **Use this.** It's free, publishes automatically when a file changes, has no WordPress theme or plugin conflicts, and adds a small server check so people can't see future products early. |
| One HTML file pasted into a WordPress page | Fallback only. Themes, page builders and caching plugins often break custom JS and full-screen layouts. Every product is also visible in the page source. |
| Netlify site embedded in a WP page (iframe) | Optional extra if Rob also wants it inside a WP page. It works alongside the subdomain. |

**How it connects:**
```
Shopper → WordPress menu item "Advent Calendar"
        → advent.yourdomain.com  (Netlify, DNS CNAME → <site>.netlify.app)
        → page asks /api/doors → Netlify Function checks the Eastern time and returns only the unlocked products
        → shopper opens a door → "Shop now" → Shopify product URL (+ UTM tags) in a new tab
```

## Schematic: project files
New folder: `~/Desktop/Rob's Claude Folder/2026 Advent Calendar/` (git repo, pushed to GitHub)
- `index.html` — page structure: header, countdown, 17-door grid, product modal, footer
- `styles.css` — winter theme, door flip animation, responsive grid (works at phone width)
- `js/app.js` — fetches doors, builds the grid, handles locked/open/today states, modal, countdown, remembers opened doors in localStorage
- `js/snow.js` — light canvas snowfall in the background (fewer flakes on mobile; turned off for "reduced motion" users)
- `data/products.json` — **the only file Rob edits**: 17 entries with `day`, `title`, `blurb`, `price`, `image`, `shopifyUrl`
- `netlify/functions/doors.js` — reads products.json, works out the current date in `America/New_York`, unlocks a day at 00:01 ET, and returns full details only for unlocked days (locked days return just the number)
- `netlify.toml` — functions folder, `/api/doors` redirect, cache headers (short cache so doors flip on time)
- `README.md` — plain-English steps to swap products, preview and redeploy

### Implementation notes (decided)
- Static files go in `public/` (Netlify publish dir). `data/products.json` sits **outside** `public/` so future products can't be read directly.
- `products.json` shape: `{ storeName, campaign: "advent2026", startDate: "2026-12-02", unlockTime: "00:01", utcOffsetHours: -5, signupUrl, products: [ {day, title, blurb, price, image, shopifyUrl} x17 ] }`. December is always EST (UTC-5), so Day N unlocks at `Date.UTC(2026, 11, 1+N, 5, 1)`.
- The function is a classic CommonJS Netlify function (`exports.handler`) that does `require("../../data/products.json")`. The bundler inlines the JSON. `netlify.toml` sets `publish = "public"` and redirects `/api/doors` → `/.netlify/functions/doors` (200). The response uses `Cache-Control: no-store`.
- The API returns `{ now, preview, storeName, signupUrl, totalDays, startsAt, nextUnlock, doors[] }`. The client stores `skew = now - Date.now()` so the countdown follows server time, and it refetches when the countdown hits zero or the tab becomes visible again.
- Preview works only when the `PREVIEW_KEY` env var is set and `?key=` matches it. `preview` accepts `2026-12-10` or `2026-12-02T00:01`, read as ET.
- `scripts/dev.js` is a zero-dependency Node server. It serves `public/` and routes `/api/doors` to the handler, so the Netlify CLI isn't needed for local testing (`PREVIEW_KEY=dev node scripts/dev.js`). Node v24 is installed; the Netlify CLI is not.
- Doors are `<button>`s with a wrapped-gift front (rotates open on a left hinge) over an inside panel showing the product image. States: locked / ready (glow + pulse) / opened. The modal is a `<dialog>`. Deep links use `#day-N`. Build elements with DOM methods (textContent), not innerHTML.
- Placeholder products use an empty `image` and a built-in SVG gift fallback.

## Interactive and engagement features
- **Door opening:** a 3D flip with a sparkle burst when a door opens for the first time. Today's door glows and gently pulses.
- **Locked doors:** they wiggle and show "Opens in 14h 22m". A live countdown to the next door sits in the header.
- **Progress:** "You've opened 5 of 17" (stored in the visitor's browser). Opened doors show the product thumbnail.
- **Product modal:** image, name, short blurb, price, a big **Shop now** button (new tab, UTM-tagged as `utm_source=advent&utm_campaign=advent2026&utm_content=dayN`) and a **Share** button (native share sheet or copy link).
- **Come back tomorrow:** optional "Get a reminder" link to Rob's existing email signup, if they have one.
- **Testing only:** the URL `?preview=YYYY-MM-DD&key=<secret>` lets Rob see any day early.

## Inclusive winter design
- Palette: midnight navy, frosted silver/white, warm gold, with soft evergreen and berry-red accents.
- Motifs: snowflakes, stars, twinkling string lights, evergreen sprigs, wrapped-gift doors, warm candle-glow highlights. No symbols from any single religion or holiday.
- Copy: "Happy Holidays", "Season's Greetings", "17 Days of Winter Wonder".
- Fonts: a festive display font for headings (e.g. Mountains of Christmas or Playfair) and a clean sans for body text, from Google Fonts.
- Accessibility: doors are real buttons with keyboard focus, readable contrast and alt text on images.

## Build and launch steps
1. **Tonight (Dec 1):** build the site and test it locally with `netlify dev`, previewing several dates.
2. **Rob:** create a free GitHub account and a free Netlify account. I'll create the repo and push the code once Rob is logged into `gh`. Then connect the repo in Netlify (Add new site → Import from GitHub).
3. **Rob, at the domain registrar or DNS host:** add a CNAME `advent` → `<site>.netlify.app`, then add the custom domain in Netlify (it sets up HTTPS on its own).
4. **Rob, in WordPress:** Appearance → Menus → Custom Link → URL `https://advent.yourdomain.com`, label "Advent Calendar".
5. **Products:** fill in Day 1 before midnight ET tonight; the other days can follow later. Editing `products.json` on GitHub publishes the change in about a minute.
6. **Fallback if DNS isn't ready by midnight:** link the WordPress menu to the `<site>.netlify.app` URL and switch it once DNS works.

## What I need from Rob
- 17 products in order (or Day 1 now): name, Shopify product URL, image URL (copy it from Shopify), price, and a one-line blurb. I can also pull these from Shopify through the connector if the store is connected.
- The domain name, plus brand colors/logo (optional).
- An email signup link (optional).

## Verification
- Use `netlify dev` locally to preview Dec 1 (all locked, countdown shown), Dec 2 00:00 ET (still locked), Dec 2 00:01 ET (Door 1 open), Dec 10 (1–9 open) and Dec 19 (all 17 open, "thanks" banner).
- Confirm that `/api/doors` does not return future product details.
- Click every Shop now link and confirm it reaches the correct Shopify page with UTM tags.
- Check phone width (375px), keyboard use, reduced-motion mode, light/dark rendering, and Safari/Chrome.
- After deploying, load the live URL and check it from the WordPress menu link.
