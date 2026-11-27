# Viora Luxury — Boutique Storefront

A scroll-through jewellery boutique built with Vue 3 + Vite. Customers walk in through the shop doors, browse eight display cases, and order on WhatsApp.

## Run it
    npm install
    npm run dev          # http://localhost:5173
    npm run build        # outputs /dist — upload this folder to any web host
                         # (also works at http://localhost/viora/dist/ under XAMPP)

## Dashboard (Sanity + Cloudinary)
Products, prices, photos, categories and contact details are edited in the dashboard at **/admin** (e.g. https://viora-luxury.vercel.app/admin).
See **DASHBOARD.md** for setup. Until it's connected, the site uses the built-in catalogue below.

## Built-in fallback — `src/config.js`
- `whatsapp` — real number, digits only (e.g. 2348031234567)
- `instagram`, `tiktok`, `email`, `phone` — fill in to show them; leave '' to hide

## Products — `src/data/products.js`
- Set `price: 25000` to show a price; `null` shows "Price on request"
- `cases: [...]` decides which display cases a piece appears in (first = its main case)
- Add `sold: true` to show a Sold ribbon

## Adding new photos
1. Drop the photos into `/images`
2. `npm run images`  (needs Python + Pillow: `pip3 install pillow`)
3. Use the printed id (e.g. `img_9233`) in a product's `images` list
