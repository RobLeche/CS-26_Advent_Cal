# CS-26 Advent Calendar: 17 Days of Winter Caring

A festive, inclusive holiday advent calendar. From **Dec 2 to Dec 18, 2026**, a new door unlocks every day at **12:01 AM US Eastern**. Shoppers open a door, see the product, and click **Shop now** to go straight to it on Shopify. Past doors stay open and shoppable.

Future products stay hidden: the page asks a small Netlify function which doors are open, and that function only sends details for doors whose time has come.

---

## Updating products (the only file you edit)

Open **`data/products.json`**. Each day looks like this:

```json
{
  "day": 1,
  "title": "Cozy Cable-Knit Throw",
  "blurb": "Our softest blanket, now in winter white.",
  "price": "$48.00",
  "image": "https://cdn.shopify.com/s/files/.../throw.jpg",
  "shopifyUrl": "https://yourstore.com/products/cozy-cable-knit-throw"
}
```

- **title / blurb / price**: what shoppers see. Write the price exactly how you want it shown.
- **image**: in Shopify admin, open the product, click the image, and copy its image address (right-click → *Copy image address*). Square images look best. If you leave it blank, a gift icon shows instead.
- **shopifyUrl**: the product page link. Tracking tags are added automatically, so in Shopify → Analytics you'll see sales with `utm_source=advent`.

At the top of the file you can also set:
- `storeName`: shown in the footer ("Happy Holidays from …")
- `signupUrl`: your email signup link. If set, a "get a daily reminder" link appears.

**Easiest way to edit:** on GitHub, open `data/products.json`, click the ✏️ pencil, make your changes, then click **Commit changes**. Netlify republishes in about a minute. Keep the commas and quotes exactly as they are. A missing comma will break the page (Netlify will show the deploy as failed, and the previous version stays live).

You can add products any time before their door opens.

---

## Going live (one-time setup)

1. **Netlify:** log in at netlify.com → **Add new site → Import an existing project → GitHub** → pick `CS-26_Advent_Cal`. Leave the build settings as they are (they come from `netlify.toml`) and click **Deploy**. You'll get a free address like `something.netlify.app`.
2. **Preview key (for testing):** in Netlify → Site configuration → **Environment variables**, add `PREVIEW_KEY` with any secret word. Then redeploy (Deploys → Trigger deploy).
3. **Your domain:** in Netlify → Domain management → **Add a domain** → `advent.yourdomain.com`. Then, wherever your domain's DNS is managed, add a **CNAME** record: name `advent`, value `something.netlify.app`. HTTPS turns on automatically once DNS connects (usually minutes, sometimes a few hours).
4. **WordPress menu:** Appearance → Menus → **Custom Links** → URL `https://advent.yourdomain.com`, Link Text "Advent Calendar" → Add to Menu → Save.
   *If DNS isn't ready yet, use the `.netlify.app` address for now and swap it later.*

---

## Previewing any day

Add this to the end of the address (use your own `PREVIEW_KEY` word):

```
?preview=2026-12-10&key=YOURWORD
?preview=2026-12-02T00:01&key=YOURWORD
```

The page then acts as if it's that date/time Eastern. Without the right key it's ignored, so shoppers can't use it to peek.

### Running it on this computer

```bash
node scripts/dev.js
```

Then open http://localhost:8888. On this computer the preview word is `dev`, e.g. `http://localhost:8888/?preview=2026-12-10&key=dev`.

---

## What's in here

| Path | What it does |
|---|---|
| `data/products.json` | The 17 products and settings (**edit this**) |
| `netlify/functions/doors.js` | Works out which doors are open (Eastern time) and only sends those products |
| `public/index.html` | The page |
| `public/styles.css` | Winter theme, gift-box doors, phone layout |
| `public/js/app.js` | Doors, countdown, product window, sharing, progress |
| `public/js/snow.js` | Background snowfall (off for visitors who prefer reduced motion) |
| `netlify.toml` | Netlify settings |
| `scripts/dev.js` | Local preview server |
| `PLAN.md` | The original plan |
