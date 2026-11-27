<script setup>
import { store, whatsappLink, photo } from '../config'
const year = new Date().getFullYear()
</script>

<template>
  <section id="closing" class="room closing" v-reveal aria-labelledby="closing-title">
    <img class="bg" :src="photo(store.photos.closingPhoto, 'lg')" alt="" aria-hidden="true" loading="lazy" />
    <div class="shade" aria-hidden="true" />
    <div class="content">
      <p class="script lux">Luxury</p>
      <h2 id="closing-title"><span class="small">redefined by</span><span class="metal">GRACE</span></h2>
      <p class="lead">Found your next favourite piece? Send us a message and we’ll take care of the rest.</p>
      <div class="ctas">
        <a class="btn gold" :href="whatsappLink(`Hello ${store.name}, I found something I love!`)" target="_blank" rel="noopener">Order on WhatsApp</a>
        <a class="btn" href="#directory">Browse again</a>
      </div>
    </div>
    <footer>
      <span>© {{ year }} {{ store.legalName }}</span>
      <span>Prices shown in Nigerian Naira (₦) · Please confirm availability before payment</span>
    </footer>
  </section>
</template>

<style scoped>
.closing { display: grid; place-items: center; text-align: center; background: #060504; }
.bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 60%; z-index: -2; opacity: .55; transform: scale(1.12); transition: transform 6s var(--ease), opacity 2s; }
.closing.is-in .bg { transform: scale(1); }
.shade { position: absolute; inset: 0; z-index: -1; background: radial-gradient(60% 55% at 50% 50%, rgba(6,5,4,.55), rgba(6,5,4,.95) 80%), linear-gradient(transparent 60%, #060504); }
.content { padding: 12svh 6vw 14svh; }
.lux { margin: 0; font-size: clamp(3.4rem, 10vw, 7rem); line-height: .9; color: var(--gold); }
h2 { margin: 0; display: grid; font-family: var(--serif); font-weight: 400; line-height: .9; }
.small { font-size: clamp(1.1rem, 2.4vw, 1.6rem); font-style: italic; color: var(--lilac); letter-spacing: .06em; }
.metal { font-size: clamp(4rem, 14vw, 10rem); letter-spacing: .06em; }
.lead { max-width: 30em; margin: 1.4rem auto 2rem; color: var(--ivory-dim); }
.ctas { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
footer {
  position: absolute; left: 0; right: 0; bottom: 0; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 6px 20px;
  padding: 18px clamp(16px, 4vw, 40px) max(18px, env(safe-area-inset-bottom)); border-top: 1px solid rgba(207,174,103,.15);
  font-size: .68rem; letter-spacing: .1em; color: rgba(244,236,220,.45);
}
@media (min-width: 701px) { footer { padding-right: 170px; } }
@media (max-width: 700px) {
  .content { padding: calc(var(--header) + 40px) var(--gutter) 200px; }
  .small { margin-top: .9rem; }
  .lead { line-height: 1.7; }
  .ctas { flex-direction: column; align-items: stretch; max-width: 320px; margin: 0 auto; gap: 14px; }
  footer { flex-direction: column; align-items: center; text-align: center; gap: 8px; padding: 22px var(--gutter) var(--fab-space); line-height: 1.6; }
}
</style>
