// ─────────────────────────────────────────────────────────────
//  STORE DETAILS — edit these before going live
// ─────────────────────────────────────────────────────────────
export const store = {
  name: 'Viora Luxury',
  tagline: 'Luxury Redefined by Grace',
  legalName: 'Viora Luxury Hub Ltd',

  // WhatsApp number in international format, digits only (no +, no spaces).
  // e.g. 0803 123 4567  ->  2348031234567
  whatsapp: '2348000000000', // TODO: replace with Viora's real number

  // Leave any channel as '' to hide it on the site.
  instagram: '', // e.g. 'vioraluxury'  (handle only, no @)
  tiktok: '',    // e.g. 'vioraluxury'
  email: '',     // e.g. 'hello@vioraluxury.com'
  phone: '',     // e.g. '+234 803 123 4567' (for calls)
}

export const currency = (n) =>
  n == null ? null : '₦' + Number(n).toLocaleString('en-NG')

export function whatsappLink(message) {
  return `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(message)}`
}

export function photo(id, size = 'sm') {
  return `${import.meta.env.BASE_URL}photos/${id}${size === 'sm' ? '-sm' : ''}.webp`
}

if (store.whatsapp === '2348000000000') {
  console.warn('[Viora] Set the real WhatsApp number in src/config.js')
}
