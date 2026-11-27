# Viora dashboard setup (Sanity + Cloudinary)

**Dashboard: https://viora-luxury.vercel.app/admin** — Viora's own dashboard, one password, made for her phone.
It's part of the website (`admin/`, `src/admin/`) and saves through small server functions in `api/`,
which hold the Sanity token and Cloudinary secret so they never reach the browser.

Vercel → Settings → Environment Variables needs:
| Name | Value |
|---|---|
| `ADMIN_PASSWORD` | the password she types to log in |
| `SESSION_SECRET` | any long random text (e.g. `openssl rand -hex 32`) |
| `SANITY_WRITE_TOKEN` | Sanity token with **Editor** role |
| `CLOUDINARY_URL` | `cloudinary://API_KEY:API_SECRET@dxvpoebb0` |
| `VITE_SANITY_PROJECT_ID` / `VITE_SANITY_DATASET` | `6egp4zqy` / `production` |

Locally `npm run dev` runs the dashboard at http://localhost:5173/admin/ using the same names from `.env`.
Changing `ADMIN_PASSWORD` (or `SESSION_SECRET`, which also logs everyone out) takes effect after a redeploy.

Sanity Studio (`studio/`) is kept as a developer backup: `npm run studio` → http://localhost:3333/admin,
or `cd studio && npm run deploy` → https://viora.sanity.studio

The dashboard is **Sanity Studio** (in `/studio`). Photos are stored on **Cloudinary**.
The website reads everything live, so edits appear on the next page load with no redeploy needed.

## 1. Create the accounts (free tiers are enough)
1. **Cloudinary**: sign up at cloudinary.com. On the dashboard home, note the **Cloud name**, **API Key** and **API Secret**.
2. **Sanity**: sign up at sanity.io/manage → **Create project** → name it "Viora Luxury", dataset `production`, **public**.
   Note the **Project ID**.

## 2. Configure
```
cp .env.example .env               # fill in VITE_SANITY_PROJECT_ID, CLOUDINARY_URL, SANITY_PROJECT_ID
cp studio/.env.example studio/.env # fill in SANITY_STUDIO_PROJECT_ID
```
In **sanity.io/manage → your project → API**:
- **CORS origins** → add `http://localhost:5173`, `http://localhost:3333` and the live site URL (e.g. `https://viora-luxury.vercel.app`). Don't tick "Allow credentials" for the website.
- **Tokens** → add a token with **Editor** rights → put it in `.env` as `SANITY_WRITE_TOKEN` (only needed for step 3).

## 3. Move the current catalogue in (once)
```
npm run migrate -- --dry-run   # preview
npm run migrate                # uploads 54 photos to Cloudinary + creates categories, products, shop details
```
Re-running is safe (no duplicates), but it **overwrites** dashboard edits to those items, so only run it at the start.

## 4. Open / publish the dashboard
```
cd studio && npm install
npm run dev        # http://localhost:3333/admin
npm run deploy     # optional second copy at https://viora.sanity.studio (the main one is /admin)
```
The first time you open a photo field, the Cloudinary plugin asks for the **Cloud name** and **API Key** (stored securely in Sanity, not in code).
Invite the owner in sanity.io/manage → **Members** (role: Editor) so she can log in with her own email.
For /admin to log in, the site's URL must be a CORS origin **with credentials allowed** (already set for viora-luxury.vercel.app).
If you add a custom domain later, add it the same way: `cd studio && npx sanity cors add https://yourdomain.com --credentials`.

## 5. Connect the live site
In **Vercel → Project → Settings → Environment Variables** add:
- `VITE_SANITY_PROJECT_ID` = your project id
- `VITE_SANITY_DATASET` = `production`

Then redeploy once. From now on, dashboard edits show on the site automatically.

## What she can do in the dashboard
- **Products**: name, code, price (empty = "Price on request"), description, what's in the set, photos (drag to reorder; the first is the cover), close-up photo, which display cases it's in, Sold out, Hide.
- **Categories**: create new display cases, rename, write the intro, pick the wall colour, set the order, hide.
- **Shop details**: WhatsApp number, Instagram/TikTok/email/phone, and the shop-window, welcome and closing photos.

Changes appear only after pressing **Publish** in the dashboard.
