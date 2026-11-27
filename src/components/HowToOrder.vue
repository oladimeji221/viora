<script setup>
import { ref, computed, watchEffect } from 'vue'
import QRCode from 'qrcode'
import { store, whatsappLink } from '../config'

const link = computed(() => whatsappLink(`Hello ${store.name}, I'd like to place an order.`))
const qr = ref('')
watchEffect(async () => {
  qr.value = await QRCode.toString(link.value, {
    type: 'svg', margin: 0, errorCorrectionLevel: 'M',
    color: { dark: '#1b130aff', light: '#00000000' },
  })
})

const steps = [
  { t: 'Browse the cases', d: 'Walk through the boutique and tap any piece to see it up close. Every piece carries a product code on its tag, like VL-SET-004.' },
  { t: 'Message us on WhatsApp', d: 'Tap Order on WhatsApp, or gather pieces in your viewing tray and send them all in one message. You can also scan the code here.' },
  { t: 'Confirm, then pay', d: 'We’ll confirm availability and the final details with you. Please only make payment once your piece has been confirmed.' },
]
</script>

<template>
  <section id="order" class="room order grain" v-reveal aria-labelledby="order-title">
    <div class="wrap">
      <div class="left">
        <p class="eyebrow">At the counter</p>
        <h2 id="order-title">How to Order</h2>
        <ol class="steps">
          <li v-for="(s, i) in steps" :key="i" :style="{ '--d': i * 150 + 'ms' }">
            <span class="n">{{ i + 1 }}</span>
            <div><h3>{{ s.t }}</h3><p>{{ s.d }}</p></div>
          </li>
        </ol>
        <a class="btn gold" :href="link" target="_blank" rel="noopener">Start an order on WhatsApp</a>
      </div>

      <div class="card">
        <span class="corner tl" /><span class="corner br" />
        <p class="eyebrow">Scan to chat</p>
        <div class="qr" v-html="qr" role="img" aria-label="QR code that opens a WhatsApp chat with Viora Luxury" />
        <p class="script">Viora Luxury</p>
        <p class="small">Point your phone camera at the code</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* marble counter */
.order {
  display: grid; place-items: center; color: #20170f;
  background:
    radial-gradient(60% 40% at 20% 10%, rgba(255,255,255,.7), transparent 70%),
    linear-gradient(115deg, transparent 40%, rgba(150,130,110,.18) 41%, transparent 43%, transparent 60%, rgba(150,130,110,.12) 61.5%, transparent 63%),
    linear-gradient(35deg, transparent 20%, rgba(160,140,120,.14) 21%, transparent 22.5%, transparent 75%, rgba(160,140,120,.16) 76%, transparent 77.5%),
    linear-gradient(160deg, #f4efe7, #e5ddd1 60%, #d9cfc1);
}
.order::after { opacity: .25; }
.wrap { position: relative; z-index: 1; width: min(1100px, 90vw); padding: 12svh 0 8svh; display: grid; grid-template-columns: 1.3fr .9fr; gap: clamp(30px, 6vw, 90px); align-items: center; }
.eyebrow { color: #8a6626; margin: 0; }
h2 { font-family: var(--serif); font-weight: 400; font-size: clamp(2.4rem, 5.5vw, 4rem); margin: .2rem 0 1.4rem; line-height: 1; }
.steps { list-style: none; padding: 0; margin: 0 0 2rem; display: grid; gap: 1.3rem; }
.steps li { display: grid; grid-template-columns: 46px 1fr; gap: 16px; opacity: 0; transform: translateY(14px); transition: all .8s var(--ease) var(--d); }
.order.is-in .steps li { opacity: 1; transform: none; }
.n {
  width: 46px; height: 46px; display: grid; place-items: center; border-radius: 50%;
  font-family: var(--serif); font-size: 1.4rem; color: #8a6626; border: 1px solid rgba(138,102,38,.5); background: rgba(255,255,255,.4);
}
h3 { margin: .3rem 0 .2rem; font-family: var(--serif); font-weight: 600; font-size: 1.35rem; }
.steps p { margin: 0; color: rgba(32,23,15,.72); font-size: .95rem; }
.btn:not(.gold) { color: #20170f; }

.card {
  position: relative; justify-self: center; width: min(340px, 100%); padding: 34px 30px 26px; text-align: center;
  background: linear-gradient(160deg, #fffdf8, #f3ead8);
  box-shadow: 0 1px 0 #fff inset, 0 30px 60px -24px rgba(60,40,20,.45), 0 0 0 1px rgba(138,102,38,.25);
  rotate: 2.5deg; transition: rotate .6s var(--ease);
}
.card:hover { rotate: 0deg; }
.corner { position: absolute; width: 26px; height: 26px; border: 1px solid #b48f48; }
.corner.tl { top: 10px; left: 10px; border-right: 0; border-bottom: 0; }
.corner.br { bottom: 10px; right: 10px; border-left: 0; border-top: 0; }
.qr { width: 100%; aspect-ratio: 1; margin: 16px 0 6px; padding: 12px; border: 1px solid rgba(138,102,38,.25); }
.qr :deep(svg) { width: 100%; height: 100%; display: block; }
.card .script { margin: 6px 0 0; font-size: 1.9rem; color: #8a6626; }
.small { margin: 0; font-size: .75rem; color: rgba(32,23,15,.6); }

@media (max-width: 820px) {
  .wrap { grid-template-columns: 1fr; width: auto; margin: 0 var(--gutter); padding: calc(var(--header) + 40px) 0 var(--fab-space); gap: 56px; }
  h2 { margin-bottom: 2rem; }
  .steps { gap: 1.9rem; margin-bottom: 2.4rem; }
  .steps li { grid-template-columns: 40px 1fr; gap: 16px; }
  .n { width: 40px; height: 40px; font-size: 1.2rem; }
  .steps p { line-height: 1.7; }
  .left .btn { width: 100%; }
  .card { width: min(290px, 100%); }
}
</style>
