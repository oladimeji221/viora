import { reactive } from 'vue'

// ─────────────────────────────────────────────────────────────
//  STORE DETAILS
//  When the Sanity dashboard is connected, these are overwritten by
//  "Shop details" in the dashboard. The values here are the fallback.
// ─────────────────────────────────────────────────────────────
export const store = reactive({
  name: 'Viora Luxury',
  tagline: 'Luxury Redefined by Grace',
  legalName: 'Viora Luxury Hub Ltd',

  // WhatsApp number in international format, digits only (no +, no spaces).
  // e.g. 0803 123 4567  ->  2348031234567
  whatsapp: '2349059495195',

  // Leave any channel as '' to hide it on the site.
  instagram: '', // e.g. 'vioraluxury'  (handle only, no @)
  tiktok: '',    // e.g. 'vioraluxury'
  email: '',     // e.g. 'hello@vioraluxury.com'
  phone: '',     // e.g. '+234 803 123 4567' (for calls)

  // shop-front, welcome and closing photos (local id or Cloudinary asset)
  photos: {
    windowLeft: '3383cd92',
    windowRight: '3caf6eaf',
    welcomePhoto: 'img_9134',
    closingPhoto: '841b42da',
  },
})

export const currency = (n) =>
  n == null ? null : '₦' + Number(n).toLocaleString('en-NG')

export function whatsappLink(message) {
  return `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(message)}`
}

/**
 * URL for a photo.
 *  - a string is a local photo id from /public/photos
 *  - an object is a Cloudinary asset from the dashboard; it's resized,
 *    converted to WebP/AVIF and compressed automatically by Cloudinary
 */
export function photo(img, size = 'sm') {
  if (img && typeof img === 'object') {
    const url = img.secure_url || img.url || ''
    const t = size === 'sm' ? 'f_auto,q_auto,c_limit,w_640' : 'f_auto,q_auto,c_limit,w_1400'
    return url.replace('/upload/', `/upload/${t}/`)
  }
  return `${import.meta.env.BASE_URL}photos/${img}${size === 'sm' ? '-sm' : ''}.webp`
}

/** stable key for a photo in lists */
export const photoKey = (img) => (img && typeof img === 'object' ? img.public_id || img.secure_url : img)
