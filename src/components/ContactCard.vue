<script setup>
import { computed } from 'vue'
import { store, whatsappLink } from '../config'
const logo = `${import.meta.env.BASE_URL}brand/logo.webp`

const pretty = (n) => '+' + n.replace(/^(\d{3})(\d{3})(\d{3})(\d+)$/, '$1 $2 $3 $4')

const channels = computed(() => [
  { k: 'WhatsApp', v: pretty(store.whatsapp), href: whatsappLink(`Hello ${store.name}!`), icon: 'M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z' },
  store.instagram && { k: 'Instagram', v: '@' + store.instagram, href: `https://instagram.com/${store.instagram}`, icon: 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm5.5-1.5h.01' },
  store.tiktok && { k: 'TikTok', v: '@' + store.tiktok, href: `https://www.tiktok.com/@${store.tiktok}`, icon: 'M14 3v11.5a3.5 3.5 0 1 1-3-3.46M14 3c.5 2.6 2.4 4.4 5 4.6' },
  store.email && { k: 'Email', v: store.email, href: `mailto:${store.email}`, icon: 'M3 6h18v12H3z M3 6l9 7 9-7' },
  store.phone && { k: 'Call', v: store.phone, href: `tel:${store.phone.replace(/\s/g, '')}`, icon: 'M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z' },
].filter(Boolean))
</script>

<template>
  <section id="contact" class="room contact" v-reveal aria-labelledby="contact-title">
    <div class="desk grain" aria-hidden="true" />
    <div class="wrap">
      <header>
        <p class="eyebrow">Stay close</p>
        <h2 id="contact-title">Contact &amp; Social Media</h2>
        <p class="lead">Questions about a piece, sizing or gifting? We’re a message away.</p>
      </header>

      <div class="cards">
        <div class="biz front">
          <img class="lockup" :src="logo" alt="Viora Luxury Hub Ltd · Luxury Redefined by Grace" loading="lazy" />
        </div>

        <div class="biz back">
          <p class="script hi">Say hello</p>
          <ul>
            <li v-for="c in channels" :key="c.k">
              <a :href="c.href" target="_blank" rel="noopener">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="c.icon" /></svg>
                <span class="k">{{ c.k }}</span>
                <span class="v">{{ c.v }}</span>
              </a>
            </li>
          </ul>
          <p class="foot">Orders by WhatsApp · Prices in Naira (₦)</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.contact { display: grid; place-items: center; }
.desk {
  position: absolute; inset: 0; z-index: -1;
  background:
    radial-gradient(50% 45% at 50% 55%, rgba(255, 196, 120, .18), transparent 70%),
    repeating-linear-gradient(178deg, rgba(0,0,0,.18) 0 2px, transparent 2px 9px, rgba(255,255,255,.02) 9px 11px, transparent 11px 19px),
    linear-gradient(#2a1a10, #170e08);
}
.wrap { width: min(1100px, 92vw); padding: 12svh 0 8svh; display: grid; gap: 5svh; justify-items: center; text-align: center; }
.eyebrow { color: var(--gold); margin: 0; }
h2 { font-family: var(--serif); font-weight: 400; font-size: clamp(2.2rem, 5vw, 3.6rem); margin: .3rem 0 .4rem; line-height: 1.05; }
.lead { margin: 0; color: var(--ivory-dim); }

.cards { position: relative; display: flex; gap: clamp(18px, 4vw, 50px); flex-wrap: wrap; justify-content: center; perspective: 1200px; }
.biz {
  width: min(400px, 86vw); aspect-ratio: 1.75; padding: 26px 30px; border-radius: 6px;
  box-shadow: 0 30px 50px -20px rgba(0,0,0,.9), 0 2px 0 rgba(255,255,255,.06) inset;
  transition: transform .8s var(--ease), opacity .8s;
  opacity: 0;
}
.front {
  display: grid; place-items: center; padding: 18px;
  background: radial-gradient(120% 100% at 30% 0%, #1d1815, #070605);
  border: 1px solid rgba(207,174,103,.3);
  transform: rotate(-6deg) translateY(30px);
}
.back {
  display: flex; flex-direction: column; justify-content: center;
  background: linear-gradient(150deg, #fbf6ec, #eee3cc); color: #20170f;
  transform: rotate(5deg) translateY(30px);
}
.contact.is-in .front { opacity: 1; transform: rotate(-4deg); }
.contact.is-in .back { opacity: 1; transform: rotate(3deg); transition-delay: .15s; }
.biz:hover { transform: rotate(0) translateY(-6px) !important; }

.lockup { width: auto; height: 100%; max-height: 190px; object-fit: contain; }
.name { margin: 6px 0 0; font-family: var(--serif); font-size: 2.2rem; letter-spacing: .2em; line-height: 1; background: var(--gold-metal); -webkit-background-clip: text; background-clip: text; color: transparent; }
.lux { margin: 4px 0 0; font-family: var(--serif); font-size: .7rem; letter-spacing: .5em; color: var(--ivory-dim); }
.tag { margin: 10px 0 0; color: var(--gold); font-size: 1.3rem; }

.hi { margin: 0 0 8px; font-size: 1.7rem; line-height: 1; color: #8a6626; text-align: left; }
.back ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
.back a { display: grid; grid-template-columns: 22px 90px 1fr; align-items: center; gap: 10px; padding: 7px 4px; text-decoration: none; text-align: left; border-bottom: 1px solid rgba(138,102,38,.18); }
.back a:hover .v { color: #8a6626; }
.back svg { width: 18px; height: 18px; fill: none; stroke: #8a6626; stroke-width: 1.5; stroke-linejoin: round; stroke-linecap: round; }
.k { font-size: .64rem; letter-spacing: .18em; text-transform: uppercase; color: rgba(32,23,15,.6); }
.v { font-family: var(--serif); font-size: 1.1rem; font-weight: 600; transition: color .3s; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.foot { margin: 14px 0 0; font-size: .66rem; letter-spacing: .14em; text-transform: uppercase; color: rgba(32,23,15,.5); }
@media (max-width: 700px) {
  .wrap { width: auto; margin: 0 var(--gutter); padding: calc(var(--header) + 40px) 0 var(--fab-space); gap: 40px; }
  .lead { line-height: 1.7; }
  .cards { gap: 28px; }
  .biz { width: 100%; padding: 24px; }
}
@media (max-width: 480px) { .biz { aspect-ratio: auto; min-height: 210px; } .back a { grid-template-columns: 20px 74px 1fr; } }
</style>
